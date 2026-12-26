import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OpportunityResults } from '@/components/opportunities/opportunity-results';
import type { OpportunitySearchResponse } from '@/lib/api/opportunities';

const labels = {
  sources: 'Board status',
  updated: 'Checked',
  partialFailure: 'Some boards could not be reached. Results may be incomplete.',
  allSourcesFailed: 'Could not reach any board. Check the tokens and try again.',
  sourceUnavailable: 'Unavailable',
  emptyTitle: 'No published jobs matched.',
  emptyDescription: 'Try broader filters.',
  searching: 'Searching public boards…',
};

const cardLabels = {
  providers: { greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby' },
  sourceUpdated: 'Source updated',
  salary: 'Salary',
  openListing: 'Open employer listing',
};

const baseResponse: OpportunitySearchResponse = {
  jobs: [],
  sources: [
    {
      provider: 'greenhouse',
      board_token: 'stripe',
      status: 'success',
      result_count: 2,
      error_code: null,
    },
  ],
  checked_at: '2026-12-25T10:00:00Z',
};

function renderResults(
  overrides: Partial<{
    result: OpportunitySearchResponse | null;
    error: string | null;
    isSearching: boolean;
  }> = {}
) {
  render(
    <OpportunityResults
      result={overrides.result ?? null}
      error={overrides.error ?? null}
      isSearching={overrides.isSearching ?? false}
      locale="en"
      labels={labels}
      cardLabels={cardLabels}
    />
  );
}

describe('OpportunityResults', () => {
  it('announces the searching state', () => {
    renderResults({ isSearching: true });
    expect(screen.getByRole('status')).toHaveTextContent(labels.searching);
  });

  it('shows a fatal error as an alert', () => {
    renderResults({ error: 'Upstream timeout.' });
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain(labels.allSourcesFailed);
    expect(alert.textContent).toContain('Upstream timeout.');
  });

  it('shows an all-sources-failed alert', () => {
    renderResults({
      result: {
        ...baseResponse,
        sources: [
          {
            provider: 'greenhouse',
            board_token: 'stripe',
            status: 'error',
            result_count: 0,
            error_code: 'upstream_error',
          },
        ],
      },
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('explains provider configuration failures beside the affected source', () => {
    render(
      <OpportunityResults
        result={{
          ...baseResponse,
          sources: [
            {
              provider: 'jooble',
              board_token: 'in',
              status: 'error',
              result_count: 0,
              error_code: 'source_auth_failed',
            },
          ],
        }}
        error={null}
        isSearching={false}
        locale="en"
        labels={{ ...labels, sourceErrors: { source_auth_failed: 'Check the regional API key.' } }}
        cardLabels={cardLabels}
      />
    );
    expect(screen.getByText('Check the regional API key.')).toBeVisible();
  });

  it('shows a partial-failure notice alongside results', () => {
    renderResults({
      result: {
        ...baseResponse,
        sources: [
          {
            provider: 'greenhouse',
            board_token: 'stripe',
            status: 'success',
            result_count: 1,
            error_code: null,
          },
          {
            provider: 'lever',
            board_token: 'acme',
            status: 'error',
            result_count: 0,
            error_code: 'upstream_error',
          },
        ],
        jobs: [
          {
            opportunity_id: 'j1',
            provider: 'greenhouse',
            board_token: 'stripe',
            title: 'Engineer',
            location: null,
            departments: [],
            source_updated_at: null,
            source_url: 'https://boards.greenhouse.io/stripe/jobs/j1',
            description_excerpt: 'Build things.',
            compensation_summary: null,
          },
        ],
      },
    });
    expect(screen.getByRole('status')).toHaveTextContent(labels.partialFailure);
    expect(screen.getByText('Engineer')).toBeInTheDocument();
    expect(screen.getByText('stripe')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(labels.sourceUnavailable)).toBeInTheDocument();
  });

  it('lists each source with its status and result count', () => {
    renderResults({
      result: {
        ...baseResponse,
        sources: [
          {
            provider: 'greenhouse',
            board_token: 'stripe',
            status: 'success',
            result_count: 2,
            error_code: null,
          },
        ],
      },
    });
    expect(screen.getByText(/Checked.*2026/)).toBeInTheDocument();
    expect(screen.getByText('stripe')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('shows an empty state when no jobs match', () => {
    renderResults({ result: baseResponse });
    expect(screen.getByText(labels.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(labels.emptyDescription)).toBeInTheDocument();
  });

  it('shows the initial empty state before the first search', () => {
    renderResults();
    expect(screen.getByText(labels.emptyTitle)).toBeInTheDocument();
  });

  it('renders one card per job with provider attribution', () => {
    renderResults({
      result: {
        ...baseResponse,
        jobs: [
          {
            opportunity_id: 'j1',
            provider: 'greenhouse',
            board_token: 'stripe',
            title: 'Engineer',
            location: 'Remote',
            departments: ['Engineering'],
            source_updated_at: '2026-12-20T10:00:00Z',
            source_url: 'https://boards.greenhouse.io/stripe/jobs/j1',
            description_excerpt: 'Build things.',
            compensation_summary: '$120,000 – $180,000',
          },
          {
            opportunity_id: 'j2',
            provider: 'lever',
            board_token: 'acme',
            title: 'Designer',
            location: null,
            departments: ['Product'],
            source_updated_at: null,
            source_url: 'https://jobs.lever.co/acme/j2',
            description_excerpt: 'Design things.',
            compensation_summary: null,
          },
        ],
      },
    });
    expect(screen.getByText('Engineer')).toBeInTheDocument();
    expect(screen.getByText('Designer')).toBeInTheDocument();
    expect(screen.getByText('Greenhouse · stripe')).toBeInTheDocument();
    expect(screen.getByText('Lever · acme')).toBeInTheDocument();
    expect(screen.getByText(/\$120,000 – \$180,000/)).toBeInTheDocument();
  });
});
