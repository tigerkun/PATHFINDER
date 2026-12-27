import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicProjectEvidence } from '@/components/readiness/public-project-evidence';
import ReadinessPage from '@/app/(default)/readiness/page';
import { reviewReadiness } from '@/lib/api/readiness';
import { lookupPublicProjects, ProjectLookupError } from '@/lib/api/project-evidence';
import messages from '@/messages/en.json';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';

vi.mock('@/lib/api/project-evidence', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/project-evidence')>()),
  lookupPublicProjects: vi.fn(),
}));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));
vi.mock('@/lib/api/readiness', () => ({ reviewReadiness: vi.fn() }));
vi.mock('@/components/ui/page-frame', () => ({
  PageFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const lookup = vi.mocked(lookupPublicProjects);
const project = {
  name: 'portfolio',
  url: 'https://github.com/ada/portfolio',
  description: 'Portfolio site',
  language: 'TypeScript',
  pushed_at: null,
};

describe('public project evidence', () => {
  beforeEach(() => {
    lookup.mockReset();
  });

  it('looks up only on request and requires a user description before adding evidence', async () => {
    lookup.mockResolvedValue({ username: 'ada', projects: [project] });
    const onAdd = vi.fn();
    render(<PublicProjectEvidence disabled={false} onAdd={onAdd} />);
    expect(lookup).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: '@ada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up projects' }));
    expect(await screen.findByRole('link', { name: 'portfolio' })).toHaveAttribute(
      'href',
      project.url
    );
    expect(lookup).toHaveBeenCalledWith('ada');
    fireEvent.click(screen.getByRole('button', { name: 'Review as evidence' }));
    const add = screen.getByRole('button', { name: 'Add reviewed evidence' });
    expect(add).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Skill'), { target: { value: 'TypeScript' } });
    fireEvent.change(screen.getByLabelText('Describe your contribution'), {
      target: { value: 'Built the UI' },
    });
    fireEvent.click(add);
    expect(onAdd).toHaveBeenCalledWith({
      skill: 'TypeScript',
      description: `Built the UI (${project.url})`,
    });
    expect(screen.getByRole('status')).toHaveTextContent('Evidence added');
  });

  it('shows a retryable provider limit without adding evidence', async () => {
    lookup.mockRejectedValue(new ProjectLookupError('limited'));
    render(<PublicProjectEvidence disabled={false} onAdd={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'ada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up projects' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('request limit');
  });

  it('includes confirmed project evidence in the role review', async () => {
    lookup.mockResolvedValue({ username: 'ada', projects: [project] });
    vi.mocked(reviewReadiness).mockResolvedValue({
      role: 'Developer',
      rubric_version: 'v1',
      matched: [],
      missing: ['SQL'],
      matched_count: 0,
      requirement_count: 1,
    });
    render(<ReadinessPage />);
    fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'ada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up projects' }));
    await screen.findByRole('link', { name: 'portfolio' });
    fireEvent.click(screen.getByRole('button', { name: 'Review as evidence' }));
    fireEvent.change(screen.getByLabelText('Skill', { exact: true }), { target: { value: 'SQL' } });
    fireEvent.change(screen.getByLabelText('Describe your contribution'), {
      target: { value: 'Built queries' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add reviewed evidence' }));
    fireEvent.change(screen.getByLabelText('Target role'), { target: { value: 'Developer' } });
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'SQL' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    expect(reviewReadiness).toHaveBeenCalledWith({
      role: 'Developer',
      requirements: ['SQL'],
      evidence: [
        { skill: 'SQL', description: `Built queries (${project.url})` },
        { skill: 'TypeScript', description: `GitHub language metadata: portfolio (${project.url}); proficiency unverified.` },
      ],
    });
  });
});
