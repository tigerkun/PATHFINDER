'use client';

import { useEffect, useState } from 'react';
import {
  ApplicationChecklist,
  type ApplicationChecklistLabels,
} from '@/components/application-checklist';
import { Alert } from '@/components/ui/alert';
import { useTranslations } from '@/lib/i18n';
import { safeStorage } from '@/lib/utils/resume-draft-storage';

const ITEM_IDS = ['reviewJob', 'reviewResume', 'prepareDocuments', 'verifyLink'] as const;
type ItemId = (typeof ITEM_IDS)[number];

function readCompleted(key: string): ItemId[] {
  try {
    const value: unknown = JSON.parse(safeStorage.get(key) ?? '[]');
    return Array.isArray(value) ? ITEM_IDS.filter((id) => value.includes(id)) : [];
  } catch {
    return [];
  }
}

/** Checklist ticks stay in this browser. Application status is recorded by the tracker API. */
export function TrackerApplicationChecklist({
  applicationId,
  applied,
  onRecordApplied,
}: {
  applicationId: string;
  applied: boolean;
  onRecordApplied: () => Promise<void>;
}) {
  const { t } = useTranslations();
  const key = `pathfinder:application-checklist:${applicationId}`;
  const [completed, setCompleted] = useState<ItemId[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    setCompleted(readCompleted(key));
    setLoaded(true);
  }, [key]);

  function toggle(id: string) {
    const next = ITEM_IDS.filter((item) =>
      item === id ? !completed.includes(item) : completed.includes(item)
    );
    setCompleted(next);
    setStorageFailed(!safeStorage.set(key, JSON.stringify(next)));
  }

  async function recordApplied() {
    if (busy || applied) return;
    setBusy(true);
    setFailed(false);
    try {
      await onRecordApplied();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const labels: ApplicationChecklistLabels = {
    title: t('applicationChecklist.title'),
    subtitle: t('applicationChecklist.subtitle'),
    progress: t('applicationChecklist.progress'),
    complete: t('applicationChecklist.complete'),
    itemDone: t('applicationChecklist.itemDone'),
    itemPending: t('applicationChecklist.itemPending'),
    saved: t('applicationChecklist.saved'),
    applied: t('applicationChecklist.applied'),
    savedAppliedExplanation: t('applicationChecklist.explanation'),
    applyExternally: t('applicationChecklist.record'),
    confirmPrompt: t('applicationChecklist.confirmPrompt'),
    confirm: t('common.confirm'),
    cancel: t('common.cancel'),
    empty: t('applicationChecklist.title'),
    emptyDescription: t('applicationChecklist.subtitle'),
    close: t('common.close'),
  };

  if (!loaded) return null;

  return (
    <section className="space-y-2">
      {failed && <Alert tone="error">{t('applicationChecklist.recordFailed')}</Alert>}
      {storageFailed && <Alert tone="warning">{t('applicationChecklist.storageFailed')}</Alert>}
      <ApplicationChecklist
        items={ITEM_IDS.map((id) => ({
          id,
          label: t(`applicationChecklist.${id}`),
          status: completed.includes(id) ? 'done' : 'pending',
        }))}
        labels={labels}
        saved={!applied}
        applied={applied}
        busy={busy}
        onToggleItem={toggle}
        onApplyExternally={() => void recordApplied()}
      />
    </section>
  );
}
