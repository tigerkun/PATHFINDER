'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button, buttonClass } from '@/components/ui/button';
import { useTranslations } from '@/lib/i18n';
import {
  type RoadmapTrack,
  type RoadmapNode,
  nodeTitleById,
  trackTranslationSegment,
} from '@/lib/roadmaps/types';
import { RoadmapResourceLink } from './roadmap-resource-link';
import { cn } from '@/lib/utils';
import { nextAvailableNode, type RoadmapProgress } from '@/lib/roadmaps/progress';

interface RoadmapTrackProps {
  track: RoadmapTrack;
  progress: RoadmapProgress;
  onToggleNode: (nodeId: string) => void;
  onToggleProject: () => void;
  onBack: () => void;
}

function EstimateChip({ minutes }: { minutes: number }) {
  return (
    <span className="inline-flex items-center rounded-none border border-panel bg-panel px-2 py-1 text-xs text-steel font-mono">
      ≈ {minutes} min (rough estimate)
    </span>
  );
}

function NodePrerequisites({ track, node }: { track: RoadmapTrack; node: RoadmapNode }) {
  if (!node.prerequisites?.length) return null;
  const titles = node.prerequisites.map((id) => nodeTitleById(track, id)).filter(Boolean);
  if (!titles.length) return null;
  return <p className="mb-1 text-xs font-mono text-ink-soft">Builds on: {titles.join(', ')}.</p>;
}

function RoadmapNode({
  track,
  node,
  completed,
  onToggle,
}: {
  track: RoadmapTrack;
  node: RoadmapNode;
  completed: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslations();
  return (
    <Card
      id={'topic-' + node.id}
      tabIndex={-1}
      className={cn('mb-4 scroll-mt-6', completed && 'border border-success')}
    >
      <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
        <CardTitle className={cn('text-lg', completed && 'line-through decoration-success')}>
          {node.title}
        </CardTitle>
        <Button
          type="button"
          variant={completed ? 'success' : 'outline'}
          size="sm"
          aria-pressed={completed}
          aria-label={`${completed ? t('roadmaps.markIncomplete') : t('roadmaps.markComplete')}: ${node.title}`}
          onClick={onToggle}
        >
          {completed ? t('roadmaps.markIncomplete') : t('roadmaps.markComplete')}
        </Button>
      </div>
      <NodePrerequisites track={track} node={node} />
      <CardDescription className="mb-3">{node.description}</CardDescription>
      {node.estimatedMinutes && (
        <div className="mb-2 flex items-center gap-2">
          <EstimateChip minutes={node.estimatedMinutes} />
        </div>
      )}
      <div className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-primary">
        Resources
      </div>
      {node.resources.length ? (
        <ul className="mb-4 space-y-1">
          {node.resources.map((r) => (
            <RoadmapResourceLink key={r.url} resource={r} />
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-xs text-steel">No linked resources.</p>
      )}
    </Card>
  );
}

export function RoadmapTrack({
  track,
  progress,
  onToggleNode,
  onToggleProject,
  onBack,
}: RoadmapTrackProps) {
  const { t } = useTranslations();
  const completed = new Set(progress.completedNodeIds);
  const nextNode = nextAvailableNode(track, progress);
  const progressPercent = track.nodes.length
    ? Math.round((completed.size / track.nodes.length) * 100)
    : 0;
  const translationKey = trackTranslationSegment(track.id);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          {t('common.back')}
        </Button>
      </div>

      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
          {t('roadmaps.topics')}
        </p>
        <h1 className="mt-1 font-serif text-4xl font-bold leading-none tracking-tight text-balance">
          {t(`roadmaps.${translationKey}.title`)}
        </h1>
        <p className="mt-4 max-w-[60ch] font-mono text-sm text-ink-soft">
          {t(`roadmaps.${translationKey}.role`)}
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {t(`roadmaps.${translationKey}.summary`)}
        </p>
        <p className="mt-3 text-xs text-steel">{t('roadmaps.readOnlyNote')}</p>
      </div>

      <Card className="border border-ink">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            {t('roadmaps.progress')}
          </h2>
          <span className="font-mono text-xs text-ink-soft">
            {t('roadmaps.progressSummary', {
              completed: completed.size,
              total: track.nodes.length,
            })}
          </span>
        </div>
        <div
          className="h-2 w-full border border-ink bg-panel"
          role="progressbar"
          aria-label={t('roadmaps.progress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <div
            className="h-full bg-primary transition-[width]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="mt-4 text-xs font-mono uppercase tracking-wide text-ink-soft">
          {nextNode
            ? `${t('roadmaps.nextTopic')}: ${nextNode.title}`
            : t('roadmaps.allTopicsComplete')}
        </p>
      </Card>

      <div className="space-y-6">
        {track.nodes.map((node) => (
          <RoadmapNode
            key={node.id}
            track={track}
            node={node}
            completed={completed.has(node.id)}
            onToggle={() => onToggleNode(node.id)}
          />
        ))}
      </div>

      <Card className="border border-ink bg-paper">
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl font-bold leading-none tracking-tight">
            {t('roadmaps.milestone')}
          </h2>
          <h3 className="font-serif text-xl font-bold leading-none">{track.project.title}</h3>
          <p className="max-w-2xl leading-relaxed text-ink-soft">{track.project.description}</p>
          {track.project.estimatedMinutes && (
            <div className="mt-2 flex items-center gap-2">
              <EstimateChip minutes={track.project.estimatedMinutes} />
            </div>
          )}
          <Button
            type="button"
            className="mt-3 self-start"
            variant={progress.projectComplete ? 'success' : 'outline'}
            size="sm"
            aria-pressed={progress.projectComplete}
            onClick={onToggleProject}
          >
            {progress.projectComplete
              ? t('roadmaps.projectIncomplete')
              : t('roadmaps.projectComplete')}
          </Button>
          <div className="mt-4 font-mono text-xs font-bold uppercase tracking-wider text-primary">
            {t('roadmaps.resources')}
          </div>
          {track.project.resources.length ? (
            <ul className="space-y-1">
              {track.project.resources.map((r) => (
                <RoadmapResourceLink key={r.url} resource={r} />
              ))}
            </ul>
          ) : (
            <p className="text-xs text-steel">No linked resources.</p>
          )}
        </div>
      </Card>

      <Card className="border border-ink bg-paper">
        <h2 className="mb-2 font-serif text-2xl font-bold leading-none tracking-tight">
          {t('roadmaps.careerLoop')}
        </h2>
        <p className="mb-4 max-w-2xl text-sm text-ink-soft">
          {t('roadmaps.careerLoopDescription')}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link className={buttonClass({ variant: 'outline', size: 'sm' })} href="/builder">
            {t('roadmaps.buildResume')}
          </Link>
          <Link className={buttonClass({ variant: 'outline', size: 'sm' })} href="/opportunities">
            {t('roadmaps.findJobs')}
          </Link>
          <Link className={buttonClass({ variant: 'outline', size: 'sm' })} href="/companies">
            {t('roadmaps.researchCompanies')}
          </Link>
          <Link className={buttonClass({ variant: 'outline', size: 'sm' })} href="/tracker">
            {t('roadmaps.trackApplications')}
          </Link>
        </div>
      </Card>
    </div>
  );
}
