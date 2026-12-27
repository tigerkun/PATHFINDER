import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MarketSnapshot } from '@/components/readiness/market-snapshot';
import { searchOpportunities } from '@/lib/api/opportunities';

vi.mock('@/lib/api/opportunities', () => ({ searchOpportunities: vi.fn() }));

describe('market snapshot', () => {
  beforeEach(() => vi.resetAllMocks());
  it('counts explicit mentions in returned listings', async () => {
    vi.mocked(searchOpportunities).mockResolvedValue({
      checked_at: '2026-12-26',
      sources: [{ provider: 'adzuna', board_token: 'in', status: 'success', result_count: 1, error_code: null }],
      jobs: [{ opportunity_id: '1', provider: 'adzuna', board_token: 'in', title: 'Python developer',
        location: 'India', departments: [], source_updated_at: null, source_url: 'https://example.com/job',
        description_excerpt: 'SQL experience', compensation_summary: null }],
    });
    render(<MarketSnapshot role="Developer" skills={['Python', 'SQL', 'React']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Fetch market sample' }));
    expect(await screen.findByText('Python · 1/1 listings mention it')).toBeTruthy();
    expect(screen.getByText('React · 0/1 listings mention it')).toBeTruthy();
  });
  it('reports unavailable sources', async () => {
    vi.mocked(searchOpportunities).mockRejectedValue(new Error('unavailable'));
    render(<MarketSnapshot role="Developer" skills={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Fetch market sample' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
