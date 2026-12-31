import { createAdminClient } from "@/utils/supabase/admin";

function hourBucket(): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  return d.toISOString();
}

function limitFor(action: "contact" | "subscribe"): number {
  const raw =
    action === "contact"
      ? process.env.CONTACT_RATE_LIMIT_PER_HOUR
      : process.env.SUBSCRIBE_RATE_LIMIT_PER_HOUR;
  const n = Number(raw ?? "50");
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 50;
}

/**
 * Rolling hourly limit per client IP (stored in Supabase via service role).
 */
export async function checkRateLimit(
  action: "contact" | "subscribe",
  clientIp: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const ip = clientIp.trim() || "unknown";
  const bucket = `${action}:${ip}:${hourBucket()}`;
  const max = limitFor(action);
  const admin = createAdminClient();
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

  const { data: row } = await admin
    .from("api_rate_limits")
    .select("hits, expires_at")
    .eq("bucket_key", bucket)
    .maybeSingle();

  const currentHits = row?.hits ?? 0;
  if (currentHits >= max) {
    return {
      ok: false,
      message: "Too many requests. Please try again in a little while.",
    };
  }

  const nextHits = currentHits + 1;
  const { error } = await admin.from("api_rate_limits").upsert(
    {
      bucket_key: bucket,
      hits: nextHits,
      expires_at: expiresAt,
    },
    { onConflict: "bucket_key" }
  );

  if (error) {
    console.error("rate limit upsert failed", error.message);
  }

  return { ok: true };
}

export function clientIpFromHeaders(
  headers: Headers
): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}