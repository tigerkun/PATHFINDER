import { describe, expect, it } from 'vitest';
import type { OpportunityListing } from '@/lib/api/opportunities';
import { marketSkillSignals } from '@/lib/utils/market-skill-signals';

function listing(id: string, title: string, excerpt: string): OpportunityListing {
  return {
    opportunity_id: id,
    provider: 'greenhouse',
    board_token: 'example',
    title,
    location: null,
    departments: [],
    source_updated_at: null,
    source_url: 'https://example.com/' + id,
    description_excerpt: excerpt,
    compensation_summary: null,
  };
}

describe('market skill signals', () => {
  it('counts mentions once per distinct listing and avoids substring matches', () => {
    const result = marketSkillSignals([
      listing('1', 'React developer', 'React and SQL'),
      listing('1', 'React developer', 'React and SQL'),
      listing('2', 'Python developer', 'PostgreSQL'),
      listing('3', 'Developer', 'reactive systems'),
    ]);
    expect(result.sampleSize).toBe(3);
    expect(result.skills).toContainEqual({ skill: 'React', count: 1 });
    expect(result.skills).toContainEqual({ skill: 'SQL', count: 1 });
    expect(result.skills).toContainEqual({ skill: 'PostgreSQL', count: 1 });
    expect(result.skills).toContainEqual({ skill: 'Python', count: 1 });
  });

  it('returns an empty sample without inventing demand', () => {
    expect(marketSkillSignals([])).toEqual({ sampleSize: 0, skills: [] });
  });
});
