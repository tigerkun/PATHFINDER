import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import WeeklyPlanPage from '@/app/(default)/weekly-plan/page';
import ReadinessPage from '@/app/(default)/readiness/page';
import { reviewReadiness } from '@/lib/api/readiness';
import { createWeeklyPlan, readWeeklyPlan, writeWeeklyPlan } from '@/lib/weekly-guidance/plan';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';
import messages from '@/messages/en.json';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/link', () => ({
  default: ({
    href,
    onClick,
    children,
  }: {
    href: string;
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    children: React.ReactNode;
  }) => (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));
vi.mock('@/lib/api/readiness', () => ({ reviewReadiness: vi.fn() }));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    locale: 'en',
    t: (key: string, params?: Record<string, string | number>) =>
      applyParams(getNestedValue(messages, key), params),
  }),
}));
vi.mock('@/components/ui/page-frame', () => ({
  PageFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('weekly guidance journey', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/readiness');
    vi.mocked(reviewReadiness).mockReset();
    push.mockReset();
  });

  it('creates a plan from reviewed gaps and opens a relevant topic', async () => {
    vi.mocked(reviewReadiness).mockResolvedValue({
      role: 'Developer',
      rubric_version: 'v1',
      matched: [],
      missing: ['SQL'],
      matched_count: 0,
      requirement_count: 1,
    });
    const view = render(<ReadinessPage />);
    fireEvent.change(screen.getByLabelText('Target role'), { target: { value: 'Developer' } });
    fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
      target: { value: 'SQL' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
    const create = await screen.findByRole('link', { name: 'Create weekly plan' });
    expect(create).toHaveAttribute('href', '/weekly-plan');
    fireEvent.click(create);
    expect(readWeeklyPlan()?.skills).toEqual(['SQL']);
    view.unmount();
    render(<WeeklyPlanPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Open action: Study SQL' }));
    expect(push).toHaveBeenCalledWith('/roadmaps?track=backend-developer#topic-sql-basics');
    fireEvent.click(screen.getByRole('switch', { name: 'Mark complete: Study SQL' }));
    expect(readWeeklyPlan()?.completed).toEqual(['learn:0']);
  });

  it('restores completion after remount and offers a review when empty', async () => {
    const view = render(<WeeklyPlanPage />);
    expect(await screen.findByText('No weekly plan yet')).toBeVisible();
    view.unmount();
    writeWeeklyPlan({ ...createWeeklyPlan(['SQL'], new Date()), completed: ['learn:0'] });
    render(<WeeklyPlanPage />);
    expect(
      await screen.findByRole('switch', { name: 'Mark incomplete: Study SQL' })
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('asks for a fresh review when the saved week has ended', async () => {
    const previous = { ...createWeeklyPlan(['SQL'], new Date(2020, 0, 6)), completed: ['learn:0'] };
    writeWeeklyPlan(previous);
    render(<WeeklyPlanPage />);
    expect(await screen.findByRole('status')).toHaveTextContent(
      'This plan is from a previous week'
    );
    expect(screen.queryByRole('switch', { name: /Study SQL/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review a role' })).toHaveAttribute(
      'href',
      '/readiness'
    );
    expect(readWeeklyPlan()).toEqual(previous);
  });

  it('keeps the review visible and explains when storage is unavailable', async () => {
    vi.mocked(reviewReadiness).mockResolvedValue({
      role: 'Developer',
      rubric_version: 'v1',
      matched: [],
      missing: ['SQL'],
      matched_count: 0,
      requirement_count: 1,
    });
    const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    try {
      render(<ReadinessPage />);
      fireEvent.change(screen.getByLabelText('Target role'), { target: { value: 'Developer' } });
      fireEvent.change(screen.getByLabelText('Required skills, one per line'), {
        target: { value: 'SQL' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Review readiness' }));
      fireEvent.click(await screen.findByRole('link', { name: 'Create weekly plan' }));
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Could not save this plan in browser storage.'
      );
    } finally {
      save.mockRestore();
    }
  });
});
