import { Suspense } from 'react';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  const { isConfigured } = getSupabasePublicEnv();
  const params = await searchParams;
  const unauthorizedError = params.error === 'unauthorized';
  const sessionTimedOut = params.reason === 'timeout';

  return (
    <AdminLoginForm
      isConfigured={isConfigured}
      unauthorizedError={unauthorizedError}
      sessionTimedOut={sessionTimedOut}
    />
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs uppercase tracking-widest text-[var(--text-secondary)]">
          Loading...
        </div>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
