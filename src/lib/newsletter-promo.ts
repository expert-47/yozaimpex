import { createAdminClient } from "@/utils/supabase/admin";

export interface WelcomePromotion {
  discountCode?: string;
  promotionTitle?: string;
}

/** Active promotion flagged for newsletter welcome email. */
export async function fetchNewsletterWelcomePromotion(): Promise<WelcomePromotion> {
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data } = await admin
    .from("promotions")
    .select("title, discount_code, is_newsletter_welcome, is_active, ends_at")
    .eq("is_newsletter_welcome", true)
    .eq("is_active", true)
    .gt("ends_at", now)
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!data) return {};
  const code = data.discount_code ? String(data.discount_code).trim() : "";
  return {
    discountCode: code || undefined,
    promotionTitle: String(data.title || ""),
  };
}