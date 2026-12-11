import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicEnv } from './env';

export function createBrowserSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return null;
  }
  return createBrowserClient(url, anonKey);
}
