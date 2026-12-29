'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import type { OpportunitySearchRequest } from '@/lib/api/opportunities';
import type { OpportunitySearchFormProps } from './types';

function splitTokens(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function TokenField({
  id,
  label,
  hint,
  value,
  onChange,
  error,
  disabled = false,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  error?: string;
  disabled?: boolean;
}) {
  const describedBy = [`${id}-hint`, error ? `${id}-error` : undefined].filter(Boolean).join(' ');
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block">
        {label}
      </Label>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        rows={3}
        maxLength={500}
        aria-describedby={describedBy}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="w-full resize-y border border-ink bg-white px-3 py-2 text-sm leading-relaxed placeholder:text-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
      <p id={`${id}-hint`} className="mt-2 text-xs leading-relaxed text-ink-soft">
        {hint}
      </p>
    </div>
  );
}

export function OpportunitySearchForm({
  labels,
  values,
  errors,
  disabled = false,
  onChangeGreenhouseTokens,
  onChangeLeverSites,
  onChangeAshbyBoards,
  onChangeKeywords,
  onChangeLocation,
  onSearch,
}: OpportunitySearchFormProps) {
  const fieldErrors = errors ?? {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request: OpportunitySearchRequest = {
      board_tokens: splitTokens(values.greenhouseTokens),
      lever_sites: splitTokens(values.leverSites),
      ashby_boards: splitTokens(values.ashbyBoards),
    };
    const query = values.query.trim();
    const location = values.location.trim();
    if (query) {
      request.query = query;
    }
    if (location) {
      request.location = location;
    }
    onSearch(request);
  }

  return (
    <form className="grid gap-6" onSubmit={handleSubmit}>
      {fieldErrors.form && (
        <Alert tone="error" title={labels.formError}>
          {fieldErrors.form}
        </Alert>
      )}
      <TokenField
        id="opportunity-greenhouse-tokens"
        label={labels.greenhouse.label}
        hint={labels.greenhouse.hint}
        value={values.greenhouseTokens}
        onChange={(event) => onChangeGreenhouseTokens(event.target.value)}
        error={fieldErrors.greenhouse}
        disabled={disabled}
      />
      <TokenField
        id="opportunity-lever-sites"
        label={labels.lever.label}
        hint={labels.lever.hint}
        value={values.leverSites}
        onChange={(event) => onChangeLeverSites(event.target.value)}
        error={fieldErrors.lever}
        disabled={disabled}
      />
      <TokenField
        id="opportunity-ashby-boards"
        label={labels.ashby.label}
        hint={labels.ashby.hint}
        value={values.ashbyBoards}
        onChange={(event) => onChangeAshbyBoards(event.target.value)}
        error={fieldErrors.ashby}
        disabled={disabled}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="opportunity-keywords" className="mb-2 block">
            {labels.keywords.label}
          </Label>
          <Input
            id="opportunity-keywords"
            name="keywords"
            value={values.query}
            onChange={(event) => onChangeKeywords(event.target.value)}
            placeholder={labels.keywords.placeholder}
            maxLength={200}
            aria-describedby={fieldErrors.keywords ? 'opportunity-keywords-error' : undefined}
            aria-invalid={Boolean(fieldErrors.keywords)}
            disabled={disabled}
          />
          {fieldErrors.keywords && (
            <p id="opportunity-keywords-error" className="mt-1 text-xs text-destructive">
              {fieldErrors.keywords}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="opportunity-location" className="mb-2 block">
            {labels.location.label}
          </Label>
          <Input
            id="opportunity-location"
            name="location"
            value={values.location}
            onChange={(event) => onChangeLocation(event.target.value)}
            placeholder={labels.location.placeholder}
            maxLength={120}
            aria-describedby={fieldErrors.location ? 'opportunity-location-error' : undefined}
            aria-invalid={Boolean(fieldErrors.location)}
            disabled={disabled}
          />
          {fieldErrors.location && (
            <p className="mt-1 text-xs text-destructive">{fieldErrors.location}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={disabled}>
          {disabled ? labels.searching : labels.searchButton}
        </Button>
      </div>
    </form>
  );
}
