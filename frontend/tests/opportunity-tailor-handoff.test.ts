import { describe, expect, it } from 'vitest';

import type { OpportunityListing } from '@/lib/api/opportunities';
import {
  consumeOpportunityTailorHandoff,
  opportunitySourceContext,
  writeOpportunityTailorHandoff,
} from '@/lib/utils/opportunity-tailor-handoff';

const job: OpportunityListing = {
  opportunity_id: 'greenhouse:acme:42',
  provider: 'greenhouse',
  board_token: 'acme',
  title: 'Backend Intern',
  location: 'Remote',
  departments: ['Engineering'],
  source_updated_at: '2026-12-25T00:00:00Z',
  source_url: 'https://boards.greenhouse.io/acme/jobs/42',
  description_excerpt: 'Build APIs with the platform team.',
  compensation_summary: null,
};

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe('opportunity tailor handoff', () => {
  it.each(['adzuna', 'jooble'] as const)('preserves %s source context', (provider) => {
    const listing = {
      ...job,
      provider,
      board_token: 'in',
      source_url: 'https://example.com/jobs/42',
    };
    expect(opportunitySourceContext(listing)).toMatchObject({
      provider,
      board_token: 'in',
      source_url: 'https://example.com/jobs/42',
    });
  });
  it('sends only public source context, without query parameters or description', () => {
    expect(
      opportunitySourceContext({
        ...job,
        source_url: 'https://boards.greenhouse.io/acme/jobs/42?tracking=private#section',
      })
    ).toEqual({
      provider: 'greenhouse',
      board_token: 'acme',
      title: 'Backend Intern',
      source_url: 'https://boards.greenhouse.io/acme/jobs/42',
    });
  });

  it('stores a bounded tab-local handoff and consumes it once', () => {
    const tabStorage = storage();
    const token = writeOpportunityTailorHandoff(
      job,
      'Reviewed description with enough detail to tailor this resume safely.',
      { storage: tabStorage, now: 1_000 }
    );

    expect(token).toMatch(/^[A-Za-z0-9_-]{16,}$/);
    expect(token).not.toContain('Reviewed');
    expect(consumeOpportunityTailorHandoff(token!, { storage: tabStorage, now: 2_000 })).toEqual({
      job,
      description: 'Reviewed description with enough detail to tailor this resume safely.',
    });
    expect(consumeOpportunityTailorHandoff(token!, { storage: tabStorage, now: 2_001 })).toBeNull();
  });

  it('rejects an expired handoff and clears it from the tab', () => {
    const tabStorage = storage();
    const token = writeOpportunityTailorHandoff(
      job,
      'A reviewed job description with sufficient detail for tailoring.',
      {
        storage: tabStorage,
        now: 1_000,
        ttlMs: 100,
      }
    );

    expect(consumeOpportunityTailorHandoff(token!, { storage: tabStorage, now: 1_101 })).toBeNull();
    expect(consumeOpportunityTailorHandoff(token!, { storage: tabStorage, now: 1_102 })).toBeNull();
  });

  it('rejects oversized descriptions and unsafe source URLs', () => {
    const tabStorage = storage();
    expect(
      writeOpportunityTailorHandoff(job, 'x'.repeat(30_001), { storage: tabStorage })
    ).toBeNull();
    expect(
      writeOpportunityTailorHandoff(
        { ...job, source_url: 'javascript:alert(1)' },
        'Reviewed description',
        { storage: tabStorage }
      )
    ).toBeNull();
  });

  it('leaves a valid handoff intact when an unrelated token is presented', () => {
    const tabStorage = storage();
    const token = writeOpportunityTailorHandoff(
      job,
      'Reviewed description with sufficient detail for tailoring.',
      { storage: tabStorage }
    );
    expect(consumeOpportunityTailorHandoff('unrelated', { storage: tabStorage })).toBeNull();
    expect(consumeOpportunityTailorHandoff(token!, { storage: tabStorage })?.job).toEqual(job);
  });
});
