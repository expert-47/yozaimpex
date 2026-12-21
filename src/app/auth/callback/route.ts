import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

function redirectOnStorefront(path: string, params?: URLSearchParams) {
  const query = params?.toString();
  const location = query ? `${path}?${query}` : path;
  return new NextResponse(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store" } });
}

function errorParams(error: string, errorCode?: string | null, errorDescription?: string | null): URLSearchParams {
  const params = new URLSearchParams({ error });
  if (errorCode) params.set("error_code", errorCode.slice(0, 64));
  if (errorDescription) params.set("error_description", errorDescription.slice(0, 300));
  return params;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requireAdmin = url.searchParams.get("require_admin") === "1";
  const errorPage = requireAdmin ? "/adminlogin" : "/login";

  if (!code) {
    // Supabase Auth redirects failed email-link verifications here with
    // error=access_denied (OAuth mapping of HTTP 403) plus error_code and
    // error_description — for PKCE flows those live in the query string.
    // Forward all of them so the login page can show an accurate message
    // (e.g. "email link expired") instead of a generic Google error.
    const supabaseError = url.searchParams.get("error");
    const errorCode = url.searchParams.get("error_code");
    const errorDescription = url.searchParams.get("error_description");
    if (supabaseError || errorCode) {
      return redirectOnStorefront(
        errorPage,
        errorParams(supabaseError || "access_denied", errorCode, errorDescription)
      );
    }
    return redirectOnStorefront(errorPage, errorParams("missing_code"));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return redirectOnStorefront(errorPage, errorParams("oauth_failed"));
  }

  const user = data.user;
  const email = (user.email || "").trim().toLowerCase();
  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    email.split("@")[0] ||
    "Player";
  const photoUrl = (user.user_metadata?.avatar_url as string | undefined) || null;
  const provider =
    user.app_metadata?.provider === "google" ? "google" : "password";

  // Ensure profile exists via service role client (even if trigger wasn't run yet)
  let role: string = "user";
  let disabled = false;
  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("profiles")
      .select("role, disabled")
      .eq("id", user.id)
      .maybeSingle();

    if (!existing) {
      await admin.from("profiles").insert({
        id: user.id,
        email,
        display_name: displayName,
        role: "user",
        auth_provider: provider,
        photo_url: photoUrl,
        disabled: false,
      });
    } else {
      role = existing.role || "user";
      disabled = Boolean(existing.disabled);
    }
  } catch {
    // If profiles table isn't created yet, let user proceed cleanly
  }

  if (disabled) {
    await supabase.auth.signOut();
    return redirectOnStorefront("/login", errorParams("account_suspended"));
  }

  if (requireAdmin && role !== "admin") {
    await supabase.auth.signOut();
    return redirectOnStorefront("/adminlogin", errorParams("not_admin"));
  }

  const nextParam = url.searchParams.get("next");
  const safeNext =
    nextParam &&
    nextParam.startsWith("/") &&
    !nextParam.startsWith("//")
      ? nextParam
      : requireAdmin
        ? "/admin"
        : "/profile";

  return redirectOnStorefront(safeNext);
}
