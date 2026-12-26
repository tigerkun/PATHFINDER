import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CompaniesPage from '@/app/(default)/companies/page';
import { researchCompany } from '@/lib/api/company-research';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';
import messages from '@/messages/en.json';

vi.mock('@/lib/api/company-research', () => ({ researchCompany: vi.fn() }));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    locale: 'en',
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));

describe('company evidence search', () => {
  beforeEach(() => {
    vi.mocked(researchCompany).mockReset();
  });

  it('links a reviewed employer to its public board without starting another search', async () => {
    vi.mocked(researchCompany).mockResolvedValue({
      company: 'Linear',
      query: 'Linear',
      results: [],
      groups: { openings: [], pay: [], workplace: [], other: [] },
      provider: 'firecrawl',
      checked_at: '2026-12-01T00:00:00Z',
      limitations: [],
    });
    render(<CompaniesPage />);
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'Linear' } });
    fireEvent.click(screen.getByRole('button', { name: 'Research company' }));
    expect(
      await screen.findByRole('link', { name: 'Browse this employer’s public board' })
    ).toHaveAttribute('href', '/opportunities?companyBoard=ashby%3Alinear');
    expect(researchCompany).toHaveBeenCalledTimes(1);
  });

  it('shows grouped evidence and missing coverage without a rating', async () => {
    const item = {
      title: 'Engineer salary',
      url: 'https://example.com/pay',
      snippet: 'Reported pay',
      source_domain: 'example.com',
    };
    vi.mocked(researchCompany).mockResolvedValue({
      company: 'Acme',
      query: 'Acme',
      results: [item],
      groups: { openings: [], pay: [item], workplace: [], other: [] },
      provider: 'firecrawl',
      checked_at: '2026-12-01T00:00:00Z',
      limitations: [],
    });
    render(<CompaniesPage />);
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'Acme' } });
    fireEvent.click(screen.getByRole('button', { name: 'Research company' }));
    expect(await screen.findByRole('heading', { name: 'Pay mentions' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Company evidence overview' })).toHaveTextContent(
      'Total sources: 1'
    );
    expect(screen.getByText('Missing evidence')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Open source' })).toHaveAttribute(
      'href',
      'https://example.com/pay'
    );
    expect(screen.getAllByText('No evidence in this search group.')).toHaveLength(3);
  });

  it('shows an actionable provider error', async () => {
    vi.mocked(researchCompany).mockRejectedValue(new Error('Search unavailable'));
    render(<CompaniesPage />);
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'Acme' } });
    fireEvent.click(screen.getByRole('button', { name: 'Research company' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Search unavailable');
  });
});
