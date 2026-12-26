'use client';

import * as React from 'react';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/lib/i18n';
import { type RoadmapTrack, trackTranslationSegment } from '@/lib/roadmaps/types';
import { type RoadmapProgressMap } from '@/lib/roadmaps/progress';

interface RoadmapCatalogProps {
  tracks: RoadmapTrack[];
  progressByTrack: RoadmapProgressMap;
  onSelect: (trackId: string) => void;
}

/** Track selection view: track selection is ephemeral; progress is saved locally. */
export function RoadmapCatalog({ tracks, progressByTrack, onSelect }: RoadmapCatalogProps) {
  const { t } = useTranslations();

  return (
    <div className="space-y-6">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
        {t('roadmaps.chooseTrack')}
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        {tracks.map((track, index) => {
          const nodeCount = track.nodes.length;
          const completedCount = progressByTrack[track.id]?.completedNodeIds.length ?? 0;
          const translationKey = trackTranslationSegment(track.id);
          return (
            <Card
              key={track.id}
              variant="interactive"
              className="h-full flex flex-col border-t-4 border-t-primary bg-paper"
              onClick={() => onSelect(track.id)}
            >
              <span aria-hidden="true" className="mb-3 font-mono text-xs font-bold text-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <CardTitle className="text-xl">{t(`roadmaps.${translationKey}.title`)}</CardTitle>
              <p className="mb-2 font-mono text-xs uppercase tracking-wide text-primary">
                {t(`roadmaps.${translationKey}.role`)}
              </p>
              <CardDescription className="flex-1">
                {t(`roadmaps.${translationKey}.summary`)}
              </CardDescription>
              <div className="mt-auto flex items-center gap-2 text-xs text-ink-soft">
                <span>
                  {t('roadmaps.progressSummary', { completed: completedCount, total: nodeCount })}
                </span>
              </div>
              <div aria-hidden="true" className="mt-2 flex gap-1">
                {track.nodes.map((node) => (
                  <span
                    key={node.id}
                    className={`h-1.5 flex-1 ${progressByTrack[track.id]?.completedNodeIds.includes(node.id) ? 'bg-primary' : 'bg-panel-hover'}`}
                  />
                ))}
              </div>
              <Button
                type="button"
                className="mt-6 w-full"
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(track.id);
                }}
              >
                {t('roadmaps.openTrack')}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
