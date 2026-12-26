import { type RoadmapCatalog, type RoadmapTrack } from './types';

export interface RoadmapProgress {
  completedNodeIds: string[];
  projectComplete: boolean;
}

export type RoadmapProgressMap = Record<string, RoadmapProgress>;

const STORAGE_KEY = 'pathfinder.roadmap-progress.v1';

export function emptyRoadmapProgress(): RoadmapProgress {
  return { completedNodeIds: [], projectComplete: false };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeProgress(value: unknown, validNodeIds: Set<string>): RoadmapProgress {
  if (!isRecord(value)) return emptyRoadmapProgress();
  const completedNodeIds = Array.isArray(value.completedNodeIds)
    ? [
        ...new Set(value.completedNodeIds.filter((id): id is string => typeof id === 'string')),
      ].filter((id) => validNodeIds.has(id))
    : [];
  return { completedNodeIds, projectComplete: value.projectComplete === true };
}

export function readRoadmapProgress(catalog: RoadmapCatalog): RoadmapProgressMap {
  const empty = Object.fromEntries(
    catalog.tracks.map((track) => [track.id, emptyRoadmapProgress()])
  );
  if (typeof window === 'undefined') return empty;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return empty;
    const parsed: unknown = JSON.parse(stored);
    if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.tracks)) return empty;
    const storedTracks = parsed.tracks;
    return Object.fromEntries(
      catalog.tracks.map((track) => [
        track.id,
        normalizeProgress(storedTracks[track.id], new Set(track.nodes.map((node) => node.id))),
      ])
    );
  } catch {
    return empty;
  }
}

export function writeRoadmapProgress(progress: RoadmapProgressMap): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tracks: progress }));
    return true;
  } catch {
    return false;
  }
}

export function nextAvailableNode(track: RoadmapTrack, progress: RoadmapProgress) {
  const completed = new Set(progress.completedNodeIds);
  return track.nodes.find(
    (node) =>
      !completed.has(node.id) &&
      (node.prerequisites ?? []).every((prerequisite) => completed.has(prerequisite))
  );
}
