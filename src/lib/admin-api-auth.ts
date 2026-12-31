import { createClient } from "@/utils/supabase/server";

export async function requireAdminApi() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user) {
    return { ok: false as const, status: 401, error: "Not signed in." };
  }
  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("role, email, disabled")
    .eq("id", user.id)
    .maybeSingle();
  if (profileErr || !profile || profile.disabled || profile.role !== "admin") {
    return { ok: false as const, status: 403, error: "Admin access required." };
  }
  return {
    ok: true as const,
    user,
    adminEmail: String(profile.email || user.email || ""),
    supabase,
  };
}