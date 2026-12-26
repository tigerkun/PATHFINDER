import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkspaceOnboarding } from '@/components/workspace-onboarding/workspace-onboarding';
import type {
  WorkspaceOnboardingLabels,
  WorkspaceOnboardingStep,
} from '@/components/workspace-onboarding/types';

const labels: WorkspaceOnboardingLabels = {
  title: 'Set up your workspace',
  subtitle:
    'Pick a target role, find opportunities, review evidence, tailor a resume and track applications.',
  done: 'Done',
  current: 'Current',
  pending: 'Pending',
  completed: 'completed',
  dismiss: 'Dismiss guide',
  empty: 'No setup steps',
  emptyDescription: 'Add steps to guide your first run through the workspace.',
};

const steps: WorkspaceOnboardingStep[] = [
  { id: 'target-role', label: 'Choose a target role', status: 'done', href: '/resume-wizard' },
  { id: 'opportunities', label: 'Find opportunities', status: 'current', href: '/opportunities' },
  { id: 'evidence', label: 'Review evidence', status: 'pending', href: '/readiness' },
  { id: 'tailor', label: 'Tailor a resume', status: 'pending', href: '/tailor' },
  { id: 'tracker', label: 'Track applications', status: 'pending', href: '/tracker' },
];

function renderOnboarding(
  overrides: Partial<{ steps: WorkspaceOnboardingStep[]; labels: WorkspaceOnboardingLabels }> = {}
) {
  const onDismiss = vi.fn();
  const utils = render(
    <WorkspaceOnboarding
      steps={overrides.steps ?? steps}
      labels={overrides.labels ?? labels}
      onDismiss={onDismiss}
    />
  );
  return { ...utils, onDismiss };
}

describe('WorkspaceOnboarding', () => {
  it('renders the title, subtitle and every step as a link', () => {
    renderOnboarding();
    expect(screen.getByText(labels.title)).toBeInTheDocument();
    expect(screen.getByText(labels.subtitle)).toBeInTheDocument();
    steps.forEach((step) => {
      expect(screen.getByRole('link', { name: step.label })).toBeInTheDocument();
    });
  });

  it('shows the completed count', () => {
    renderOnboarding();
    expect(screen.getByText('1 of 5 completed')).toBeInTheDocument();
  });

  it('renders done, current and pending status for each step', () => {
    renderOnboarding();
    expect(screen.getByText(labels.done)).toBeInTheDocument();
    expect(screen.getByText(labels.current)).toBeInTheDocument();
    expect(screen.getAllByText(labels.pending)).toHaveLength(3);
  });

  it('marks the current step with aria-current', () => {
    renderOnboarding();
    const link = screen.getByRole('link', { name: steps[1].label });
    expect(link).toHaveAttribute('aria-current', 'step');
  });

  it('exposes each step href as a keyboard-accessible link', () => {
    renderOnboarding();
    steps.forEach((step) => {
      const link = screen.getByRole('link', { name: step.label });
      expect(link).toHaveAttribute('href', step.href);
    });
  });

  it('calls onDismiss when Dismiss is clicked', () => {
    const { onDismiss } = renderOnboarding();
    fireEvent.click(screen.getByRole('button', { name: labels.dismiss }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('supports a custom dismiss label', () => {
    renderOnboarding({ labels: { ...labels, dismiss: 'Close intro' } });
    expect(screen.getByRole('button', { name: 'Close intro' })).toBeInTheDocument();
  });

  it('renders an empty state when there are no steps', () => {
    renderOnboarding({ steps: [] });
    expect(screen.getByText(labels.empty)).toBeInTheDocument();
    expect(screen.getByText(labels.emptyDescription)).toBeInTheDocument();
    expect(screen.queryByText('of')).toBeNull();
  });

  it('dismisses from the empty state', () => {
    const { onDismiss } = renderOnboarding({ steps: [] });
    fireEvent.click(screen.getByRole('button', { name: labels.dismiss }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
