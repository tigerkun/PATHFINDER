import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompanyEvidence } from '@/components/company-evidence/company-evidence';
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
};

const payItem: CompanyResearchResult = {
  title: 'Pay mention',
  url: 'https://example.com/pay',
  snippet: 'Pay mentions only snippet.',
  source_domain: 'example.com',
};

const workplaceItem: CompanyResearchResult = {
  title: 'Workplace mention',
  url: 'https://example.com/workplace',
  snippet: 'Workplace snippet.',
  source_domain: 'example.com',
};

const labels: CompanyEvidenceLabels = {
  explanation: 'Groups use words in search results.',
  sourcePublished: (date) => `Published ${date}`,
  sourceDateUnknown: 'Publication date unknown',
  filter: {
    all: 'All groups',
    openings: 'Job openings',
    pay: 'Pay mentions',
    workplace: 'Workplace discussion',
    other: 'Other sources',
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

const groups = {
  openings: [item],
  pay: [payItem],
  workplace: [workplaceItem],
  other: [],
};

function renderEvidence(
  overrides: Partial<{
    groups: typeof groups;
    labels: CompanyEvidenceLabels;
    activeGroup: CompanyEvidenceGroup | null;
  }> = {}
) {
  const onGroupFilter = vi.fn();
  render(
    <CompanyEvidence
      locale="en-US"
      groups={overrides.groups ?? groups}
      labels={overrides.labels ?? labels}
      activeGroup={overrides.activeGroup ?? null}
      onGroupFilter={onGroupFilter}
    />
  );
  return { onGroupFilter };
}

describe('CompanyEvidence', () => {
  it('shows source-reported dates and marks missing or invalid dates unknown', () => {
    renderEvidence({
      groups: {
        openings: [{ ...item, published_at: '2026-12-15T10:30:00Z' }],
        pay: [{ ...payItem, published_at: 'invalid' }],
        workplace: [workplaceItem],
        other: [],
      },
    });
    expect(screen.getByText('Published Dec 15, 2026')).toBeInTheDocument();
    expect(screen.getAllByText('Publication date unknown')).toHaveLength(2);
  });
  it('renders each non-empty group with its heading and items', () => {
    renderEvidence({ activeGroup: 'openings' });
    expect(screen.getByText('Job opening mentions')).toBeInTheDocument();
    expect(screen.getByText('Workplace discussion')).toBeInTheDocument();
    expect(screen.getByText('Engineering openings')).toBeInTheDocument();
    expect(screen.getByText('example.com')).toBeInTheDocument();
  });

  it('renders all groups when All groups is selected', () => {
    renderEvidence();
    expect(screen.getByRole('heading', { name: 'All groups' })).toBeInTheDocument();
    expect(screen.getByText('Engineering openings')).toBeInTheDocument();
    expect(screen.getByText('Pay mentions only snippet.')).toBeInTheDocument();
    expect(screen.getByText('Workplace snippet.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pay mentions' })).toBeInTheDocument();
    expect(screen.getByText('No other sources.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All groups' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('renders source domain, title, snippet, and open-source link', () => {
    renderEvidence();
    expect(screen.getByText('We are hiring engineers.')).toBeInTheDocument();
    const openingsCard = screen.getByText('Engineering openings').closest('li');
    const link = openingsCard?.querySelector('a[href]');
    expect(link).not.toBeNull();
    expect(link).toHaveAttribute('href', item.url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows empty state for a group with no items', () => {
    renderEvidence({ activeGroup: 'other' });
    expect(screen.getByText('No other sources.')).toBeInTheDocument();
  });

  it('shows the explanation', () => {
    renderEvidence();
    expect(screen.getByText('Groups use words in search results.')).toBeInTheDocument();
  });

  it('filters to a single group when a filter button is clicked', () => {
    const { onGroupFilter } = renderEvidence();
    fireEvent.click(screen.getByRole('button', { name: 'Pay mentions' }));
    expect(onGroupFilter).toHaveBeenCalledWith('pay');
  });

  it('highlights the active filter with aria-pressed', () => {
    renderEvidence({ activeGroup: 'pay' });
    expect(screen.getByRole('button', { name: 'Pay mentions' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Job openings' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('renders keyboard-accessible filter buttons', () => {
    renderEvidence();
    const button = screen.getByRole('button', { name: 'All groups' });
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Job openings' })).toHaveAttribute('type', 'button');
  });

  it('shows only groups with items when all are empty', () => {
    renderEvidence({ groups: { openings: [], pay: [], workplace: [], other: [] } });
    expect(screen.getByText('No job opening mentions.')).toBeInTheDocument();
    expect(screen.queryByText('Engineering openings')).toBeNull();
  });
});
