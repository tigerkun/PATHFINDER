import { describe, expect, it } from 'vitest';

import { catalog } from '@/lib/roadmaps/catalog';
import { suggestRoadmapTopics } from '@/lib/roadmaps/suggestions';

describe('roadmap suggestions for missing skills', () => {
  it('offers relevant SQL topics in both backend and analytics tracks', () => {
    expect(suggestRoadmapTopics('  sQl  ', catalog).map((topic) => topic.href)).toEqual([
      '/roadmaps?track=backend-developer#topic-sql-basics',
      '/roadmaps?track=data-analyst#topic-sql-analyst',
    ]);
  });

  it('does not invent a topic for an unknown skill', () => {
    expect(suggestRoadmapTopics('Quantum compiler design', catalog)).toEqual([]);
    expect(suggestRoadmapTopics('constructor', catalog)).toEqual([]);
    expect(suggestRoadmapTopics('__proto__', catalog)).toEqual([]);
  });

  it('does not offer links to topics absent from the supplied catalog', () => {
    expect(suggestRoadmapTopics('SQL', { tracks: [] })).toEqual([]);
  });
});
