import type { OpportunityListing } from '@/lib/api/opportunities';

// These terms have curated learning references in roadmaps/suggestions.ts.
const SKILLS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Git',
  'HTTP',
  'Python',
  'SQL',
  'PostgreSQL',
  'API design',
  'spreadsheets',
  'statistics',
  'data visualization',
] as const;

export interface MarketSkillSignal {
  skill: (typeof SKILLS)[number];
  count: number;
}

/** Count literal mentions in the returned excerpts, once per distinct listing. */
export function marketSkillSignals(jobs: OpportunityListing[]): {
  sampleSize: number;
  skills: MarketSkillSignal[];
} {
  const unique = [...new Map(jobs.map((job) => [job.opportunity_id, job])).values()];
  const skills = SKILLS.flatMap((skill) => {
    const pattern = new RegExp(
      `(?<![\\p{L}\\p{N}_])${skill.replace(/ /g, '\\s+')}(?![\\p{L}\\p{N}_])`,
      'iu'
    );
    const count = unique.filter((job) =>
      pattern.test(`${job.title}\n${job.description_excerpt}`)
    ).length;
    return count ? [{ skill, count }] : [];
  });
  skills.sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill, 'en'));
  return { sampleSize: unique.length, skills };
}
