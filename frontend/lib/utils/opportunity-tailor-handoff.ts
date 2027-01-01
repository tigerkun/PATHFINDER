import type { OpportunityListing } from '@/lib/api/opportunities';

const STORAGE_KEY = 'pathfinder:opportunity-tailor:v1';
const DEFAULT_TTL_MS = 15 * 60 * 1000;
const MAX_DESCRIPTION_LENGTH = 30_000;
const MAX_ENVELOPE_LENGTH = 45_000;

type TabStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
interface HandoffOptions {
  storage?: TabStorage;
  now?: number;
  ttlMs?: number;
}

export interface OpportunityTailorHandoff {
  job: OpportunityListing;
  description: string;
}

export function opportunitySourceContext(job: OpportunityListing) {
  if (!validJob(job)) return null;
  const url = new URL(job.source_url);
  url.search = '';
  url.hash = '';
  return {
    provider: job.provider,
    board_token: job.board_token,
    title: job.title,
    source_url: url.toString(),
  };
}

function tabStorage(options: HandoffOptions): TabStorage {
  return options.storage ?? window.sessionStorage;
}

function validJob(value: unknown): value is OpportunityListing {
  if (!value || typeof value !== 'object') return false;
  const job = value as Partial<OpportunityListing>;
  if (
    !['greenhouse', 'lever', 'ashby', 'adzuna', 'jooble'].includes(job.provider ?? '') ||
    typeof job.opportunity_id !== 'string' ||
    job.opportunity_id.length > 200 ||
    typeof job.board_token !== 'string' ||
    job.board_token.trim().length < 1 ||
    job.board_token.length > 80 ||
    !/^[A-Za-z0-9_.: -]{1,80}$/.test(job.board_token) ||
    typeof job.title !== 'string' ||
    job.title.length > 300 ||
    typeof job.source_url !== 'string' ||
    job.source_url.length > 2000 ||
    typeof job.description_excerpt !== 'string' ||
    job.description_excerpt.length > 12_000 ||
    !Array.isArray(job.departments) ||
    job.departments.length > 50 ||
    !job.departments.every((item) => typeof item === 'string' && item.length <= 200) ||
    !(job.location === null || (typeof job.location === 'string' && job.location.length <= 300)) ||
    !(
      job.source_updated_at === null ||
      (typeof job.source_updated_at === 'string' && job.source_updated_at.length <= 80)
    ) ||
    !(
      job.compensation_summary === null ||
      (typeof job.compensation_summary === 'string' && job.compensation_summary.length <= 500)
    )
  )
    return false;
  try {
    const url = new URL(job.source_url);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password
    );
  } catch {
    return false;
  }
}

export function writeOpportunityTailorHandoff(
  job: OpportunityListing,
  description: string,
  options: HandoffOptions = {}
): string | null {
  const reviewed = description.trim();
  const ttl = options.ttlMs ?? DEFAULT_TTL_MS;
  const now = options.now ?? Date.now();
  if (
    !validJob(job) ||
    reviewed.length < 50 ||
    reviewed.length > MAX_DESCRIPTION_LENGTH ||
    !Number.isFinite(now) ||
    !Number.isFinite(ttl) ||
    ttl <= 0 ||
    ttl > DEFAULT_TTL_MS
  )
    return null;
  try {
    const token = crypto.randomUUID();
    const value = JSON.stringify({
      token,
      createdAt: now,
      expiresAt: now + ttl,
      job,
      description: reviewed,
    });
    if (value.length > MAX_ENVELOPE_LENGTH) return null;
    tabStorage(options).setItem(STORAGE_KEY, value);
    return token;
  } catch {
    return null;
  }
}

export function consumeOpportunityTailorHandoff(
  token: string,
  options: HandoffOptions = {}
): OpportunityTailorHandoff | null {
  if (!/^[A-Za-z0-9_-]{16,80}$/.test(token)) return null;
  try {
    const storage = tabStorage(options);
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    if (raw.length > MAX_ENVELOPE_LENGTH) {
      storage.removeItem(STORAGE_KEY);
      return null;
    }
    const entry = JSON.parse(raw);
    if (entry.token !== token) return null;
    storage.removeItem(STORAGE_KEY);
    const now = options.now ?? Date.now();
    if (
      !Number.isFinite(now) ||
      !Number.isFinite(entry.createdAt) ||
      !Number.isFinite(entry.expiresAt) ||
      now < entry.createdAt ||
      now >= entry.expiresAt ||
      entry.expiresAt - entry.createdAt > DEFAULT_TTL_MS ||
      !validJob(entry.job) ||
      typeof entry.description !== 'string' ||
      entry.description.trim().length < 50 ||
      entry.description.length > MAX_DESCRIPTION_LENGTH
    )
      return null;
    return { job: entry.job, description: entry.description };
  } catch {
    return null;
  }
}
