'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { useTranslations } from '@/lib/i18n';
import type { OpportunityListing } from '@/lib/api/opportunities';
import { catalog } from '@/lib/roadmaps/catalog';
import { suggestRoadmapTopics } from '@/lib/roadmaps/suggestions';
import { marketSkillSignals } from '@/lib/utils/market-skill-signals';

export function MarketSkillSignals({ jobs }: { jobs: OpportunityListing[] }) {
  const { t } = useTranslations();
  const { sampleSize, skills } = marketSkillSignals(jobs);
  if (!sampleSize) return null;
  return (
    <Card className="mb-6 border border-ink bg-paper">
      <section aria-labelledby="market-skill-heading" className="space-y-3">
        <h2 id="market-skill-heading" className="font-mono text-lg font-bold">
          {t('marketSignals.title')}
        </h2>
        <p className="text-sm text-ink-soft">{t('marketSignals.note', { total: sampleSize })}</p>
        {skills.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {skills.slice(0, 6).map(({ skill, count }) => {
              const topic = suggestRoadmapTopics(skill, catalog)[0];
              return (
                <li
                  key={skill}
                  className="flex flex-wrap items-center justify-between gap-2 border border-ink p-3"
                >
                  <span className="text-sm">
                    <strong>{skill}</strong> ·{' '}
                    {t('marketSignals.mentions', { count, total: sampleSize })}
                  </span>
                  {topic && (
                    <Link
                      href={topic.href}
                      className="text-sm font-semibold underline underline-offset-4"
                    >
                      {t('marketSignals.study', { skill })}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm">{t('marketSignals.empty')}</p>
        )}
      </section>
    </Card>
  );
}
