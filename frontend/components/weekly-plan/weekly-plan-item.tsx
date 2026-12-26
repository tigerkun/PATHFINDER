'use client';

import { ToggleSwitch } from '@/components/ui/toggle-switch';
import { Button } from '@/components/ui/button';
import type { WeeklyPlanAction } from './types';
import type { WeeklyPlanItemLabels } from './types';

interface WeeklyPlanItemProps {
  action: WeeklyPlanAction;
  labels: WeeklyPlanItemLabels;
  onOpenAction: (id: string) => void;
  onToggleCompletion: (id: string) => void;
}

export function WeeklyPlanItem({
  action,
  labels,
  onOpenAction,
  onToggleCompletion,
}: WeeklyPlanItemProps) {
  const estimate = action.estimatedMinutes
    ? labels.estimate.replace('{minutes}', String(action.estimatedMinutes))
    : null;
  const toggleLabel = `${action.completed ? labels.markIncomplete : labels.markComplete}: ${action.title}`;

  return (
    <li className="border border-ink bg-paper p-4 rounded-none">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-wide text-primary">{labels.kind}</p>
          <h3 className="font-serif text-lg font-bold leading-tight">{action.title}</h3>
          <p className="text-sm text-ink-soft">{action.reason}</p>
          {estimate && <span className="font-mono text-xs text-steel">{estimate}</span>}
        </div>
        <div className="flex items-center gap-3">
          <ToggleSwitch
            checked={action.completed}
            onCheckedChange={() => onToggleCompletion(action.id)}
            label={toggleLabel}
            variant="inline"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenAction(action.id)}
            aria-label={`${labels.openAction}: ${action.title}`}
          >
            {labels.openAction}
          </Button>
        </div>
      </div>
    </li>
  );
}
