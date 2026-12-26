import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/messages/en.json';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';
import { reviewReadiness } from '@/lib/api/readiness';
import ReadinessPage from '@/app/(default)/readiness/page';

vi.mock('@/lib/api/readiness', () => ({ reviewReadiness: vi.fn() }));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));
vi.mock('@/components/ui/page-frame', () => ({
  PageFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const review = vi.mocked(reviewReadiness);

describe('role readiness user journey', () => {
  beforeEach(() => {
    review.mockReset();
    window.history.replaceState({}, '', '/readiness');
  });

  it('opens a selected job, reviews evidence and points to the next actions', async () => {
    window.history.replaceState({}, '', '/readiness?role=Backend%20Developer');
    review.mockResolvedValue({
      role: 'Backend Developer',
      rubric_version: 'explicit-skill-coverage-v1',
      matched: [{ requirement: 'Python', evidence: ['Built an API'] }],
      missing: ['SQL'],
      matched_count: 1,
      requirement_count: 2,
    });
    render(<ReadinessPage />);
    expect(screen.getByLabelText('Target role')).toHaveValue('Backend Developer');
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'Python\nSQL' },
    });
    fireEvent.change(screen.getByLabelText('Skill 1'), { target: { value: 'Python' } });
    fireEvent.change(screen.getByLabelText('Evidence or project 1'), {
      target: { value: 'Built an API' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    expect(await screen.findByText('1 of 2 named skills have evidence.')).toBeVisible();
    expect(screen.getByText('Find or build evidence for SQL.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Study Databases and SQL' })).toHaveAttribute(
      'href',
      '/roadmaps?track=backend-developer#topic-sql-basics'
    );
    expect(screen.getByRole('link', { name: 'Learning roadmaps' })).toHaveAttribute(
      'href',
      '/roadmaps'
    );
    expect(review).toHaveBeenCalledWith({
      role: 'Backend Developer',
      requirements: ['Python', 'SQL'],
      evidence: [{ skill: 'Python', description: 'Built an API' }],
    });
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'Python' },
    });
    expect(screen.queryByText('1 of 2 named skills have evidence.')).not.toBeInTheDocument();
  });

  it('blocks incomplete entries and lets the user remove extra evidence', () => {
    render(<ReadinessPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a role');
    fireEvent.change(screen.getByLabelText('Target role'), { target: { value: 'Analyst' } });
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'SQL' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add evidence' }));
    fireEvent.change(screen.getByLabelText('Skill 2'), { target: { value: 'SQL' } });
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    expect(review).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1]);
    expect(screen.queryByLabelText('Skill 2')).not.toBeInTheDocument();
  });

  it('keeps inputs available for retry when the service fails', async () => {
    review.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({
      role: 'Analyst',
      rubric_version: 'explicit-skill-coverage-v1',
      matched: [],
      missing: ['SQL'],
      matched_count: 0,
      requirement_count: 1,
    });
    render(<ReadinessPage />);
    fireEvent.change(screen.getByLabelText('Target role'), { target: { value: 'Analyst' } });
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'SQL' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Review unavailable');
    expect(screen.getByLabelText('Target role')).toHaveValue('Analyst');
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    await waitFor(() => expect(screen.getByText('Find or build evidence for SQL.')).toBeVisible());
  });
});
