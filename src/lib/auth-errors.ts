export function formatAuthError(err: unknown): string {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message?: unknown }).message)
        : "";
  const lower = rawMessage.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address via the link sent to your inbox before signing in.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try signing in or use Google.";
  }
  if (lower.includes("unsupported provider") || lower.includes("provider is not enabled")) {
    return "Google sign-in is not enabled yet in Supabase Dashboard -> Authentication -> Providers -> Google.";
  }
  if (lower.includes("signup is disabled")) {
    return "Email signups are disabled in Supabase Authentication settings.";
  }
  if (lower.includes("password should be at least")) {
    return "Password must be at least 6 characters.";
  }
  if (
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("email rate limit")
  ) {
    return "Too many emails sent. Wait a few minutes, then try again.";
  }
  if (lower.includes("email address invalid")) {
    return "Enter a valid email address.";
  }

  return rawMessage || "Authentication failed.";
}

/**
 * Human-friendly message for errors Supabase Auth redirects back to us.
 *
 * When an email confirmation/recovery link fails, `/auth/v1/verify` redirects
 * to our callback with `error=access_denied` (the OAuth mapping of HTTP 403)
 * plus `error_code` / `error_description` — for PKCE flows in the query
 * string, for implicit flows in the URL fragment. A bare `access_denied`
 * without any code/description is what a cancelled Google OAuth consent
 * produces, so we must not treat every `access_denied` as a Google problem.
 */
export function describeAuthRedirectError(
  error?: string | null,
  errorCode?: string | null,
  errorDescription?: string | null
): string {
  const err = (error || "").trim().toLowerCase();
  const code = (errorCode || "").trim().toLowerCase();
  const desc = (errorDescription || "").trim().toLowerCase();

  // Email link already confirmed (double click, second email, scanner).
  if (
    code === "user_already_confirmed" ||
    desc.includes("already confirmed") ||
    desc.includes("user already confirmed")
  ) {
    return "Your email is already confirmed — sign in below to continue.";
  }

  // Expired / consumed / invalid one-time email link (otp_expired, 403, …).
  if (
    code === "otp_expired" ||
    code === "403" ||
    desc.includes("invalid or has expired") ||
    desc.includes("has expired") ||
    desc.includes("already been used") ||
    desc.includes("token is invalid")
  ) {
    return "This email link is invalid or has expired. If you already confirmed your email, just sign in below — otherwise sign up again to get a fresh link.";
  }

  // Problems with the code exchange after a successful sign-in.
  if (err === "missing_code") {
    return "This sign-in link is invalid or has expired. Please try again.";
  }
  if (err === "oauth_failed") {
    return "We couldn't finish signing you in. Please try again.";
  }

  // Cancelled/denied Google OAuth consent (bare access_denied, or an
  // OAuth-flavoured description).
  if (
    err === "access_denied" &&
    (!code && !desc
      ? true
      : desc.includes("oauth") ||
        desc.includes("permission") ||
        desc.includes("cancelled") ||
        desc.includes("canceled") ||
        desc.includes("denied"))
  ) {
    return "Google sign-in was cancelled. You can try again when you’re ready.";
  }

  if (err === "account_suspended") {
    return "This account has been suspended. Please contact support.";
  }

  if (err === "access_denied" || err === "unauthorized_client") {
    // access_denied with an unknown code/description we couldn't classify —
    // show a neutral message instead of blaming Google.
    return desc
      ? `Sign-in failed: ${errorDescription}`
      : "We couldn’t complete sign-in. Please try again.";
  }

  // Anything else (unknown error codes, missing_code variants, …).
  return "We couldn’t complete sign-in. Please try again.";
}
