'use client';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { ArrowSquareOut } from '@phosphor-icons/react';
import type { JobPreparationProps } from './types';

const MIN_DESCRIPTION_LENGTH = 50;

export function JobPreparation({
  job,
  description,
  labels,
  busy = false,
  error = null,
  onDescriptionChange,
  onContinue,
  onClose,
}: JobPreparationProps) {
  const trimmed = description.trim();
  const isValid = trimmed.length >= MIN_DESCRIPTION_LENGTH;
  const showValidation = !isValid && description.length > 0;

  return (
    <Card className="border border-ink bg-paper">
      <div className="p-4 md:p-6 space-y-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            {labels.reviewSection}
          </p>
          <h2 className="mt-1 font-serif text-xl font-bold leading-tight">{job.title}</h2>
          <p className="mt-2 text-sm text-ink-soft leading-relaxed">
            {labels.source}: {job.provider} · {labels.board}: {job.board_token}
          </p>
          <p className="mt-1 text-xs text-steel">{labels.boardNotVerified}</p>
          {job.location && (
            <p className="mt-1 text-sm text-ink-soft">
              {labels.location}: {job.location}
            </p>
          )}
          <Link
            href={job.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
          >
            {labels.listingLink}
            <ArrowSquareOut aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="space-y-2">
          <label
            htmlFor="job-preparation-description"
            className="font-mono text-xs font-bold uppercase tracking-wider text-ink"
          >
            {labels.description}
          </label>
          <p className="text-xs text-steel">{labels.descriptionNote}</p>
          <Textarea
            id="job-preparation-description"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            disabled={busy}
            aria-invalid={showValidation}
            aria-describedby={showValidation ? 'job-preparation-validation' : undefined}
            className="w-full resize-y min-h-24"
          />
          {showValidation && (
            <p id="job-preparation-validation" className="mt-1 text-xs text-destructive">
              {labels.validation}
            </p>
          )}
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-wrap items-center gap-3 mt-2 md:mt-4">
          <Button
            type="button"
            onClick={() => {
              if (isValid) {
                onContinue(job, trimmed);
              }
            }}
            disabled={busy || !isValid}
          >
            {labels.continue}
          </Button>
          <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
            {labels.close}
          </Button>
        </div>
      </div>
    </Card>
  );
}
