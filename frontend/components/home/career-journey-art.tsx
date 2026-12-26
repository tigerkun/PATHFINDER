'use client';

import { Buildings, ChartBar, Compass, MapTrifold, MagnifyingGlass } from '@phosphor-icons/react';
import { useTranslations } from '@/lib/i18n';
import { PathfinderMascot } from '@/components/mascot/pathfinder-mascot';

/** Original, decorative illustration. All information and actions also appear in the page content. */
export function CareerJourneyArt() {
  const { t } = useTranslations();
  const stages = [
    { icon: Compass, className: 'journey-start' },
    { icon: MagnifyingGlass, className: 'journey-search' },
    { icon: MapTrifold, className: 'journey-learn' },
    { icon: Buildings, className: 'journey-company' },
    { icon: ChartBar, className: 'journey-ready' },
  ];
  return (
    <figure className="journey-art" aria-hidden="true">
      <div className="journey-scene">
        <svg className="journey-route" viewBox="0 0 400 300" preserveAspectRatio="none" fill="none">
          <path d="M55 240 L130 170 L205 205 L270 100 L345 55" />
        </svg>
        {stages.map(({ icon: Icon, className }) => (
          <span key={className} className={`journey-node ${className}`}>
            <span className="journey-node-face">
              <Icon weight="bold" />
            </span>
          </span>
        ))}
      </div>
      <PathfinderMascot className="journey-mascot" />
      <figcaption className="journey-caption">
        <span className="journey-caption-mark" /> {t('dashboard.careerWorkspace')}
      </figcaption>
    </figure>
  );
}
