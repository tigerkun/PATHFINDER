import { ResumePreviewProvider } from '@/components/common/resume_previewer_context';
import { StatusCacheProvider } from '@/lib/context/status-cache';
import { LanguageProvider } from '@/lib/context/language-context';
import { LocalizedErrorBoundary } from '@/components/common/error-boundary';
import { MotionProvider } from '@/components/common/motion-provider';
import { EffectsProvider } from '@/lib/context/effects-context';
import { BlockDissolveProvider } from '@/components/effects/block-dissolve-provider';
import { AuthButton } from '@/components/auth/auth-button';

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <StatusCacheProvider>
      <LanguageProvider>
        <ResumePreviewProvider>
          <LocalizedErrorBoundary>
            <MotionProvider>
              <EffectsProvider>
                <BlockDissolveProvider>
                  <div className="min-h-screen flex flex-col">
                    <div className="flex items-center justify-end border-b border-panel bg-paper px-4 py-2">
                      <AuthButton />
                    </div>
                    <main id="content" className="flex-1 flex flex-col">
                      {children}
                    </main>
                  </div>
                </BlockDissolveProvider>
              </EffectsProvider>
            </MotionProvider>
          </LocalizedErrorBoundary>
        </ResumePreviewProvider>
      </LanguageProvider>
    </StatusCacheProvider>
  );
}
