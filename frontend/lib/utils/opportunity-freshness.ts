import type { OpportunityListing } from '@/lib/api/opportunities';

const OLDER_THAN_MS = 90 * 24 * 60 * 60 * 1000;

/** Source dates describe publication or update, not whether a vacancy is open. */
export function opportunityFreshness(job: OpportunityListing, now = Date.now()) {
  for (const [kind, value] of [
    ['updated', job.source_updated_at],
    ['posted', job.source_posted_at],
  ] as const) {
    if (!value || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) continue;
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp)) continue;
    return { kind, timestamp, older: now - timestamp > OLDER_THAN_MS };
  }
  return null;
}
