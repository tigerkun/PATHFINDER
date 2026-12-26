import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReadinessPage from '@/app/(default)/readiness/page';
import { getApplicationDetail, type ApplicationDetail } from '@/lib/api/tracker';
import messages from '@/messages/en.json';
import { applyParams, getNestedValue } from '@/lib/i18n/utils';

vi.mock('@/lib/api/tracker', () => ({ getApplicationDetail: vi.fn() }));
vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({ t: (key: string) => applyParams(getNestedValue(messages, key)) }),
}));
vi.mock('@/components/ui/page-frame', () => ({
  PageFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

beforeEach(() => {
  vi.mocked(getApplicationDetail).mockReset();
  window.history.replaceState({}, '', '/readiness?application=a1');
});

describe('application readiness reference', () => {
  it('loads the role and reference without treating the description as verified evidence', async () => {
    vi.mocked(getApplicationDetail).mockResolvedValue({
      role: 'Backend developer',
      job_content: 'Build APIs with Python',
    } as ApplicationDetail);
    render(<ReadinessPage />);
    expect(await screen.findByText('Build APIs with Python')).toBeInTheDocument();
    expect(screen.getByLabelText('Target role')).toHaveValue('Backend developer');
    expect(screen.getByLabelText('Required skills, one per line')).toHaveValue('');
    expect(screen.getByLabelText('Skill 1')).toHaveValue('');
  });

  it('allows manual review when the application cannot be loaded', async () => {
    vi.mocked(getApplicationDetail).mockRejectedValue(new Error('unavailable'));
    render(<ReadinessPage />);
    expect(await screen.findByRole('status')).toHaveTextContent(
      'You can enter the role and skills manually'
    );
    expect(screen.getByLabelText('Target role')).toBeEnabled();
  });
});
