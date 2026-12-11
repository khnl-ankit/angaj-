import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

async function AdminGate() {
  const { adminRecord, isConfigured } = await getAuthenticatedAdmin();

  if (!isConfigured || !adminRecord) {
    redirect('/admin/login');
  }

  return <AdminDashboard adminEmail={adminRecord.email} adminName={adminRecord.display_name} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          Verifying administrator session...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
