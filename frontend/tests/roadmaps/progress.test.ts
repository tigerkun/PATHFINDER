import { beforeEach, describe, expect, it } from 'vitest';
import { catalog } from '@/lib/roadmaps/catalog';
import {
  nextAvailableNode,
  readRoadmapProgress,
  writeRoadmapProgress,
} from '@/lib/roadmaps/progress';

describe('roadmap progress', () => {
  beforeEach(() => localStorage.clear());

  it('stores progress per track and reads only known topic ids', () => {
    expect(
      writeRoadmapProgress({
        'frontend-developer': {
          completedNodeIds: ['html-semantics', 'unknown-topic'],
          projectComplete: true,
        },
      })
    ).toBe(true);

    const progress = readRoadmapProgress(catalog);
    expect(progress['frontend-developer']).toEqual({
      completedNodeIds: ['html-semantics'],
      projectComplete: true,
    });
    expect(progress['backend-developer']).toEqual({ completedNodeIds: [], projectComplete: false });
  });

  it('returns empty progress for malformed storage', () => {
    localStorage.setItem('pathfinder.roadmap-progress.v1', '{bad json');
    expect(readRoadmapProgress(catalog)['frontend-developer']).toEqual({
      completedNodeIds: [],
      projectComplete: false,
    });
  });

  it('recommends prerequisite-ready topics in catalog order', () => {
    const track = catalog.tracks[0];
    const next = nextAvailableNode(track, {
      completedNodeIds: [
        'html-semantics',
        'css-box-model',
        'responsive-design',
        'javascript-basics',
      ],
      projectComplete: false,
    });
    expect(next?.id).toBe('javascript-async');
  });
});
