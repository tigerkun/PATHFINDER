'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WeeklyPlan, type WeeklyPlanAction } from '@/components/weekly-plan';
import { PageFrame } from '@/components/ui/page-frame';
import { PageHeader } from '@/components/ui/page-header';
import { useTranslations } from '@/lib/i18n';
import { catalog } from '@/lib/roadmaps/catalog';
import { readRoadmapProgress, type RoadmapProgressMap } from '@/lib/roadmaps/progress';
import {
  isCurrentWeeklyPlan,
  readWeeklyPlan,
  weeklyPlanActions,
  writeWeeklyPlan,
  type StoredWeeklyPlan,
} from '@/lib/weekly-guidance/plan';

export default function WeeklyPlanPage() {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const [plan, setPlan] = useState<StoredWeeklyPlan | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const [error, setError] = useState(false);
  const [roadmapProgress, setRoadmapProgress] = useState<RoadmapProgressMap>({});

  useEffect(() => {
    const refreshDate = () => setToday(new Date());
    refreshDate();
    window.addEventListener('focus', refreshDate);
    document.addEventListener('visibilitychange', refreshDate);
    setPlan(readWeeklyPlan());
    setRoadmapProgress(readRoadmapProgress(catalog));
    setLoaded(true);
    return () => {
      window.removeEventListener('focus', refreshDate);
      document.removeEventListener('visibilitychange', refreshDate);
    };
  }, []);

  const stale = plan !== null && today !== null && !isCurrentWeeklyPlan(plan, today);
  const guidance = plan && !stale ? weeklyPlanActions(plan, catalog, roadmapProgress) : [];
  const actions: WeeklyPlanAction[] = guidance.map((action) => ({
    ...action,
    title: t(`weeklyPlan.${action.kind}Title`, { skill: action.skill ?? '' }),
    reason: t(`weeklyPlan.${action.kind}Reason`, { skill: action.skill ?? '' }),
  }));

  function toggle(id: string) {
    if (!plan || !guidance.some((action) => action.id === id)) return;
    const now = new Date();
    if (!isCurrentWeeklyPlan(plan, now)) {
      setToday(now);
      return;
    }
    const completed = plan.completed.includes(id)
      ? plan.completed.filter((item) => item !== id)
      : [...plan.completed, id];
    const next = { ...plan, completed };
    if (!writeWeeklyPlan(next)) {
      setError(true);
      return;
    }
    setError(false);
    setPlan(next);
  }

  const date = plan ? new Date(`${plan.weekStart}T12:00:00`).toLocaleDateString(locale) : '';

  return (
    <PageFrame>
      <PageHeader className="p-6 md:p-6">
        <PageHeader.Back href="/dashboard">{t('common.back')}</PageHeader.Back>
        <PageHeader.Title>{t('weeklyPlan.title')}</PageHeader.Title>
        <PageHeader.Subtitle>{t('weeklyPlan.subtitle')}</PageHeader.Subtitle>
      </PageHeader>
      <main className="mx-auto max-w-3xl space-y-6 p-6">
        <p className="text-sm text-ink-soft">{t('weeklyPlan.storageNote')}</p>
        {loaded && stale && (
          <p role="status" className="text-sm text-ink-soft">
            {t('weeklyPlan.previousWeek')}
          </p>
        )}
        {loaded && !stale && (
          <WeeklyPlan
            weekLabel={t('weeklyPlan.week', { date })}
            actions={actions}
            labels={{
              week: t('weeklyPlan.title'),
              progress: t('weeklyPlan.progress'),
              kinds: {
                learn: t('weeklyPlan.learn'),
                explore: t('weeklyPlan.explore'),
                review: t('weeklyPlan.review'),
                prepare: t('weeklyPlan.prepare'),
              },
              reason: t('weeklyPlan.reason'),
              estimate: t('weeklyPlan.estimate'),
              openAction: t('weeklyPlan.open'),
              markComplete: t('weeklyPlan.complete'),
              markIncomplete: t('weeklyPlan.incomplete'),
              emptyTitle: t('weeklyPlan.emptyTitle'),
              emptyDescription: t('weeklyPlan.emptyDescription'),
            }}
            onOpenAction={(id) => {
              const action = guidance.find((item) => item.id === id);
              if (action) router.push(action.href);
            }}
            onToggleCompletion={toggle}
          />
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t('weeklyPlan.storageError')}
          </p>
        )}
        {guidance
          .filter((action) => action.relatedTopicComplete)
          .map((action) => (
            <p key={action.id} className="text-sm text-ink-soft">
              {t('weeklyPlan.roadmapProgress', { skill: action.skill ?? '' })}
            </p>
          ))}
        <Link href="/readiness" className="text-sm font-semibold underline underline-offset-4">
          {t('weeklyPlan.reviewLink')}
        </Link>
      </main>
    </PageFrame>
  );
}
