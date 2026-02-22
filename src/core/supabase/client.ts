/**
 * Supabase client config — minimal wrapper.
 * Uses public anon/publishable key ONLY.
 * NEVER use service_role key in mobile app code.
 */

export type SupabaseConfig = {
  url: string;
  anonKey: string;
};

/**
 * Get Supabase config from environment.
 * Returns null if not configured (safe fallback).
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;

  return { url, anonKey };
}
