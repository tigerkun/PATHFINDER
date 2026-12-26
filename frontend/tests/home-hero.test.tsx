import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Hero from '@/components/home/hero';

vi.mock('@/lib/i18n', () => ({ useTranslations: () => ({ t: (key: string) => key }) }));

const css = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../app/(default)/css/globals.css'),
  'utf8'
);

describe('Hero entrance', () => {
  it('staggers the heading and the CTA row, and nothing finer', () => {
    render(<Hero />);
    const launch = screen.getAllByRole('link', { name: 'home.launchApp' })[0];
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('hero-enter');
    expect(launch.parentElement).toHaveClass('hero-enter', 'hero-enter-delay-2');
    expect(launch.className).not.toContain('hero-enter');
  });

  it('links to the career workspace features', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: 'opportunities.title' })).toHaveAttribute(
      'href',
      '/opportunities'
    );
    expect(screen.getByRole('link', { name: 'home.researchCompanies' })).toHaveAttribute(
      'href',
      '/companies'
    );
    expect(screen.getByRole('link', { name: 'roadmaps.title' })).toHaveAttribute(
      'href',
      '/roadmaps'
    );
    expect(screen.getByRole('link', { name: 'readiness.title' })).toHaveAttribute(
      'href',
      '/readiness'
    );
  });

  it('keeps Launch App as the primary action', () => {
    render(<Hero />);
    const launch = screen.getAllByRole('link', { name: 'home.launchApp' })[0];
    const opportunities = screen.getByRole('link', { name: 'opportunities.title' });
    expect(launch).toHaveAttribute('href', '/dashboard');
    expect(launch).toHaveClass('bg-primary');
    expect(opportunities).not.toHaveClass('bg-primary');
  });

  it('sits on plain Canvas, ready for the background effect behind its frame', () => {
    const { container } = render(<Hero />);
    expect(container.firstChild).toHaveClass('relative', 'isolate', 'bg-canvas');
    expect(container.firstChild).not.toHaveClass('bg-blueprint');
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('renders the decorative career journey beside the primary content', () => {
    const { container } = render(<Hero />);
    const art = container.querySelector('.journey-art');
    expect(art).toHaveAttribute('aria-hidden', 'true');
    expect(art?.querySelectorAll('.journey-node')).toHaveLength(5);
    expect(art?.querySelector('a, button')).toBeNull();
  });

  it('defines the one-shot expo keyframes in CSS and switches them off for reduced motion', () => {
    expect(css).toMatch(
      /\.hero-enter\s*\{\s*animation:\s*hero-enter 300ms cubic-bezier\(0\.16, 1, 0\.3, 1\) both;/
    );
    expect(css).toMatch(/\.hero-enter-delay-2\s*\{\s*animation-delay:\s*120ms;/);
    expect(css).not.toContain('hero-enter-delay-1');
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{\s*\.hero-enter\s*\{\s*animation:\s*none;/
    );
  });

  it('no longer pulls in tw-animate-css', () => {
    expect(css).not.toContain('tw-animate-css');
  });
});
