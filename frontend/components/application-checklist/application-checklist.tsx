'use client';

import * as React from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusIndicator } from '@/components/ui/status-indicator';
import type {
  ApplicationChecklistItem,
  ApplicationChecklistLabels,
  ApplicationChecklistProps,
  ChecklistItemStatus,
} from './types';

function ItemRow({
  item,
  checked,
  onChange,
  disabled,
  labels,
}: {
  item: ApplicationChecklistItem;
  checked: boolean;
  onChange: () => void;
  disabled: boolean;
  labels: ApplicationChecklistLabels;
}) {
  const id = `checklist-item-${item.id}`;
  return (
    <div className="flex items-center gap-3 border-b border-panel pb-2 pt-1 last:border-b-0 last:pb-0">
      <input
        id={id}
        type="checkbox"
        aria-label={item.label}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="size-4 shrink-0 border border-ink rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas transition-colors"
      />
      <span className="flex-1 min-w-0 text-sm text-ink leading-tight">{item.label}</span>
      <span aria-hidden="true" className="font-mono text-xs font-bold tracking-wider">
        {checked ? labels.itemDone : labels.itemPending}
      </span>
    </div>
  );
}

export function ApplicationChecklist({
  items,
  labels,
  saved = false,
  applied = false,
  busy = false,
  error = null,
  onToggleItem,
  onApplyExternally,
  onClose,
}: ApplicationChecklistProps) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const doneCount = items.filter((item) => item.status === 'done').length;
  const complete = items.length > 0 && doneCount === items.length;

  const handleConfirmApply = () => {
    setConfirmOpen(false);
    onApplyExternally();
  };

  const progressLabel = complete ? labels.complete : `${doneCount} of ${items.length}`;

  if (error) {
    return (
      <Card className="border border-ink bg-paper p-6 md:p-8">
        <Alert tone="error">{error}</Alert>
        {onClose && (
          <div className="mt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              {labels.close}
            </Button>
          </div>
        )}
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="border border-ink bg-paper p-6 md:p-8">
        <EmptyState
          title={labels.empty}
          description={labels.emptyDescription}
          action={
            onClose ? (
              <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
                {labels.close}
              </Button>
            ) : undefined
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

        <div className="flex items-center gap-3" aria-label={labels.progress}>
          <StatusIndicator tone={complete ? 'ready' : 'active'} className="shrink-0">
            {progressLabel}
          </StatusIndicator>
          <div className="hidden md:block w-full h-px bg-panel" />
        </div>

        <div className="space-y-1 mt-2">
          {items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              checked={item.status === 'done'}
              labels={labels}
              disabled={busy}
              onChange={() => {
                if (!busy) onToggleItem(item.id);
              }}
            />
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 border-t border-panel pt-4">
          <div className="flex-1 min-w-0">
            {saved && !applied && (
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-steel">
                {labels.saved}
              </p>
            )}
            <p className="mt-1 text-sm text-ink-soft leading-relaxed">
              {labels.savedAppliedExplanation}
            </p>
          </div>
          <div className="shrink-0 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(true)}
              disabled={busy || applied}
            >
              {labels.applyExternally}
            </Button>
            {applied && (
              <Button type="button" variant="success" disabled>
                {labels.applied}
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={labels.applyExternally}
        description={labels.confirmPrompt}
        confirmLabel={labels.confirm}
        cancelLabel={labels.cancel}
        onConfirm={handleConfirmApply}
        onCancel={() => setConfirmOpen(false)}
        closeOnConfirm
        dismissible
        variant="warning"
      />
    </Card>
  );
}

export type {
  ApplicationChecklistItem,
  ApplicationChecklistLabels,
  ApplicationChecklistProps,
  ChecklistItemStatus,
};
