import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requireAdmin = url.searchParams.get("require_admin") === "1";
  const errorPage = requireAdmin ? "/adminlogin" : "/login";

  if (!code) {
    const target = new URL(errorPage, url.origin);
    target.searchParams.set("error", url.searchParams.get("error") === "access_denied" ? "access_denied" : "missing_code");
    return NextResponse.redirect(target);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(new URL(`${errorPage}?error=oauth_failed`, url.origin));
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
    return NextResponse.redirect(
      new URL("/login?error=account_suspended", url.origin)
    );
  }

  if (requireAdmin && role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      new URL("/adminlogin?error=not_admin", url.origin)
    );
  }

  return NextResponse.redirect(new URL(requireAdmin ? "/admin" : "/login", url.origin));
}
