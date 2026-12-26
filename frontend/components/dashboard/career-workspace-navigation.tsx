'use client';

import Link from 'next/link';
import { useTranslations } from '@/lib/i18n';
import { PathfinderMascot } from '@/components/mascot/pathfinder-mascot';
import {
  ArrowRight,
  Buildings,
  CalendarCheck,
  ChartBar,
  Kanban,
  MagnifyingGlass,
  MapTrifold,
} from '@phosphor-icons/react';

/** Career tools remain available independently of resume loading and setup. */
const MODULES = [
  {
    href: '/readiness',
    titleKey: 'readiness.title',
    subtitleKey: 'readiness.subtitle',
    icon: ChartBar,
  },
  {
    href: '/opportunities',
    titleKey: 'opportunities.title',
    subtitleKey: 'opportunities.subtitle',
    icon: MagnifyingGlass,
  },
  {
    href: '/companies',
    titleKey: 'companyResearch.title',
    subtitleKey: 'companyResearch.subtitle',
    icon: Buildings,
  },
  {
    href: '/roadmaps',
    titleKey: 'roadmaps.title',
    subtitleKey: 'roadmaps.subtitle',
    icon: MapTrifold,
  },
  {
    href: '/weekly-plan',
    titleKey: 'weeklyPlan.title',
    subtitleKey: 'weeklyPlan.subtitle',
    icon: CalendarCheck,
  },
  { href: '/tracker', titleKey: 'tracker.title', subtitleKey: 'tracker.subtitle', icon: Kanban },
] as const;

export function CareerWorkspaceNavigation() {
  const { t } = useTranslations();
  return (
    <nav aria-label={t('dashboard.careerWorkspace')} className="space-y-4">
      <div className="workspace-intro flex items-center justify-between gap-4">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-tight">
            {t('dashboard.careerWorkspace')}
          </h2>
          <p className="text-sm text-ink-soft">{t('dashboard.careerWorkspaceHint')}</p>
        </div>
        <PathfinderMascot className="size-16 sm:size-20" />
      </div>
      <ul className="grid gap-px border border-ink bg-ink md:grid-cols-2 xl:grid-cols-3">
        {MODULES.map(({ icon: Icon, ...module }, index) => (
          <li key={module.href}>
            <Link
              href={module.href}
              className="career-workspace-link flex h-full items-start gap-3 bg-paper p-4 hover:bg-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:gap-4 sm:p-6"
            >
              <span className="career-icon" aria-hidden="true">
                <span className="career-icon-face">
                  <Icon className="size-5" weight="bold" />
                </span>
              </span>
              <span className="min-w-0 flex-1 space-y-2">
                <span aria-hidden="true" className="block font-mono text-xs font-bold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="block font-mono font-bold">{t(module.titleKey)}</span>
                <span className="block text-sm text-ink-soft">{t(module.subtitleKey)}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
