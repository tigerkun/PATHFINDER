import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketSkillSignals } from '@/components/opportunities/market-skill-signals';
import type { OpportunityListing } from '@/lib/api/opportunities';
import messages from '@/messages/en.json';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';

vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));

const job: OpportunityListing = {
  opportunity_id: '1',
  provider: 'greenhouse',
  board_token: 'example',
  title: 'React developer',
  location: null,
  departments: [],
  source_updated_at: null,
  source_url: 'https://example.com/1',
  description_excerpt: 'React and SQL experience',
  compensation_summary: null,
};

describe('market skill signals', () => {
  it('shows the sample limitation and links mentioned skills to learning', () => {
    render(<MarketSkillSignals jobs={[job]} />);
    expect(screen.getByText(/do not represent the whole market/)).toBeVisible();
    expect(screen.getAllByText(/1 of 1 listings/)).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Study React' })).toHaveAttribute(
      'href',
      '/roadmaps?track=frontend-developer#topic-react-basics'
    );
  });

  it('explains an empty skill sample and hides an empty listing sample', () => {
    const view = render(<MarketSkillSignals jobs={[]} />);
    expect(view.container).toBeEmptyDOMElement();
    view.rerender(
      <MarketSkillSignals jobs={[{ ...job, title: 'Designer', description_excerpt: '' }]} />
    );
    expect(screen.getByText(/No curated skill terms/)).toBeVisible();
  });
});
