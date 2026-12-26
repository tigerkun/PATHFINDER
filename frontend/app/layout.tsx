import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/space-grotesk';
import '@fontsource/lato/100.css';
import '@fontsource/lato/100-italic.css';
import '@fontsource/lato/300.css';
import '@fontsource/lato/300-italic.css';
import '@fontsource/lato/400.css';
import '@fontsource/lato/400-italic.css';
import '@fontsource/lato/700.css';
import '@fontsource/lato/700-italic.css';
import '@fontsource-variable/raleway';
import '@fontsource-variable/noto-sans-sc';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/noto-sans-jp';
import { THEME_COLOR } from '@/lib/theme-color';
import './(default)/css/globals.css';

export const metadata: Metadata = {
  title: 'Pathfinder',
  description:
    'Explore opportunities, research employers, plan learning and manage your career applications.',
  applicationName: 'Pathfinder',
  keywords: ['career', 'jobs', 'resume', 'learning', 'applications'],
};

export const viewport: Viewport = { themeColor: THEME_COLOR };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className="h-full" suppressHydrationWarning>
      <body className="antialiased bg-canvas text-ink-soft min-h-full">{children}</body>
    </html>
  );
}
