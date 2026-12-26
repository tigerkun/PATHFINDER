import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OpportunityCard } from '@/components/opportunities/opportunity-card';
import type { OpportunityListing } from '@/lib/api/opportunities';

const labels = {
  providers: { greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby' },
  sourceUpdated: 'Source updated',
  sourcePosted: 'Source posted',
  olderListing: 'Check whether the role is still open.',
  salary: 'Salary',
  openListing: 'Open employer listing',
};

const job: OpportunityListing = {
  opportunity_id: 'j1',
  provider: 'greenhouse',
  board_token: 'stripe',
  title: 'Software Engineer',
  location: 'San Francisco, CA',
  departments: ['Engineering'],
  source_updated_at: '2026-12-20T10:00:00Z',
  source_url: 'https://boards.greenhouse.io/stripe/jobs/j1',
  description_excerpt: 'Build and ship products.',
  compensation_summary: '$120,000 – $180,000 a year',
};

function renderCard(overrides: { job?: Partial<OpportunityListing>; locale?: string } = {}) {
  const jobWithOverrides = { ...job, ...overrides.job };
  render(
    <OpportunityCard job={jobWithOverrides} locale={overrides.locale ?? 'en'} labels={labels} />
  );
}

describe('OpportunityCard', () => {
  it('shows provider attribution, title, location and departments', () => {
    renderCard();
    expect(screen.getByText('Greenhouse · stripe')).toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('shows the source-provided salary', () => {
    renderCard();
    expect(screen.getByText('Salary: $120,000 – $180,000 a year')).toBeInTheDocument();
  });

  it('omits the salary when the source did not provide one', () => {
    renderCard({ job: { compensation_summary: null } });
    expect(screen.queryByText('Salary:')).toBeNull();
  });

  it('shows the excerpt', () => {
    renderCard();
    expect(screen.getByText('Build and ship products.')).toBeInTheDocument();
  });

  it('links to the employer listing in a new tab', () => {
    renderCard();
    const link = screen.getByRole('link', { name: labels.openListing });
    expect(link).toHaveAttribute('href', job.source_url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('formats the source update time with the locale', () => {
    renderCard({ locale: 'en' });
    expect(screen.getByText(/Source updated:.*2026/)).toBeInTheDocument();
  });

  it('does not show a source date when the source did not provide one', () => {
    renderCard({ job: { source_updated_at: null } });
    expect(screen.queryByText(/Source updated:/)).toBeNull();
    expect(screen.getByRole('link', { name: labels.openListing })).toBeInTheDocument();
  });

  it('labels old publication dates and asks users to confirm availability', () => {
    renderCard({ job: { source_updated_at: null, source_posted_at: '2000-01-01' } });
    expect(screen.getByText(/Source posted:.*2000/)).toBeInTheDocument();
    expect(screen.getByText(labels.olderListing)).toBeInTheDocument();
  });

  it('omits invalid source dates', () => {
    renderCard({ job: { source_updated_at: 'invalid', source_posted_at: null } });
    expect(screen.queryByText(/Source updated:/)).toBeNull();
    expect(screen.queryByText(/Source posted:/)).toBeNull();
  });
});
