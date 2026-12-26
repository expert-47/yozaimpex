import { createBrowserClient } from "@supabase/ssr";

// Fall back to a syntactically valid placeholder when env vars are absent
// (local builds/CI without secrets) so the app can still prerender and
// serve the local fallback catalog instead of crashing. All data calls
// fail gracefully into fallbacks; production always sets the real values.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "placeholder-anon-key";

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
