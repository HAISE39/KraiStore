import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

interface SupabaseConfig {
  url: string;
  key: string;
}

export const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "kraistore";

function readConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return readConfig() !== null;
}

let cached: SupabaseClient | null = null;

/**
 * Client Supabase khusus server. Memakai service role key supaya route API
 * dapat membaca dan menulis data tanpa membuka akses langsung ke browser.
 */
export function getSupabase(): SupabaseClient {
  if (cached) return cached;
  const config = readConfig();
  if (!config) {
    throw new Error(
      "Database belum dikonfigurasi. Atur NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment server.",
    );
  }
  cached = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
