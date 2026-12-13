'use client';

import { Eye, EyeOff } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>(
    'idle',
  );
  const [message, setMessage] = useState('');

  const handleReset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setStatus('error');
      setMessage('Supabase is not configured.');
      return;
    }

    setStatus('saving');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setStatus('error');
        setMessage(error.message);
        return;
      }

      setStatus('done');
      setMessage('Password updated. Redirecting to login...');
      window.setTimeout(() => {
        router.replace('/admin/login');
        router.refresh();
      }, 1500);
    } catch (err) {
      setStatus('error');
      setMessage(
        err instanceof Error ? err.message : 'Could not update password.',
      );
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <div className="editorial-surface p-7 sm:p-9">
        <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
          Account Recovery
        </span>
        <h1 className="font-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
          Set New Password
        </h1>

        <form onSubmit={handleReset} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="new-password"
              className="font-mono-label mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="editorial-grid-border w-full border bg-[var(--bg-main)] py-2.5 pl-3.5 pr-11 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-secondary)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {message && (
            <p
              className={`text-xs ${
                status === 'error' ? 'text-rose-400' : 'text-[var(--accent)]'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'saving'}
            className="font-mono-label w-full border border-[var(--accent)] bg-[var(--accent)] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--btn-on-accent)]"
          >
            {status === 'saving' ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
