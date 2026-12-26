'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { PathfinderMascot } from '@/components/mascot/pathfinder-mascot';
import { WeeklyPlanItem } from './weekly-plan-item';
import type { WeeklyPlanProps } from './types';

export function WeeklyPlan({
  weekLabel,
  actions,
  labels,
  onOpenAction,
  onToggleCompletion,
}: WeeklyPlanProps) {
  const completed = actions.filter((action) => action.completed).length;
  const total = actions.length;
  const progressLabel = labels.progress
    .replace('{completed}', String(completed))
    .replace('{total}', String(total));

  if (total === 0) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <PathfinderMascot className="size-24" />
        <EmptyState title={labels.emptyTitle} description={labels.emptyDescription} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink">{weekLabel}</p>
        <p className="font-mono text-sm text-ink-soft">{progressLabel}</p>
      </div>
      <div
        className="h-2 border border-ink bg-panel"
        role="progressbar"
        aria-label={progressLabel}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
      >
        <div className="h-full bg-primary" style={{ width: `${(completed / total) * 100}%` }} />
      </div>
      <ul className="grid gap-3">
        {actions.map((action) => (
          <WeeklyPlanItem
            key={action.id}
            action={action}
            labels={{
              kind: labels.kinds[action.kind],
              reason: labels.reason,
              estimate: labels.estimate,
              openAction: labels.openAction,
              markComplete: labels.markComplete,
              markIncomplete: labels.markIncomplete,
            }}
            onOpenAction={onOpenAction}
            onToggleCompletion={onToggleCompletion}
          />
        ))}
      </ul>
    </div>
  );
}
