/** Supabase email/OAuth links land on `/auth/callback`, then redirect to `next`. */
export function customerAuthCallbackRedirect(nextPath: string): string | undefined {
  const origin =
    typeof window !== "undefined" ? window.location.origin.trim() : "";
  if (!origin) return undefined;
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
}

export const AUTH_NEXT_LOGIN = "/login";
export const AUTH_NEXT_LOGIN_VERIFIED = "/login?verified=1";
export const AUTH_NEXT_LOGIN_RECOVERY = "/login?recovery=1";