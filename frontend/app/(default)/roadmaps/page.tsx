'use client';

import { useEffect, useState } from 'react';

import { PageFrame } from '@/components/ui/page-frame';
import { PageHeader } from '@/components/ui/page-header';
import { useTranslations } from '@/lib/i18n';
import { RoadmapCatalog } from '@/components/roadmaps/roadmap-catalog';
import { RoadmapTrack } from '@/components/roadmaps/roadmap-track';
import { catalog } from '@/lib/roadmaps/catalog';
import {
  emptyRoadmapProgress,
  readRoadmapProgress,
  writeRoadmapProgress,
  type RoadmapProgress,
  type RoadmapProgressMap,
} from '@/lib/roadmaps/progress';

export default function RoadmapsPage() {
  const { t } = useTranslations();
  const [trackId, setTrackId] = useState<string | null>(null);
  const [progressByTrack, setProgressByTrack] = useState<RoadmapProgressMap>(() =>
    Object.fromEntries(catalog.tracks.map((item) => [item.id, emptyRoadmapProgress()]))
  );
  const track = trackId ? catalog.tracks.find((track) => track.id === trackId) : undefined;

  useEffect(() => {
    setProgressByTrack(readRoadmapProgress(catalog));
    const requestedTrack = new URLSearchParams(window.location.search).get('track');
    if (catalog.tracks.some((item) => item.id === requestedTrack)) setTrackId(requestedTrack);
  }, []);

  useEffect(() => {
    if (!trackId) return;
    const nodeId = window.location.hash.replace(/^#topic-/, '');
    const track = catalog.tracks.find((item) => item.id === trackId);
    if (!track?.nodes.some((node) => node.id === nodeId)) return;
    const target = document.getElementById('topic-' + nodeId);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: 'start' });
  }, [trackId]);

  function updateTrackProgress(id: string, nextProgress: RoadmapProgress) {
    const next = { ...progressByTrack, [id]: nextProgress };
    setProgressByTrack(next);
    writeRoadmapProgress(next);
  }

  function toggleNode(id: string, nodeId: string) {
    const current = progressByTrack[id] ?? emptyRoadmapProgress();
    const completed = new Set(current.completedNodeIds);
    if (completed.has(nodeId)) completed.delete(nodeId);
    else completed.add(nodeId);
    updateTrackProgress(id, { ...current, completedNodeIds: [...completed] });
  }

  function toggleProject(id: string) {
    const current = progressByTrack[id] ?? emptyRoadmapProgress();
    updateTrackProgress(id, { ...current, projectComplete: !current.projectComplete });
  }

  return (
    <PageFrame>
      <PageHeader className="p-6 md:p-6">
        <PageHeader.Back href="/dashboard">{t('common.back')}</PageHeader.Back>
        <PageHeader.Title>{t('roadmaps.title')}</PageHeader.Title>
        <PageHeader.Subtitle>{t('roadmaps.subtitle')}</PageHeader.Subtitle>
      </PageHeader>
      {track ? (
        <RoadmapTrack
          track={track}
          progress={progressByTrack[track.id] ?? emptyRoadmapProgress()}
          onToggleNode={(nodeId) => toggleNode(track.id, nodeId)}
          onToggleProject={() => toggleProject(track.id)}
          onBack={() => {
            if (new URLSearchParams(window.location.search).has('track')) {
              window.history.replaceState(null, '', '/roadmaps');
            }
            setTrackId(null);
          }}
        />
      ) : (
        <RoadmapCatalog
          tracks={catalog.tracks}
          progressByTrack={progressByTrack}
          onSelect={setTrackId}
        />
      )}
    </PageFrame>
  );
}
