'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert } from '@/components/ui/alert';
import { getSupabaseBrowserClient, isSupabaseAuthConfigured } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseAuthConfigured();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Auth is not configured for this environment yet.');
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (oauthError) {
      setError(oauthError.message);
      setBusy(false);
    }
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Auth is not configured for this environment yet.');
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);

    if (mode === 'signup') {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      setBusy(false);
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      setStatus('Check your email to confirm your Pathfinder account.');
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-4 py-12">
      <div className="space-y-2">
        <Link href="/" className="font-mono text-xs uppercase tracking-wider text-steel underline">
          Back to Pathfinder
        </Link>
        <h1 className="font-serif text-3xl font-bold text-ink">
          {mode === 'signin' ? 'Sign in to Pathfinder' : 'Create your account'}
        </h1>
        <p className="text-sm text-ink-soft">
          Continue with Google or email to keep your resumes, plans, and tracked applications
          synced.
        </p>
      </div>

      {!configured && (
        <Alert tone="warning" title="Auth setup pending">
          Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable Google and email
          sign-in.
        </Alert>
      )}

      {error && (
        <Alert tone="error" title="Sign-in failed">
          {error}
        </Alert>
      )}

      {status && (
        <Alert tone="success" title="Email sent">
          {status}
        </Alert>
      )}

      <Card className="space-y-6 border border-ink bg-paper p-6">
        <Button
          type="button"
          className="w-full"
          variant="outline"
          disabled={busy || !configured}
          onClick={handleGoogleSignIn}
        >
          Continue with Google
        </Button>

        <div className="border-t border-panel pt-4">
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auth-email">Email</Label>
              <Input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={busy || !configured}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={busy || !configured}
              />
            </div>

            <Button type="submit" className="w-full" disabled={busy || !configured}>
              {busy ? 'Working…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-ink-soft">
          {mode === 'signin' ? 'Need an account?' : 'Already have an account?'}{' '}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={() => {
              setMode((current) => (current === 'signin' ? 'signup' : 'signin'));
              setError(null);
              setStatus(null);
            }}
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </Card>
    </div>
  );
}
