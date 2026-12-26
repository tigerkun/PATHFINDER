'use client';

import { ArrowSquareOut } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { buttonClass } from '@/components/ui/button';
import { opportunityFreshness } from '@/lib/utils/opportunity-freshness';
import type { OpportunityCardProps } from './types';

export function OpportunityCard({ job, locale, labels, action }: OpportunityCardProps) {
  const providerLabel = labels.providers[job.provider] ?? job.provider;
  const freshness = opportunityFreshness(job);
  const sourceDate = freshness
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
        freshness.timestamp
      )
    : null;

  return (
    <Card className="opportunity-result-card h-full border border-ink bg-paper">
      <div className="flex h-full flex-col gap-4">
        <div>
          <p className="inline-block border-l-2 border-primary pl-2 font-mono text-xs uppercase tracking-wide text-primary">
            {providerLabel} · {job.company_name || job.board_token}
          </p>
          <h2 className="mt-3 break-words font-serif text-2xl font-bold leading-tight">
            {job.title}
          </h2>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
            {job.location && <span>{job.location}</span>}
            {job.departments.map((department) => (
              <span key={department}>{department}</span>
            ))}
          </div>
          {job.description_excerpt && (
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink-soft">
              {job.description_excerpt}
            </p>
          )}
          {job.compensation_summary && (
            <p className="mt-3 font-mono text-xs text-success">
              {labels.salary}: {job.compensation_summary}
            </p>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-ink pt-4">
          {freshness && sourceDate && (
            <span className="font-mono text-xs text-ink-soft">
              {freshness.kind === 'posted' ? labels.sourcePosted : labels.sourceUpdated}:{' '}
              {sourceDate}
            </span>
          )}
          {freshness?.older && labels.olderListing && (
            <p className="w-full text-xs text-ink-soft">{labels.olderListing}</p>
          )}
          <a
            href={job.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: 'outline', size: 'sm' })}
          >
            {labels.openListing}
            <ArrowSquareOut aria-hidden="true" className="size-4" />
          </a>
          {action}
        </div>
      </div>
    </Card>
  );
}
