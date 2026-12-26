'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import type {
  WorkspaceOnboardingLabels,
  WorkspaceOnboardingProps,
  WorkspaceOnboardingStep,
  WorkspaceOnboardingStepStatus,
} from './types';

function StepRow({
  step,
  labels,
}: {
  step: WorkspaceOnboardingStep;
  labels: WorkspaceOnboardingLabels;
}) {
  const isDone = step.status === 'done';
  const isCurrent = step.status === 'current';
  return (
    <div className="flex items-center gap-3 border-b border-panel pb-3 pt-1 last:border-b-0 last:pb-0">
      <span
        aria-hidden="true"
        className={cn(
          'inline-block shrink-0 size-3 rounded-none',
          isDone
            ? 'bg-success'
            : isCurrent
              ? 'border-2 border-ink bg-canvas'
              : 'border border-steel bg-canvas'
        )}
      />
      <a
        href={step.href}
        aria-current={isCurrent ? 'step' : undefined}
        className={cn(
          'block min-w-0 text-sm transition-colors',
          isDone ? 'text-steel opacity-60' : isCurrent ? 'text-primary font-medium' : 'text-ink',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'
        )}
      >
        {step.label}
      </a>
      <span className="shrink-0 font-mono text-xs font-bold tracking-wider">
        {isDone ? labels.done : isCurrent ? labels.current : labels.pending}
      </span>
    </div>
  );
}

export function WorkspaceOnboarding({
  steps,
  labels,
  dismissLabel,
  onDismiss,
}: WorkspaceOnboardingProps) {
  const doneCount = steps.filter((step) => step.status === 'done').length;

  if (steps.length === 0) {
    return (
      <Card className="border border-ink bg-paper p-6 md:p-8">
        <EmptyState
          title={labels.empty}
          description={labels.emptyDescription}
          action={
            <Button type="button" variant="outline" onClick={onDismiss}>
              {dismissLabel ?? labels.dismiss}
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <Card className="border border-ink bg-paper p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            {labels.title}
          </p>
          <p className="mt-2 max-w-[60ch] text-sm text-ink-soft leading-relaxed">
            {labels.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-steel">
            {doneCount} of {steps.length} {labels.completed}
          </span>
        </div>

        <div className="space-y-1">
          {steps.map((step) => (
            <StepRow key={step.id} step={step} labels={labels} />
          ))}
        </div>

        <div className="mt-4">
          <Button type="button" variant="outline" onClick={onDismiss}>
            {dismissLabel ?? labels.dismiss}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export type {
  WorkspaceOnboardingLabels,
  WorkspaceOnboardingProps,
  WorkspaceOnboardingStep,
  WorkspaceOnboardingStepStatus,
};
