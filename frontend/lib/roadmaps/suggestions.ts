import type { RoadmapCatalog, RoadmapId } from './types';

type TopicReference = readonly [RoadmapId, string];

// Explicit catalog associations. Unknown skills receive no guessed recommendation.
const topicsBySkill: Record<string, readonly TopicReference[]> = {
  html: [['frontend-developer', 'html-semantics']],
  css: [['frontend-developer', 'css-box-model']],
  javascript: [['frontend-developer', 'javascript-basics']],
  react: [['frontend-developer', 'react-basics']],
  git: [['frontend-developer', 'git-basics']],
  http: [['backend-developer', 'http-basics']],
  python: [
    ['backend-developer', 'python-basics'],
    ['data-analyst', 'python-data'],
  ],
  sql: [
    ['backend-developer', 'sql-basics'],
    ['data-analyst', 'sql-analyst'],
  ],
  postgresql: [['backend-developer', 'sql-basics']],
  'api design': [['backend-developer', 'api-design']],
  spreadsheets: [['data-analyst', 'spreadsheets']],
  statistics: [['data-analyst', 'stats-basics']],
  'data visualization': [['data-analyst', 'visualization']],
};

export interface SuggestedTopic {
  title: string;
  trackId: RoadmapId;
  href: string;
}

export function suggestRoadmapTopics(skill: string, catalog: RoadmapCatalog): SuggestedTopic[] {
  const key = skill.trim().toLowerCase().replace(/\s+/g, ' ');
  const references = Object.hasOwn(topicsBySkill, key) ? topicsBySkill[key] : [];
  return references.flatMap(([trackId, nodeId]) => {
    const track = catalog.tracks.find((item) => item.id === trackId);
    const node = track?.nodes.find((item) => item.id === nodeId);
    return node
      ? [{ title: node.title, trackId, href: '/roadmaps?track=' + trackId + '#topic-' + nodeId }]
      : [];
  });
}
