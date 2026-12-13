'use client';

import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

interface AdminLoginFormProps {
  isConfigured: boolean;
  unauthorizedError: boolean;
  sessionTimedOut?: boolean;
}

export function AdminLoginForm({
  isConfigured,
  unauthorizedError,
  sessionTimedOut = false,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [dismissedQueryError, setDismissedQueryError] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');

  const displayedError =
    errorMsg ||
    (unauthorizedError && !dismissedQueryError
      ? 'This account is not listed in admin_users and cannot access the CMS.'
      : '');

  const displayedInfo =
    infoMsg ||
    (sessionTimedOut && !dismissedQueryError
      ? 'You were automatically logged out after 5 minutes of inactivity.'
      : '');

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setDismissedQueryError(true);

    if (
      window.location.search.includes('error=unauthorized') ||
      window.location.search.includes('reason=timeout')
    ) {
      window.history.replaceState(null, '', '/dada/login');
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg(
        'Supabase environment variables are not configured in .env.local yet.',
      );
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (!data.user) {
        setErrorMsg('Sign-in did not return an active user session. Please try again.');
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from('admin_users')
        .select('id')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminErr) {
        await supabase.auth.signOut().catch(() => {});
        setErrorMsg(
          `Signed in, but administrator verification failed: ${adminErr.message}`,
        );
        return;
      }

      if (!adminRow) {
        await supabase.auth.signOut().catch(() => {});
        setErrorMsg(
          'This account is not listed in admin_users and cannot access the CMS.',
        );
        return;
      }

      router.replace('/dada');
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unexpected network error while signing in. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setDismissedQueryError(true);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase environment variables are not configured.');
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/dada/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo },
      );

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setInfoMsg(
        'If an administrator account exists for that email, a password reset link has been sent.',
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send reset link. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <div className="editorial-surface p-7 sm:p-9">
        <div className="editorial-grid-border mb-6 flex items-center justify-between border-b pb-5">
          <div>
            <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Private Portal
            </span>
            <h1 className="font-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {mode === 'login' ? 'Administrator Sign In' : 'Reset Password'}
            </h1>
          </div>
          <div className="editorial-grid-border flex h-10 w-10 items-center justify-center border bg-[var(--bg-secondary)]">
            <Lock className="h-4 w-4 text-[var(--accent)]" />
          </div>
        </div>

        {!isConfigured && (
          <div
            role="alert"
            className="editorial-grid-border mb-5 border bg-[var(--bg-secondary)] p-4 text-xs leading-relaxed text-[var(--text-primary)]"
          >
            <p className="font-mono-label mb-1 font-semibold uppercase text-[var(--accent)]">
              Supabase Setup Required
            </p>
            <p className="text-[var(--text-secondary)]">
              Copy <code className="text-[var(--text-primary)]">.env.example</code>{' '}
              to <code className="text-[var(--text-primary)]">.env.local</code>,
              run <code className="text-[var(--text-primary)]">supabase/migrations/001_initial_schema.sql</code>,
              and bootstrap your admin user with{' '}
              <code className="text-[var(--text-primary)]">node scripts/create-admin.mjs</code>.
            </p>
          </div>
        )}

        {displayedError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{displayedError}</span>
          </div>
        )}

        {displayedInfo && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 border border-[var(--accent)] bg-[var(--bg-secondary)] p-3.5 text-xs text-[var(--text-primary)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>{displayedInfo}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono-label mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="font-mono-label mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="editorial-grid-border w-full border bg-[var(--bg-main)] py-2.5 pl-3.5 pr-11 text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="font-mono-label w-full border border-[var(--accent)] bg-[var(--accent)] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--btn-on-accent)] transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setErrorMsg('');
                  setInfoMsg('');
                  setDismissedQueryError(true);
                }}
                className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--accent)] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="font-mono-label mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]"
              >
                Admin Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="font-mono-label w-full border border-[var(--accent)] bg-[var(--accent)] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--btn-on-accent)] transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? 'Sending Link...' : 'Send Reset Link'}
            </button>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
