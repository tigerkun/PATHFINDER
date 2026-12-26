import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CareerWorkspaceNavigation } from '@/components/dashboard/career-workspace-navigation';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';
import messages from '@/messages/en.json';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));
vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    onClick,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    className?: string;
  }) => (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        push(href);
      }}
    >
      {children}
    </a>
  ),
}));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    locale: 'en',
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages as unknown as Record<string, unknown>, key), params),
  }),
}));

const MODULES = [
  { href: '/opportunities', titleKey: 'opportunities.title' },
  { href: '/companies', titleKey: 'companyResearch.title' },
  { href: '/readiness', titleKey: 'readiness.title' },
  { href: '/roadmaps', titleKey: 'roadmaps.title' },
  { href: '/weekly-plan', titleKey: 'weeklyPlan.title' },
  { href: '/tracker', titleKey: 'tracker.title' },
];

function label(key: string): string {
  return applyParams(
    getNestedValue(messages as unknown as Record<string, unknown>, key),
    undefined
  );
}

beforeEach(() => {
  push.mockReset();
});

describe('CareerWorkspaceNavigation', () => {
  it('renders six semantic links with translated labels and correct hrefs', () => {
    render(<CareerWorkspaceNavigation />);
    expect(
      screen.getByRole('navigation', { name: label('dashboard.careerWorkspace') })
    ).toBeVisible();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(6);
    MODULES.forEach((module) => {
      // A link's accessible name concatenates its title and (when present) its subtitle.
      const link = screen.getByRole('link', {
        name: (content) => content.startsWith(label(module.titleKey)),
      });
      expect(link).toHaveAttribute('href', module.href);
    });
  });

  it('applies a visible keyboard focus ring to every link', () => {
    render(<CareerWorkspaceNavigation />);
    const links = screen.getAllByRole('link');
    links.forEach((link) => {
      expect(link.className).toContain('focus-visible:ring-2');
    });
  });

  it('navigates to the module page when a link is clicked', () => {
    render(<CareerWorkspaceNavigation />);
    const link = screen.getByRole('link', {
      name: (content) => content.startsWith(label('tracker.title')),
    });
    fireEvent.click(link);
    expect(push).toHaveBeenCalledWith('/tracker');
  });
});
