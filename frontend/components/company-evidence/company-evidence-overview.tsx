'use client';

import { Alert } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { COMPANY_EVIDENCE_GROUPS } from './types';
import type { CompanyEvidenceGroup, CompanyEvidenceLabels, CompanyResearchResult } from './types';

function hasPublicationDate(item: CompanyResearchResult): boolean {
  const value = item.published_at;
  if (!value || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return false;
  return Number.isFinite(new Date(value).getTime());
}

export interface CompanyEvidenceOverviewStrings {
  regionLabel: string;
  totalSources: (n: number) => string;
  sourcesWithDates: (n: number) => string;
  groupCount: (n: number, label: string) => string;
  missingEvidenceHeading: string;
  missingEvidenceBody: (groups: string[]) => string;
  limitationsHeading: string;
  checkedAt: (date: string, count: number) => string;
}

const DEFAULT_STRINGS: CompanyEvidenceOverviewStrings = {
  regionLabel: 'Company evidence overview',
  totalSources: (n) => `${n} total sources`,
  sourcesWithDates: (n) => `${n} with publication dates`,
  groupCount: (n, label) => `${n} ${label}`,
  missingEvidenceHeading: 'Missing evidence',
  missingEvidenceBody: (groups) =>
    `No public sources found for: ${groups.join(', ')}. Company identity, claims and vacancy status are unverified; check the original links.`,
  limitationsHeading: 'Limitations',
  checkedAt: (date, count) => `Checked ${date} · ${count} results`,
};

export interface CompanyEvidenceOverviewProps {
  locale: string;
  groups: Record<CompanyEvidenceGroup, CompanyResearchResult[]>;
  labels: CompanyEvidenceLabels;
  limitations?: string[];
  checkedAt?: string | null;
  strings?: Partial<CompanyEvidenceOverviewStrings>;
}

export function CompanyEvidenceOverview({
  groups,
  labels,
  limitations,
  checkedAt,
  strings: overrideStrings,
}: CompanyEvidenceOverviewProps) {
  const strings = { ...DEFAULT_STRINGS, ...overrideStrings };
  const totalSources = COMPANY_EVIDENCE_GROUPS.reduce(
    (sum, group) => sum + (groups[group]?.length ?? 0),
    0
  );
  const datedSources = COMPANY_EVIDENCE_GROUPS.reduce(
    (sum, group) => sum + (groups[group] ?? []).filter(hasPublicationDate).length,
    0
  );
  const missingGroups = COMPANY_EVIDENCE_GROUPS.filter((group) => !(groups[group]?.length ?? 0));

  return (
    <section aria-label={strings.regionLabel} className="space-y-6">
      {/* Summary counts */}
      <Card className="p-0">
        <div className="grid gap-3 p-6 md:p-8 md:grid-cols-3 lg:grid-cols-6 border-b border-ink">
          <StatTile label={strings.totalSources(totalSources)} value={totalSources} />
          <StatTile
            label={strings.sourcesWithDates(datedSources)}
            value={datedSources}
            tone={datedSources === 0 && totalSources > 0 ? 'warning' : 'default'}
          />
          {COMPANY_EVIDENCE_GROUPS.map((group) => {
            const count = groups[group]?.length ?? 0;
            return (
              <StatTile
                key={group}
                label={strings.groupCount(count, labels.filter[group])}
                value={count}
              />
            );
          })}
        </div>
      </Card>

      {/* Missing evidence callout */}
      {missingGroups.length > 0 && (
        <Alert tone="warning" title={strings.missingEvidenceHeading}>
          {strings.missingEvidenceBody(missingGroups.map((g) => labels.filter[g]))}
        </Alert>
      )}

      {/* Limitations (no fabricated ratings or salary) */}
      {Boolean(limitations?.length) && (
        <div className="space-y-2">
          <h2 className="font-mono text-lg font-bold">{strings.limitationsHeading}</h2>
          <ul className="list-disc pl-6 space-y-1 text-sm text-ink-soft">
            {limitations!.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Checked-at line preserves the real check timestamp; never fabricates. */}
      {checkedAt && (
        <p className="font-mono text-xs text-steel">{strings.checkedAt(checkedAt, totalSources)}</p>
      )}
    </section>
  );
}

function StatTile({
  value,
  label,
  tone = 'default',
}: {
  value: number;
  label: string;
  tone?: 'default' | 'warning';
}) {
  const TONE_CLASS: Record<'default' | 'warning', string> = {
    default: 'text-ink',
    warning: 'text-warning-text',
  };
  return (
    <div className="flex flex-col gap-1">
      <span className={cn('font-mono text-xl font-bold tracking-tight', TONE_CLASS[tone])}>
        {value}
      </span>
      <span className="font-mono text-xs font-bold uppercase tracking-wider text-steel">
        {label}
      </span>
    </div>
  );
}
