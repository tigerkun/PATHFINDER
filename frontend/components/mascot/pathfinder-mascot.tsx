import { cn } from '@/lib/utils';

/** Original Pathfinder compass companion. Decorative artwork never carries instructions. */
export function PathfinderMascot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('pathfinder-mascot shrink-0', className)}
    >
      <ellipse cx="88" cy="163" rx="49" ry="7" fill="var(--sw-ink)" opacity=".22" />
      <g stroke="var(--sw-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M64 137l-7 17 17 3 8-19M98 138l7 19 18-3-7-18" fill="var(--mascot-light)" />
        <path d="M53 154l22 1 1 6-25-1zM104 155l22-2 3 7-25 2z" fill="var(--sw-primary)" />
        <path d="M57 101l-14 16-12-4-4 8 18 8 19-17" fill="var(--mascot-light)" />
        <path d="M29 113l-6 1-3 8 8 4 5-5z" fill="var(--sw-paper)" />
        <g className="mascot-wave">
          <path d="M117 102l15 8 12-17 8 5-13 24-24-9" fill="var(--mascot-light)" />
          <path d="M143 96l-1-9 4-3 3 6 4-11 4 2-2 10 5-5 3 3-9 12z" fill="var(--sw-paper)" />
        </g>
        <path d="M55 100q33-13 66 0l-5 34q-28 17-56 0z" fill="var(--sw-primary)" />
        <path d="M64 105q24-8 48 0l-3 23q-21 10-42 0z" fill="var(--sw-primary-hover)" />
        <circle cx="88" cy="116" r="10" fill="var(--sw-paper)" />
        <path d="M88 109l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--sw-primary)" strokeWidth="1.5" />
        <path d="M42 59l-7 7 1 20 9 5M132 59l8 7-1 20-9 5" fill="var(--mascot-light)" />
        <path d="M82 32l3-12h7l4 13" fill="var(--mascot-light)" />
        <path d="M78 21l10-9 11 9-11 4z" fill="var(--sw-primary)" />
        <path
          d="M42 58q3-24 45-27 43 2 48 27l-4 30q-7 19-44 20-38-2-44-20z"
          fill="var(--mascot-light)"
        />
        <path d="M43 57q4-23 44-26 38 1 47 24l-6 10H48z" fill="var(--sw-paper)" />
        <path d="M49 65q38-15 78 0l-3 21q-8 14-37 15-29-1-36-15z" fill="var(--sw-primary-hover)" />
        <path d="M65 75q4-5 8 0M102 75q4-5 8 0" stroke="var(--sw-info-tint)" strokeWidth="4" />
        <path d="M81 86q7 5 14 0" stroke="var(--sw-info-tint)" strokeWidth="3" />
        <path d="M57 48q12-8 25-9" stroke="var(--mascot-light)" />
      </g>
    </svg>
  );
}
