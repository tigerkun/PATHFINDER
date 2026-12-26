import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CompanyEvidenceOverview } from '@/components/company-evidence/company-evidence-overview';
import type { CompanyResearchResult } from '@/lib/api/company-research';
import type {
  CompanyEvidenceGroup,
  CompanyEvidenceLabels,
} from '@/components/company-evidence/types';

const item: CompanyResearchResult = {
  title: 'Engineering openings',
  url: 'https://example.com/jobs',
  snippet: 'We are hiring engineers.',
  source_domain: 'example.com',
  published_at: '2026-12-15T10:30:00Z',
};

const undatedItem: CompanyResearchResult = {
  ...item,
  url: 'https://example.com/no-date',
  title: 'No date source',
  published_at: null,
};

const labels: CompanyEvidenceLabels = {
  explanation: 'Groups use words in search results.',
  sourcePublished: (date) => `Published ${date}`,
  sourceDateUnknown: 'Publication date unknown',
  filter: {
    all: 'All groups',
    openings: 'job openings',
    pay: 'pay mentions',
    workplace: 'workplace discussion',
    other: 'other sources',
  },
  groups: {
    openings: {
      heading: 'Job opening mentions',
      empty: 'No job opening mentions.',
      openSource: 'Open source',
    },
    pay: { heading: 'Pay mentions', empty: 'No pay mentions.', openSource: 'Open source' },
    workplace: {
      heading: 'Workplace discussion',
      empty: 'No workplace discussion.',
      openSource: 'Open source',
    },
    other: { heading: 'Other sources', empty: 'No other sources.', openSource: 'Open source' },
  },
};

function renderOverview(
  overrides: {
    groups?: Record<CompanyEvidenceGroup, CompanyResearchResult[]>;
    limitations?: string[];
    checkedAt?: string | null;
  } = {}
) {
  return render(
    <CompanyEvidenceOverview
      locale="en-US"
      groups={overrides.groups ?? { openings: [item], pay: [], workplace: [], other: [] }}
      labels={labels}
      limitations={overrides.limitations}
      checkedAt={overrides.checkedAt}
    />
  );
}

describe('CompanyEvidenceOverview', () => {
  it('shows total source count', () => {
    renderOverview({ groups: { openings: [item], pay: [undatedItem], workplace: [], other: [] } });
    expect(screen.getByText('2 total sources')).toBeInTheDocument();
  });

  it('shows per-group counts', () => {
    renderOverview({ groups: { openings: [item], pay: [], workplace: [], other: [] } });
    expect(screen.getByText('1 job openings')).toBeInTheDocument();
    expect(screen.getByText('0 pay mentions')).toBeInTheDocument();
    expect(screen.getByText('0 workplace discussion')).toBeInTheDocument();
    expect(screen.getByText('0 other sources')).toBeInTheDocument();
  });

  it('shows how many sources have publication dates', () => {
    renderOverview({
      groups: { openings: [item, undatedItem], pay: [], workplace: [], other: [] },
    });
    expect(screen.getByText('1 with publication dates')).toBeInTheDocument();
  });

  it('highlights missing evidence groups', () => {
    renderOverview({ groups: { openings: [item], pay: [], workplace: [], other: [] } });
    expect(screen.getByText('Missing evidence')).toBeInTheDocument();
    const body = screen.getByText(/No public sources found for:/, { exact: false });
    expect(body).toBeInTheDocument();
    expect(body.textContent).toContain('pay mentions');
    expect(body.textContent).toContain('workplace discussion');
    expect(body.textContent).toContain('other sources');
    expect(body.textContent).toContain('unverified');
    expect(body.textContent).toContain('original links');
  });

  it('does not show missing-evidence callout when every group has sources', () => {
    renderOverview({
      groups: { openings: [item], pay: [item], workplace: [item], other: [item] },
    });
    expect(screen.queryByText('Missing evidence')).toBeNull();
  });

  it('renders limitations only from the provided list, with no fabricated ratings or salary', () => {
    renderOverview({
      limitations: ['Employer ratings are unavailable.', 'Posted compensation is not estimated.'],
    });
    expect(screen.getByText('Limitations')).toBeInTheDocument();
    expect(screen.getByText('Employer ratings are unavailable.')).toBeInTheDocument();
    expect(screen.getByText('Posted compensation is not estimated.')).toBeInTheDocument();
  });

  it('renders the real check timestamp and count, never a fabricated date', () => {
    renderOverview({
      checkedAt: '2026-12-26',
      groups: { openings: [item], pay: [], workplace: [], other: [] },
    });
    expect(screen.getByText('Checked 2026-12-26 · 1 results')).toBeInTheDocument();
  });

  it('omits the checked-at line when no timestamp is provided', () => {
    renderOverview({ checkedAt: null });
    expect(screen.queryByText(/Checked/)).toBeNull();
  });

  it('exposes an accessible region and stat labels', () => {
    renderOverview();
    expect(screen.getByLabelText('Company evidence overview')).toBeInTheDocument();
    expect(screen.getByText('1 total sources')).toBeInTheDocument();
  });
});
