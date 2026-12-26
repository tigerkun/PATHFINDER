import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import RoadmapsPage from '@/app/(default)/roadmaps/page';

vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({ t: (key: string) => key }),
}));
vi.mock('@/components/ui/page-frame', () => ({
  PageFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

afterEach(() => window.history.replaceState({}, '', '/roadmaps'));

describe('roadmap topic links', () => {
  it('opens and focuses the requested topic, then returns to the catalog', async () => {
    window.history.replaceState({}, '', '/roadmaps?track=backend-developer#topic-sql-basics');
    render(<RoadmapsPage />);
    expect(await screen.findByRole('heading', { name: 'Databases and SQL' })).toBeVisible();
    await waitFor(() => expect(document.activeElement).toHaveAttribute('id', 'topic-sql-basics'));
    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(screen.getByText('roadmaps.chooseTrack')).toBeVisible();
    expect(window.location.search).toBe('');
  });

  it('shows the catalog for an unknown track', () => {
    window.history.replaceState({}, '', '/roadmaps?track=unknown#topic-sql-basics');
    render(<RoadmapsPage />);
    expect(screen.getByText('roadmaps.chooseTrack')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Databases and SQL' })).not.toBeInTheDocument();
  });
});
