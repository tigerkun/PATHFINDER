'use client';

import * as React from 'react';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { type RoadmapResource } from '@/lib/roadmaps/types';

interface RoadmapResourceLinkProps {
  resource: RoadmapResource;
}

/**
 * A single external learning resource link. Opens in a new tab; the link label
 * says so in aria so assistive technology announces it. Ephemeral interaction only.
 */
export function RoadmapResourceLink({ resource }: RoadmapResourceLinkProps) {
  return (
    <li className="flex items-start gap-1 text-sm">
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${resource.title} (opens in a new tab)`}
        className={cn(
          'font-mono underline underline-offset-4 text-primary hover:text-primary-hover',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'
        )}
      >
        {resource.title}
      </a>
      <span className="text-xs text-steel">({resource.source})</span>
      <ArrowSquareOut aria-hidden="true" className="mt-1 size-3 shrink-0" />
    </li>
  );
}
