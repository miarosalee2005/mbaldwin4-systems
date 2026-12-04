import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  if (!url || !key) {
    return null;
  }
  return { url, key };
}

/**
 * Returns a browser-safe Supabase client using only the public URL and publishable/anon key.
 * Never uses a service_role/secret key in browser code.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  const env = getSupabaseEnv();
  if (!env) return null;

  cachedClient = createClient(env.url, env.key);
  return cachedClient;
}
