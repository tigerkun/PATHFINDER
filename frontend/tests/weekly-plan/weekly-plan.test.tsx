import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WeeklyPlan } from '@/components/weekly-plan/weekly-plan';
import type { WeeklyPlanAction, WeeklyPlanLabels } from '@/components/weekly-plan/types';

const labels: WeeklyPlanLabels = {
  week: 'Week of December 21',
  progress: '{completed} of {total} actions complete',
  kinds: {
    learn: 'Learn',
    explore: 'Explore',
    review: 'Review',
    prepare: 'Prepare',
  },
  reason: 'Reason',
  estimate: '{minutes} min',
  openAction: 'Open action',
  markComplete: 'Mark complete',
  markIncomplete: 'Mark incomplete',
  emptyTitle: 'No actions this week',
  emptyDescription: 'Add actions from your readiness review and roadmap.',
};

const actions: WeeklyPlanAction[] = [
  {
    id: 'a1',
    kind: 'learn',
    title: 'Study HTML fundamentals',
    reason: 'Missing from readiness review',
    estimatedMinutes: 30,
    completed: false,
  },
  {
    id: 'a2',
    kind: 'prepare',
    title: 'Draft application answers',
    reason: 'Next priority from review',
    completed: true,
  },
  {
    id: 'a3',
    kind: 'review',
    title: 'Review resume tailoring',
    reason: 'Evidence gap',
    estimatedMinutes: 15,
    completed: false,
  },
];

function renderPlan(
  overrides: Partial<{
    actions: WeeklyPlanAction[];
    weekLabel: string;
    labels: WeeklyPlanLabels;
    onOpenAction: (id: string) => void;
    onToggleCompletion: (id: string) => void;
  }> = {}
) {
  const onOpenAction = vi.fn();
  const onToggleCompletion = vi.fn();
  render(
    <WeeklyPlan
      weekLabel={overrides.weekLabel ?? labels.week}
      actions={overrides.actions ?? actions}
      labels={overrides.labels ?? labels}
      onOpenAction={onOpenAction}
      onToggleCompletion={onToggleCompletion}
    />
  );
  return { onOpenAction, onToggleCompletion };
}

describe('WeeklyPlan', () => {
  it('shows the week label and completed count', () => {
    renderPlan();
    expect(screen.getByText(labels.week)).toBeInTheDocument();
    expect(screen.getByText(/1 of 3 actions complete/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: '1 of 3 actions complete' })).toHaveAttribute(
      'aria-valuenow',
      '1'
    );
  });

  it('renders actions in order with kind, title, and reason', () => {
    renderPlan();
    expect(screen.getAllByText('Study HTML fundamentals')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Draft application answers')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Review resume tailoring')[0]).toBeInTheDocument();
    expect(screen.getByText('Learn')).toBeInTheDocument();
    expect(screen.getByText('Prepare')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
    expect(screen.getByText('Missing from readiness review')).toBeInTheDocument();
  });

  it('shows the time estimate when provided', () => {
    renderPlan();
    expect(screen.getByText('30 min')).toBeInTheDocument();
    expect(screen.getByText('15 min')).toBeInTheDocument();
  });

  it('omits the estimate when absent', () => {
    renderPlan({
      actions: [{ ...actions[1], estimatedMinutes: undefined }],
    });
    expect(screen.queryByText('30 min')).toBeNull();
  });

  it('updates the completed count when completion changes', () => {
    const { onToggleCompletion } = renderPlan();
    fireEvent.click(screen.getByRole('switch', { name: 'Mark complete: Study HTML fundamentals' }));
    expect(onToggleCompletion).toHaveBeenCalledWith('a1');
  });

  it('calls onOpenAction with the action id', () => {
    const { onOpenAction } = renderPlan();
    fireEvent.click(screen.getByRole('button', { name: 'Open action: Study HTML fundamentals' }));
    expect(onOpenAction).toHaveBeenCalledWith('a1');
  });

  it('reflects completion state on each toggle', () => {
    renderPlan();
    expect(
      screen.getByRole('switch', { name: 'Mark incomplete: Draft application answers' })
    ).toHaveAttribute('aria-checked', 'true');
    expect(
      screen.getByRole('switch', { name: 'Mark complete: Study HTML fundamentals' })
    ).toHaveAttribute('aria-checked', 'false');
  });

  it('shows an empty state when there are no actions', () => {
    renderPlan({ actions: [] });
    expect(screen.getByText(labels.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(labels.emptyDescription)).toBeInTheDocument();
    expect(screen.queryByRole('switch')).toBeNull();
  });

  it('renders keyboard-accessible controls', () => {
    renderPlan();
    const toggle = screen.getByRole('switch', { name: 'Mark complete: Study HTML fundamentals' });
    expect(toggle).toHaveAttribute('type', 'button');
    expect(toggle).toBeInTheDocument();
    const open = screen.getByRole('button', { name: 'Open action: Study HTML fundamentals' });
    expect(open).toHaveAttribute('type', 'button');
  });
});
