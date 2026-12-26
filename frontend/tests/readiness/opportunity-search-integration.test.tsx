import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/messages/en.json';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';
import { searchOpportunities } from '@/lib/api/opportunities';
import OpportunitiesPage from '@/app/(default)/opportunities/page';

vi.mock('@/lib/api/opportunities', () => ({ searchOpportunities: vi.fn() }));
const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => navigation }));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    locale: 'en',
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));

const search = vi.mocked(searchOpportunities);

describe('public board search journey', () => {
  beforeEach(() => {
    search.mockReset();
    navigation.push.mockReset();
    window.sessionStorage.clear();
  });

  it('searches selected providers and opens a role for readiness review', async () => {
    search.mockResolvedValue({
      jobs: [
        {
          opportunity_id: '1',
          provider: 'lever',
          board_token: 'acme',
          title: 'Backend Developer',
          location: null,
          departments: [],
          source_updated_at: null,
          source_url: 'https://example.com/job',
          description_excerpt: '',
          compensation_summary: null,
        },
      ],
      sources: [
        {
          provider: 'lever',
          board_token: 'acme',
          status: 'success',
          result_count: 1,
          error_code: null,
        },
      ],
      checked_at: '2026-12-01T00:00:00Z',
    });
    render(<OpportunitiesPage />);
    fireEvent.change(screen.getByLabelText('Lever boards'), { target: { value: 'acme, ACME' } });
    fireEvent.change(screen.getByLabelText('Ashby boards'), { target: { value: 'example' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search boards' }));
    expect(await screen.findByRole('heading', { name: 'Backend Developer' })).toBeVisible();
    expect(search).toHaveBeenCalledWith({
      board_tokens: [],
      lever_sites: ['acme'],
      ashby_boards: ['example'],
    });
    const card = screen.getByRole('heading', { name: 'Backend Developer' }).closest('li')!;
    expect(
      within(card).getByRole('link', { name: /Review this role · Backend Developer/ })
    ).toHaveAttribute('href', '/readiness?role=Backend%20Developer');
    fireEvent.click(within(card).getByRole('button', { name: 'Prepare to tailor' }));
    const description = 'Build and maintain backend APIs with the engineering team.';
    fireEvent.change(screen.getByLabelText('Reviewed job description'), {
      target: { value: description },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to tailoring' }));
    expect(navigation.push).toHaveBeenCalledWith(
      expect.stringMatching(/^\/tailor\?handoff=[A-Za-z0-9_-]+$/)
    );
    expect(navigation.push.mock.calls[0][0]).not.toContain(description);
  });

  it('rejects invalid board names before sending a search', () => {
    render(<OpportunitiesPage />);
    fireEvent.change(screen.getByLabelText('Lever boards'), {
      target: { value: 'https://example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search boards' }));
    expect(screen.getByRole('alert')).toBeVisible();
    expect(screen.getByLabelText('Lever boards')).toHaveAttribute('aria-invalid', 'true');
    expect(search).not.toHaveBeenCalled();
  });
});
