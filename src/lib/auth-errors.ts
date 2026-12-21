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
