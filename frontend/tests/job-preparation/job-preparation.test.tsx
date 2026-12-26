import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { JobPreparation } from '@/components/job-preparation/job-preparation';
import type { OpportunityListing } from '@/lib/api/opportunities';
import type { JobPreparationLabels, JobPreparationProps } from '@/components/job-preparation/types';
const labels: JobPreparationLabels = {
  reviewSection: 'Review job before tailoring',
  source: 'Source',
  board: 'Board',
  location: 'Location',
  listingLink: 'Open employer listing',
  boardNotVerified: 'Board identifier is not a verified employer name',
  description: 'Job description',
  descriptionNote:
    'The published excerpt may be incomplete. Review or paste the full job description.',
  continue: 'Continue to tailoring',
  close: 'Close',
  validation: 'Description must be at least 50 characters.',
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
  description_excerpt: 'Build products.',
  compensation_summary: null,
};

function Wrapper({
  job,
  description,
  labels,
  busy,
  error,
  onContinue,
  onClose,
}: Omit<JobPreparationProps, 'onDescriptionChange'> & { labels: JobPreparationLabels }) {
  const [desc, setDesc] = React.useState(description);
  React.useEffect(() => {
    setDesc(description);
  }, [description]);
  const onDescriptionChange = React.useCallback((value: string) => setDesc(value), []);
  return (
    <JobPreparation
      job={job}
      description={desc}
      labels={labels}
      busy={busy}
      error={error}
      onDescriptionChange={onDescriptionChange}
      onContinue={onContinue}
      onClose={onClose}
    />
  );
}

function renderPrep(
  overrides: Partial<{
    job: OpportunityListing;
    description: string;
    labels: JobPreparationLabels;
    busy: boolean;
    error: string | null;
  }> = {}
) {
  const onContinue = vi.fn();
  const onClose = vi.fn();
  const utils = render(
    <Wrapper
      job={overrides.job ?? job}
      description={overrides.description ?? ''}
      labels={overrides.labels ?? labels}
      busy={overrides.busy ?? false}
      error={overrides.error ?? null}
      onContinue={onContinue}
      onClose={onClose}
    />
  );
  const setDescription = (value: string) => {
    utils.rerender(
      <Wrapper
        job={overrides.job ?? job}
        description={value}
        labels={overrides.labels ?? labels}
        busy={overrides.busy ?? false}
        error={overrides.error ?? null}
        onContinue={onContinue}
        onClose={onClose}
      />
    );
  };
  return { ...utils, setDescription, onContinue, onClose };
}

describe('JobPreparation', () => {
  it('shows source attribution and the original listing link', () => {
    renderPrep();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText(/greenhouse/)).toBeInTheDocument();
    expect(screen.getByText(/stripe/)).toBeInTheDocument();
    expect(screen.getByText(/San Francisco, CA/)).toBeInTheDocument();
    const link = screen.getByRole('link', { name: labels.listingLink });
    expect(link).toHaveAttribute('href', job.source_url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('omits location when the source did not provide one', () => {
    renderPrep({ job: { ...job, location: null } });
    expect(screen.queryByText(labels.location)).toBeNull();
  });

  it('notes that the board identifier is not a verified employer name', () => {
    renderPrep();
    expect(screen.getByText(labels.boardNotVerified)).toBeInTheDocument();
  });

  it('shows the description note without inventing text', () => {
    renderPrep();
    expect(screen.getByText(labels.descriptionNote)).toBeInTheDocument();
  });

  it('updates the description through the parent callback', () => {
    renderPrep();
    const textarea = screen.getByLabelText(labels.description);
    fireEvent.input(textarea, {
      target: { value: 'A detailed job description worth more than fifty characters here.' },
    });
    expect(textarea).toHaveValue(
      'A detailed job description worth more than fifty characters here.'
    );
  });

  it('rejects short input and shows validation without calling continue', () => {
    const { setDescription, onContinue } = renderPrep();
    setDescription('short');
    expect(screen.getByText(labels.validation)).toBeInTheDocument();
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only input', () => {
    const { setDescription, onContinue } = renderPrep();
    setDescription('   \n   ');
    expect(screen.getByText(labels.validation)).toBeInTheDocument();
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('calls onContinue with the job and trimmed description once valid', () => {
    const { setDescription, onContinue } = renderPrep();
    setDescription('   A valid description with more than fifty characters total here.   ');
    fireEvent.click(screen.getByRole('button', { name: labels.continue }));
    expect(onContinue).toHaveBeenCalledWith(
      job,
      'A valid description with more than fifty characters total here.'
    );
  });

  it('disables controls while busy', () => {
    renderPrep({ busy: true });
    const textarea = screen.getByLabelText(labels.description);
    expect(textarea).toHaveAttribute('disabled');
    expect(screen.getByRole('button', { name: labels.continue })).toBeDisabled();
    expect(screen.getByRole('button', { name: labels.close })).toBeDisabled();
  });

  it('renders a parent error safely', () => {
    renderPrep({ error: 'Tailoring service unavailable.' });
    expect(screen.getByRole('alert')).toHaveTextContent('Tailoring service unavailable.');
  });

  it('calls onClose when Close is clicked', () => {
    const { onClose } = renderPrep();
    fireEvent.click(screen.getByRole('button', { name: labels.close }));
    expect(onClose).toHaveBeenCalled();
  });

  it('exposes keyboard-accessible labels', () => {
    renderPrep();
    expect(screen.getByLabelText(labels.description)).toHaveAttribute('id');
    expect(screen.getByRole('button', { name: labels.continue })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: labels.close })).toHaveAttribute('type', 'button');
  });
});
