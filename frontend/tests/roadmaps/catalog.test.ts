import { describe, expect, it } from 'vitest';
import { catalog, trackById, allTrackIds } from '@/lib/roadmaps/catalog';
import { type RoadmapTrack } from '@/lib/roadmaps/types';

describe('roadmap catalog', () => {
  it('seeds three early-career tracks', () => {
    expect(allTrackIds(catalog)).toEqual([
      'frontend-developer',
      'backend-developer',
      'data-analyst',
    ]);
  });

  it('every track has ordered topics and a project milestone', () => {
    for (const track of catalog.tracks) {
      expect(track.nodes.length).toBeGreaterThan(0);
      expect(track.project.title).toBeTruthy();
      expect(track.project.description).toBeTruthy();
    }
  });

  it('trackById returns undefined for unknown ids', () => {
    expect(trackById(catalog, 'nope')).toBeUndefined();
  });

  it('every resource links to an https URL with a source', () => {
    for (const track of catalog.tracks) {
      for (const node of track.nodes) {
        for (const resource of node.resources) {
          expect(resource.url).toMatch(/^https:\/\//);
          expect(resource.source).toBeTruthy();
        }
      }
      for (const resource of track.project.resources) {
        expect(resource.url).toMatch(/^https:\/\//);
        expect(resource.source).toBeTruthy();
      }
    }
  });

  it('frontend track chains topics by prerequisite', () => {
    const frontend = trackById(catalog, 'frontend-developer') as RoadmapTrack;
    const asyncNode = frontend.nodes.find((n) => n.id === 'javascript-async');
    expect(asyncNode?.prerequisites).toContain('javascript-basics');
    const reactNode = frontend.nodes.find((n) => n.id === 'react-basics');
    expect(reactNode?.prerequisites).toContain('javascript-async');
  });
});
