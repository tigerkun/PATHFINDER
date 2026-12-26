'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, MagnifyingGlass } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { researchCompany, type CompanyResearchResponse } from '@/lib/api/company-research';
import { useTranslations } from '@/lib/i18n';
import { CompanyEvidence, type CompanyEvidenceLabels } from '@/components/company-evidence';
import { CompanyEvidenceOverview } from '@/components/company-evidence/company-evidence-overview';
import type { CompanyEvidenceGroup } from '@/components/company-evidence/types';
import { findReviewedCompany, reviewedBoardHref } from '@/lib/data/public-board-registry';
import { buttonClass } from '@/components/ui/button';

export default function CompaniesPage() {
  const { t, locale } = useTranslations();
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [result, setResult] = useState<CompanyResearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<CompanyEvidenceGroup | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const reviewedBoard = result ? findReviewedCompany(result.company) : undefined;

  const labels: CompanyEvidenceLabels = {
    explanation: t('companyEvidence.explanation'),
    sourcePublished: (date) => t('companyEvidence.sourcePublished', { date }),
    sourceDateUnknown: t('companyEvidence.sourceDateUnknown'),
    filter: {
      all: t('companyEvidence.filterAll'),
      openings: t('companyEvidence.openings'),
      pay: t('companyEvidence.pay'),
      workplace: t('companyEvidence.workplace'),
      other: t('companyEvidence.other'),
    },
    groups: {
      openings: {
        heading: t('companyEvidence.openings'),
        empty: t('companyEvidence.empty'),
        openSource: t('companyResearch.openSource'),
      },
      pay: {
        heading: t('companyEvidence.pay'),
        empty: t('companyEvidence.empty'),
        openSource: t('companyResearch.openSource'),
      },
      workplace: {
        heading: t('companyEvidence.workplace'),
        empty: t('companyEvidence.empty'),
        openSource: t('companyResearch.openSource'),
      },
      other: {
        heading: t('companyEvidence.other'),
        empty: t('companyEvidence.empty'),
        openSource: t('companyResearch.openSource'),
      },
    },
  };

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (company.trim().length < 2) {
      setError(t('companyResearch.validation'));
      return;
    }
    setIsSearching(true);
    setError(null);
    setResult(null);
    setActiveGroup(null);
    try {
      setResult(
        await researchCompany({
          company: company.trim(),
          role_or_topic: role.trim() || undefined,
          location: location.trim() || undefined,
        })
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('companyResearch.failed'));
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
            className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-ink underline-offset-4 hover:text-primary hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t('nav.backToDashboard')}
          </Link>
          <Link href="/opportunities" className="font-mono text-xs underline underline-offset-4">
            {t('companyResearch.browseJobs')}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
            {t('companyResearch.eyebrow')}
          </p>
          <h1 className="mt-3 font-mono text-4xl font-bold tracking-tight sm:text-5xl">
            {t('companyResearch.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            {t('companyResearch.description')}
          </p>
        </div>
        <Card className="mt-8 border border-ink bg-paper">
          <form className="grid gap-6" onSubmit={handleSearch}>
            <div className="grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold">
                {t('companyResearch.company')}
                <Input
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  maxLength={120}
                  placeholder={t('companyResearch.companyPlaceholder')}
                  disabled={isSearching}
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                {t('companyResearch.role')}
                <Input
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  maxLength={120}
                  placeholder={t('companyResearch.rolePlaceholder')}
                  disabled={isSearching}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                {t('companyResearch.location')}
                <Input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={100}
                  placeholder={t('companyResearch.locationPlaceholder')}
                  disabled={isSearching}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" disabled={isSearching}>
                <MagnifyingGlass aria-hidden="true" className="mr-2 size-4" />
                {isSearching ? t('companyResearch.searching') : t('companyResearch.search')}
              </Button>
              <p className="max-w-xl text-xs leading-relaxed text-ink-soft">
                {t('companyResearch.note')}
              </p>
            </div>
          </form>
        </Card>
        {error && (
          <Card role="alert" className="mt-6 border border-destructive bg-paper p-4 text-sm">
            {error}
          </Card>
        )}
        {result && (
          <section className="mt-8" aria-labelledby="research-results-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="research-results-heading" className="font-mono text-2xl font-bold">
                  {t('companyResearch.sources', { company: result.company })}
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  {t('companyResearch.checked', {
                    date: new Date(result.checked_at).toLocaleString(locale),
                    count: result.results.length,
                  })}
                </p>
              </div>
            </div>
            {reviewedBoard && (
              <div className="mt-4 space-y-2">
                <Link
                  href={reviewedBoardHref(reviewedBoard)}
                  className={buttonClass({ variant: 'outline' })}
                >
                  {t('companyEvidence.browseReviewedBoard')}
                </Link>
                <p className="text-xs text-ink-soft">{t('companyEvidence.boardCoverage')}</p>
              </div>
            )}
            <div className="mt-6">
              <CompanyEvidenceOverview
                locale={locale}
                groups={result.groups}
                labels={labels}
                limitations={result.limitations}
                strings={{
                  regionLabel: t('companyEvidence.overviewLabel'),
                  totalSources: (count) => t('companyEvidence.totalSources', { count }),
                  sourcesWithDates: (count) => t('companyEvidence.datedSources', { count }),
                  groupCount: (count, label) => t('companyEvidence.groupCount', { count, label }),
                  missingEvidenceHeading: t('companyEvidence.missingHeading'),
                  missingEvidenceBody: (groups) =>
                    t('companyEvidence.missingBody', { groups: groups.join(', ') }),
                  limitationsHeading: t('companyResearch.caution'),
                }}
              />
            </div>
            <CompanyEvidence
              locale={locale}
              groups={result.groups}
              labels={labels}
              activeGroup={activeGroup ?? null}
              onGroupFilter={setActiveGroup}
            />
          </section>
        )}
      </main>
    </div>
  );
}
