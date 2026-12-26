'use client';

import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/ui/empty-state';
import { OpportunityCard } from './opportunity-card';
import type { OpportunitySourceStatus } from '@/lib/api/opportunities';
import type { OpportunityResultsProps } from './types';

function allSourcesFailed(sources: OpportunitySourceStatus[]): boolean {
  return sources.length > 0 && sources.every((source) => source.status === 'error');
}

function hasPartialFailure(sources: OpportunitySourceStatus[]): boolean {
  return sources.some((source) => source.status === 'error') && !allSourcesFailed(sources);
}

export function OpportunityResults({
  result,
  error,
  isSearching,
  locale,
  labels,
  cardLabels,
  renderJobAction,
}: OpportunityResultsProps) {
  const failed = result ? allSourcesFailed(result.sources) : false;
  const partial = result ? hasPartialFailure(result.sources) : false;

  return (
    <div className="space-y-6">
      {isSearching && (
        <p className="font-mono text-sm" role="status" aria-live="polite">
          {labels.searching}
        </p>
      )}
      {error && (
        <Alert tone="error" title={labels.allSourcesFailed}>
          {error}
        </Alert>
      )}
      {result && failed && <Alert tone="error" title={labels.allSourcesFailed} />}
      {result && partial && (
        <p className="font-mono text-sm text-warning-text" role="status">
          {labels.partialFailure}
        </p>
      )}
      {result?.duplicates_removed && labels.duplicates ? (
        <p className="font-mono text-xs text-ink-soft" role="status">
          {labels.duplicates}: {result.duplicates_removed}
        </p>
      ) : null}
      {result && result.sources.length > 0 && (
        <ul
          className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-soft"
          aria-label={labels.sources}
        >
          {result.sources.map((source) => (
            <li
              key={`${source.provider}:${source.board_token}`}
              className="inline-flex items-center gap-2"
            >
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 ${source.status === 'success' ? 'bg-success' : 'bg-destructive'}`}
              />
              <span>{cardLabels.providers[source.provider] ?? source.provider} ·</span>
              <span className="font-mono">{source.board_token}</span>
              <span>
                {source.status === 'success'
                  ? String(source.result_count)
                  : labels.sourceUnavailable}
              </span>
              {source.status === 'error' &&
                source.error_code &&
                labels.sourceErrors?.[source.error_code] && (
                  <span className="text-warning-text">
                    {labels.sourceErrors[source.error_code]}
                  </span>
                )}
            </li>
          ))}
          <li>
            {labels.updated}: {new Date(result.checked_at).toLocaleString(locale)}
          </li>
        </ul>
      )}
      {result && !failed && result.jobs.length === 0 && (
        <EmptyState title={labels.emptyTitle} description={labels.emptyDescription} />
      )}
      {Boolean(result?.jobs.length) && result && (
        <ul className="grid gap-4 lg:grid-cols-2">
          {result.jobs.map((job) => (
            <li key={job.opportunity_id}>
              <OpportunityCard
                job={job}
                locale={locale}
                labels={cardLabels}
                action={renderJobAction?.(job)}
              />
            </li>
          ))}
        </ul>
      )}
      {!result && !error && !isSearching && (
        <EmptyState title={labels.emptyTitle} description={labels.emptyDescription} />
      )}
    </div>
  );
}
