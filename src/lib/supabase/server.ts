import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabasePublicEnv } from './env';

export function createPublicSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return null;
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function createServerSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called inside a Server Component where mutating cookies is a no-op;
          // proxy.ts refreshes sessions on requests.
        }
      },
    },
  });
}

export async function getAuthenticatedAdmin() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { supabase: null, user: null, adminRecord: null, isConfigured: false };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { supabase, user: null, adminRecord: null, isConfigured: true };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from('admin_users')
    .select('id, user_id, email, display_name, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    return { supabase, user, adminRecord: null, isConfigured: true };
  }

  return { supabase, user, adminRecord, isConfigured: true };
}
