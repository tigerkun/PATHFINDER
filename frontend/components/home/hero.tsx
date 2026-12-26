'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowRight,
  FileText,
  ListChecks,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { buttonClass } from '@/components/ui/button';
import { useBlockDissolveNavigate } from '@/lib/effects/use-block-dissolve-navigate';
import { useTranslations } from '@/lib/i18n';
import { CareerJourneyArt } from '@/components/home/career-journey-art';
import { BackgroundEffect } from '@/components/effects/background-effect';

const steps = [
  { key: 'create', href: '/resume-wizard', icon: FileText },
  { key: 'tailor', href: '/tailor', icon: SlidersHorizontal },
  { key: 'track', href: '/tracker', icon: ListChecks },
] as const;

export default function Hero() {
  const { t } = useTranslations();
  const dashboardLink = useBlockDissolveNavigate();
  return (
    <div className="relative isolate min-h-screen bg-canvas">
      <BackgroundEffect />
      <header className="border-b border-ink bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-12">
          <Link href="/" className="flex items-center gap-2 font-mono text-lg font-bold text-ink">
            <Image src="/logo.svg" alt="" width={28} height={28} />
            Pathfinder
          </Link>
          <a
            href="#workflow"
            className="font-mono text-sm text-primary underline-offset-4 hover:underline"
          >
            {t('home.howItWorks')}
          </a>
        </div>
      </header>
      <section className="hero-section border-b border-ink">
        <div className="hero-surface mx-auto grid max-w-[100rem] items-center gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-0">
          <div className="relative min-w-0 px-6 pt-8 sm:px-12 lg:px-16 lg:py-16">
            <p className="mb-6 font-mono text-xs font-bold uppercase tracking-widest text-primary">
              {t('home.audience')}
            </p>
            <h1 className="hero-enter font-mono text-3xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {t('home.headline')}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              {t('home.description')}
            </p>
            <div className="hero-enter hero-enter-delay-2 mt-6 flex flex-wrap items-center gap-6">
              <Link
                href="/dashboard"
                className={buttonClass({ size: 'lg' })}
                onClick={dashboardLink.onClick}
                onMouseEnter={dashboardLink.prepare}
                onFocus={dashboardLink.prepare}
              >
                {t('home.launchApp')} <ArrowRight aria-hidden="true" />
              </Link>
              <a
                href="#workflow"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4"
              >
                {t('home.seeSteps')} <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <CareerJourneyArt />
        </div>
      </section>
      <section id="workflow" className="scroll-mt-4 bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-12 md:py-16">
          <h2 className="font-mono text-3xl font-bold text-ink">{t('home.howItWorks')}</h2>
          <div className="mt-6 divide-y divide-ink border-y border-ink">
            {steps.map(({ key, href, icon: Icon }, index) => (
              <Link
                key={key}
                href={href}
                className="group flex items-start gap-4 py-6 text-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary md:gap-6"
              >
                <span className="pt-1 font-mono text-sm text-primary">0{index + 1}</span>
                <Icon className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block font-mono text-xl font-bold">
                    {t('home.' + key + 'Title')}
                  </span>
                  <span className="mt-1 block max-w-2xl text-ink-soft">
                    {t('home.' + key + 'Description')}
                  </span>
                </span>
                <ArrowRight
                  className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <nav
              className="mb-8 flex flex-wrap gap-x-6 gap-y-3"
              aria-label={t('dashboard.careerWorkspace')}
            >
              {[
                { href: '/opportunities', key: 'opportunities.title' },
                { href: '/companies', key: 'home.researchCompanies' },
                { href: '/roadmaps', key: 'roadmaps.title' },
                { href: '/readiness', key: 'readiness.title' },
              ].map(({ href, key }) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {t(key)} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              ))}
            </nav>
            <Link href="/dashboard" className={buttonClass()}>
              {t('home.launchApp')} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
