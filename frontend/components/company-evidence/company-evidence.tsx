'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { COMPANY_EVIDENCE_GROUPS } from './types';
import type { CompanyEvidenceLabels, CompanyEvidenceProps, CompanyResearchResult } from './types';

function publicationLabel(
  value: string | null | undefined,
  locale: string,
  labels: CompanyEvidenceLabels
) {
  if (!value || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return labels.sourceDateUnknown;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return labels.sourceDateUnknown;
  return labels.sourcePublished(
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
  );
}

function EvidenceItem({
  item,
  openSource,
  locale,
  labels,
}: {
  item: CompanyResearchResult;
  openSource: string;
  locale: string;
  labels: CompanyEvidenceLabels;
}) {
  return (
    <Card className="h-full border border-ink bg-paper p-4">
      <p className="font-mono text-xs uppercase tracking-wide text-primary">{item.source_domain}</p>
      <h3 className="mt-2 font-semibold leading-snug">{item.title}</h3>
      {item.snippet && <p className="mt-3 text-sm leading-relaxed text-ink-soft">{item.snippet}</p>}
      <p className="mt-3 text-xs text-ink-soft">
        {publicationLabel(item.published_at, locale, labels)}
      </p>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
      >
        {openSource}
        <ArrowSquareOut aria-hidden="true" className="size-4" />
      </a>
    </Card>
  );
}

export function CompanyEvidence({
  locale,
  groups,
  labels,
  activeGroup,
  onGroupFilter,
}: CompanyEvidenceProps) {
  const isAll = activeGroup === null;
  const visibleGroups = activeGroup ? [activeGroup] : COMPANY_EVIDENCE_GROUPS;

  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-soft">{labels.explanation}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={labels.filter.all}>
        <Button
          type="button"
          variant={isAll ? 'default' : 'outline'}
          aria-pressed={isAll ? 'true' : 'false'}
          onClick={() => onGroupFilter(null)}
        >
          {labels.filter.all}
        </Button>
        {COMPANY_EVIDENCE_GROUPS.map((group) => (
          <Button
            key={group}
            type="button"
            variant={activeGroup === group ? 'default' : 'outline'}
            aria-pressed={activeGroup === group ? 'true' : 'false'}
            onClick={() => onGroupFilter(group)}
          >
            {labels.filter[group]}
          </Button>
        ))}
      </div>
      {isAll && <h2 className="font-mono text-lg font-bold">{labels.filter.all}</h2>}
      {visibleGroups.map((group) => {
        const items = groups[group] ?? [];
        const groupLabels = labels.groups[group];
        const Heading = isAll ? 'h3' : 'h2';
        return (
          <section key={group} aria-labelledby={`evidence-${group}`}>
            <Heading id={`evidence-${group}`} className="font-mono text-lg font-bold">
              {groupLabels.heading}
            </Heading>
            {items.length ? (
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {items.map((item, idx) => (
                  <li key={`${item.url}-${idx}`}>
                    <EvidenceItem
                      item={item}
                      openSource={groupLabels.openSource}
                      locale={locale}
                      labels={labels}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title={groupLabels.heading}
                description={groupLabels.empty}
                variant="framed"
              />
            )}
          </section>
        );
      })}
    </div>
  );
}
