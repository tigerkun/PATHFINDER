/**
 * Roadmap catalog types.
 * Seed catalog only: static, read-only, author-written. No persistence, no scoring.
 */

export type RoadmapId = 'frontend-developer' | 'backend-developer' | 'data-analyst';

export function trackTranslationSegment(id: RoadmapId): 'frontend' | 'backend' | 'dataAnalyst' {
  if (id === 'data-analyst') return 'dataAnalyst';
  return id === 'frontend-developer' ? 'frontend' : 'backend';
}

export type ResourceType = 'docs' | 'tutorial' | 'reference' | 'tool';

export interface RoadmapResource {
  title: string;
  url: string;
  source: string;
  type: ResourceType;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  resources: RoadmapResource[];
  estimatedMinutes?: number;
  prerequisites?: string[];
}

export interface RoadmapProject {
  title: string;
  description: string;
  resources: RoadmapResource[];
  estimatedMinutes?: number;
}

export interface RoadmapTrack {
  id: RoadmapId;
  title: string;
  role: string;
  summary: string;
  nodes: RoadmapNode[];
  project: RoadmapProject;
}

export interface RoadmapCatalog {
  tracks: RoadmapTrack[];
}

export function trackById(catalog: RoadmapCatalog, id: string): RoadmapTrack | undefined {
  return catalog.tracks.find((track) => track.id === id);
}

export function allTrackIds(catalog: RoadmapCatalog): RoadmapId[] {
  return catalog.tracks.map((track) => track.id);
}

export function nodeTitleById(track: RoadmapTrack, id: string): string | undefined {
  return track.nodes.find((node) => node.id === id)?.title;
}
