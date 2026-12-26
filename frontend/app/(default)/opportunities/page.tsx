'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from '@phosphor-icons/react';

import {
  OpportunityResults,
  OpportunitySearchForm,
  type SearchFormErrors,
  type SearchFormValues,
} from '@/components/opportunities';
import { buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { JobPreparation } from '@/components/job-preparation';
import { MarketSkillSignals } from '@/components/opportunities/market-skill-signals';
import { writeOpportunityTailorHandoff } from '@/lib/utils/opportunity-tailor-handoff';
import {
  addReviewedBoard,
  reviewedBoardFromLink,
  REVIEWED_PUBLIC_BOARDS,
} from '@/lib/data/public-board-registry';
import {
  searchOpportunities,
  type OpportunityListing,
  type OpportunitySearchRequest,
  type OpportunitySearchResponse,
} from '@/lib/api/opportunities';
import { useTranslations } from '@/lib/i18n';

const emptyValues: SearchFormValues = {
  greenhouseTokens: '',
  leverSites: '',
  ashbyBoards: '',
  query: '',
  location: '',
};

function normalizeBoards(boards: string[] = []): string[] | null {
  if (boards.some((board) => !/^[A-Za-z0-9_-]{1,80}$/.test(board))) return null;
  const seen = new Set<string>();
  const unique = boards.filter((board) => {
    const key = board.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique.length > 5 ? null : unique;
}

export default function OpportunitiesPage() {
  const { t, locale } = useTranslations();
  const router = useRouter();
  const [selectedJob, setSelectedJob] = useState<OpportunityListing | null>(null);
  const [description, setDescription] = useState('');
  const [handoffError, setHandoffError] = useState<string | null>(null);
  const [values, setValues] = useState(emptyValues);
  const [result, setResult] = useState<OpportunitySearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SearchFormErrors>({});
  const [isSearching, setIsSearching] = useState(false);
  const [marketQuery, setMarketQuery] = useState('');
  const [marketLocation, setMarketLocation] = useState('');
  const [marketProvider, setMarketProvider] = useState<'auto' | 'adzuna' | 'jooble'>('auto');

  useEffect(() => {
    const board = reviewedBoardFromLink(
      new URLSearchParams(window.location.search).get('companyBoard')
    );
    if (board) setValues((current) => addReviewedBoard(current, board) ?? current);
  }, []);

  function update(field: keyof SearchFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError(null);
    setFieldErrors({});
    setResult(null);
    setError(null);
  }

  async function handleSearch(request: OpportunitySearchRequest) {
    const greenhouse = normalizeBoards(request.board_tokens);
    const lever = normalizeBoards(request.lever_sites);
    const ashby = normalizeBoards(request.ashby_boards);
    setResult(null);
    setError(null);
    setFormError(null);
    setFieldErrors({});
    if (!greenhouse || !lever || !ashby) {
      const message = t('opportunities.invalidBoards');
      setFormError(message);
      setFieldErrors({
        greenhouse: greenhouse === null ? message : undefined,
        lever: lever === null ? message : undefined,
        ashby: ashby === null ? message : undefined,
      });
      return;
    }
    if (!greenhouse.length && !lever.length && !ashby.length) {
      setFormError(t('opportunities.firstBoards'));
      return;
    }
    setIsSearching(true);
    try {
      setResult(
        await searchOpportunities({
          board_tokens: greenhouse,
          lever_sites: lever,
          ashby_boards: ashby,
          ...(request.query ? { query: request.query } : {}),
          ...(request.location ? { location: request.location } : {}),
        })
      );
    } catch {
      setError(t('opportunities.allSourcesFailed'));
    } finally {
      setIsSearching(false);
    }
  }

  async function handleMarketSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!marketQuery.trim() || (marketProvider !== 'adzuna' && !marketLocation.trim())) return;
    setIsSearching(true);
    setResult(null);
    setError(null);
    setFormError(null);
    setFieldErrors({});
    try {
      setResult(
        await searchOpportunities({
          market_provider: marketProvider,
          query: marketQuery.trim(),
          location: marketLocation.trim() || undefined,
        })
      );
    } catch {
      setError(t('opportunities.allSourcesFailed'));
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-ink">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 font-mono text-sm font-semibold hover:text-primary"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t('nav.backToDashboard')}
          </Link>
          <Link href="/companies" className="font-mono text-xs underline underline-offset-4">
            {t('home.researchCompanies')}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
            {t('opportunities.publicBoards')}
          </p>
          <h1 className="mt-3 font-mono text-4xl font-bold tracking-tight sm:text-5xl">
            {t('opportunities.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            {t('opportunities.publicSubtitle')}
          </p>
        </div>
        <Card className="mt-8 border border-ink bg-paper">
          <form className="grid gap-4" onSubmit={handleMarketSearch}>
            <h2 className="font-mono text-lg font-bold">{t('marketSearch.title')}</h2>
            <p className="text-sm text-ink-soft">{t('marketSearch.note')}</p>
            <div className="grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold">
                {t('opportunities.keywordsLabel')}
                <Input
                  value={marketQuery}
                  onChange={(event) => setMarketQuery(event.target.value)}
                  maxLength={200}
                  required
                  disabled={isSearching}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                {t('opportunities.locationLabel')}
                <Input
                  value={marketLocation}
                  onChange={(event) => setMarketLocation(event.target.value)}
                  maxLength={120}
                  required={marketProvider !== 'adzuna'}
                  disabled={isSearching}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                {t('marketSearch.provider')}
                <select
                  className="rounded-none border border-ink bg-paper p-2"
                  value={marketProvider}
                  disabled={isSearching}
                  onChange={(event) =>
                    setMarketProvider(event.target.value as typeof marketProvider)
                  }
                >
                  <option value="auto">{t('marketSearch.auto')}</option>
                  <option value="adzuna">Adzuna</option>
                  <option value="jooble">Jooble</option>
                </select>
              </label>
            </div>
            <div>
              <button
                type="submit"
                disabled={isSearching}
                className={buttonClass({ variant: 'default' })}
              >
                {isSearching ? t('marketSearch.searching') : t('marketSearch.search')}
              </button>
            </div>
          </form>
        </Card>
        <Card className="mt-8 border border-ink bg-paper">
          <section className="mb-6 space-y-3" aria-label={t('opportunityDiscovery.title')}>
            <h2 className="font-mono text-sm font-bold">{t('opportunityDiscovery.title')}</h2>
            <p className="text-xs text-ink-soft">{t('opportunityDiscovery.limit')}</p>
            <ul className="flex flex-wrap gap-3">
              {REVIEWED_PUBLIC_BOARDS.map((board) => (
                <li key={board.provider + ':' + board.token} className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSearching}
                    className={buttonClass({ variant: 'outline', size: 'sm' })}
                    onClick={() => {
                      const next = addReviewedBoard(values, board);
                      if (!next) {
                        setFormError(t('opportunityDiscovery.limit'));
                        return;
                      }
                      setValues(next);
                      setFormError(null);
                      setFieldErrors({});
                      setResult(null);
                      setError(null);
                    }}
                  >
                    {t('opportunityDiscovery.add')} {board.name}
                  </button>
                  <a
                    href={board.reference}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('opportunityDiscovery.reference') + ': ' + board.name}
                    className="text-xs underline"
                  >
                    {board.provider}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-soft">{t('opportunityDiscovery.manualBoard')}</p>
          </section>
          <OpportunitySearchForm
            values={values}
            disabled={isSearching}
            errors={{ ...fieldErrors, form: formError ?? undefined }}
            labels={{
              greenhouse: {
                label: t('opportunities.boardTokensLabel'),
                hint: t('opportunities.boardTokensHint'),
              },
              lever: {
                label: t('opportunities.leverBoardsLabel'),
                hint: t('opportunities.leverBoardsHint'),
              },
              ashby: {
                label: t('opportunities.ashbyBoardsLabel'),
                hint: t('opportunities.ashbyBoardsHint'),
              },
              keywords: {
                label: t('opportunities.keywordsLabel'),
                placeholder: t('opportunities.keywordsPlaceholder'),
              },
              location: {
                label: t('opportunities.locationLabel'),
                placeholder: t('opportunities.locationPlaceholder'),
              },
              searchButton: t('opportunities.searchButton'),
              searching: t('opportunities.searching'),
              formError: t('opportunities.title'),
            }}
            onChangeGreenhouseTokens={(value) => update('greenhouseTokens', value)}
            onChangeLeverSites={(value) => update('leverSites', value)}
            onChangeAshbyBoards={(value) => update('ashbyBoards', value)}
            onChangeKeywords={(value) => update('query', value)}
            onChangeLocation={(value) => update('location', value)}
            onSearch={handleSearch}
          />
          <p className="mt-4 text-xs text-ink-soft">{t('opportunities.note')}</p>
          <Link href="/tracker" className="mt-3 inline-block text-sm underline">
            {t('opportunityDiscovery.manualJob')}
          </Link>
        </Card>
        <div className="mt-8">
          {result &&
            result.jobs.some((job) => ['greenhouse', 'lever', 'ashby'].includes(job.provider)) && (
              <MarketSkillSignals
                jobs={result.jobs.filter((job) =>
                  ['greenhouse', 'lever', 'ashby'].includes(job.provider)
                )}
              />
            )}
          <OpportunityResults
            result={result}
            error={error}
            isSearching={isSearching}
            locale={locale}
            labels={{
              sources: t('opportunities.sourcesLabel'),
              updated: t('opportunities.updatedLabel'),
              partialFailure: t('opportunities.partialFailure'),
              allSourcesFailed: t('opportunities.allSourcesFailed'),
              sourceUnavailable: t('opportunities.sourceUnavailable'),
              emptyTitle: t('opportunities.emptyTitle'),
              emptyDescription: result
                ? t('opportunities.noResults')
                : t('opportunities.firstBoards'),
              searching: t('opportunities.searching'),
              duplicates: t('opportunityDiscovery.duplicates'),
              sourceErrors: {
                source_auth_failed: t('marketSearch.authFailed'),
                source_not_configured: t('marketSearch.notConfigured'),
                source_rate_limited: t('marketSearch.rateLimited'),
                country_mismatch: t('marketSearch.countryMismatch'),
                unsupported_country: t('marketSearch.unsupportedCountry'),
              },
            }}
            cardLabels={{
              providers: {
                greenhouse: 'Greenhouse',
                lever: 'Lever',
                ashby: 'Ashby',
                adzuna: 'Adzuna',
                jooble: 'Jooble',
              },
              sourceUpdated: t('opportunities.sourceUpdated'),
              sourcePosted: t('opportunities.sourcePosted'),
              olderListing: t('opportunities.olderListing'),
              salary: t('opportunities.salary'),
              openListing: t('opportunities.openListing'),
            }}
            renderJobAction={(job) => (
              <>
                <button
                  type="button"
                  className={buttonClass({ variant: 'outline', size: 'sm' })}
                  onClick={() => {
                    setSelectedJob(job);
                    setDescription(job.description_excerpt);
                    setHandoffError(null);
                  }}
                >
                  {t('jobPreparation.prepare')}
                </button>
                <Link
                  href={'/readiness?role=' + encodeURIComponent(job.title)}
                  aria-label={
                    t('readiness.reviewRole') + ' · ' + job.title + ' · ' + job.board_token
                  }
                  className={buttonClass({ variant: 'outline', size: 'sm' })}
                >
                  {t('readiness.reviewRole')}
                </Link>
              </>
            )}
          />
        </div>
        {selectedJob && (
          <section className="mt-8" aria-label={t('jobPreparation.reviewSection')}>
            <JobPreparation
              job={selectedJob}
              description={description}
              error={handoffError}
              labels={{
                reviewSection: t('jobPreparation.reviewSection'),
                source: t('jobPreparation.source'),
                board: t('jobPreparation.board'),
                location: t('jobPreparation.location'),
                listingLink: t('jobPreparation.listingLink'),
                boardNotVerified: t('jobPreparation.boardNotVerified'),
                description: t('jobPreparation.description'),
                descriptionNote: t('jobPreparation.descriptionNote'),
                continue: t('jobPreparation.continue'),
                close: t('common.close'),
                validation: t('jobPreparation.validation'),
              }}
              onDescriptionChange={(value) => {
                setDescription(value);
                setHandoffError(null);
              }}
              onClose={() => setSelectedJob(null)}
              onContinue={(job, reviewed) => {
                const token = writeOpportunityTailorHandoff(job, reviewed);
                if (!token) {
                  setHandoffError(t('jobPreparation.handoffFailed'));
                  return;
                }
                router.push('/tailor?handoff=' + encodeURIComponent(token));
              }}
            />
            {handoffError && (
              <Link href="/tailor" className="mt-3 inline-block underline">
                {t('jobPreparation.manualTailor')}
              </Link>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
