import { Suspense } from 'react';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { isConfigured } = getSupabasePublicEnv();
  const params = await searchParams;
  const unauthorizedError = params.error === 'unauthorized';

  return (
    <AdminLoginForm
      isConfigured={isConfigured}
      unauthorizedError={unauthorizedError}
    />
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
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
