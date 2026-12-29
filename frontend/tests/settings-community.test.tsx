import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SettingsAbout, SettingsSupportStrip } from '@/components/settings/community';
import { APP_VERSION } from '@/lib/config/version';

vi.mock('@/lib/i18n', () => {
  const t = (key: string) => key;
  return { useTranslations: () => ({ t }) };
});

describe('settings community strip', () => {
  it('renders nothing so upstream sponsor/discord links are removed', () => {
    const { container } = render(<SettingsSupportStrip />);
    expect(container.firstChild).toBeNull();
  });
});

describe('settings About section', () => {
  it('shows Pathfinder branding and version without upstream Resume Matcher links', () => {
    render(<SettingsAbout />);

    expect(screen.getByRole('heading', { level: 2, name: 'community.aboutTitle' })).toBeVisible();
    expect(screen.getByText('Pathfinder')).toBeInTheDocument();
    expect(screen.getByText(`v${APP_VERSION}`)).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});
