import { slugify } from "@/lib/text-utils";

/**
 * Central site configuration for SEO, structured data and shared links.
 *
 * The production domain is yozaimpex.com (Vercel project "yozaimpex").
 * Override with NEXT_PUBLIC_SITE_URL if the primary domain ever changes.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://yozaimpex.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Yozaimpex";
export const SITE_LOCALE = "en_GB";
export const STORE_CURRENCY = "GBP" as const;

/** Shown wherever prices appear so the VAT position is explicit for UK shoppers. */
export const VAT_NOTE = "Prices in GBP, including VAT where applicable.";

export const DEFAULT_SITE_TITLE =
  "Cricket, Football, Running & Training Gear UK";
export const DEFAULT_SITE_DESCRIPTION =
  "Shop Yozaimpex cricket bats and kit, football gear, running essentials and gym training gear in the UK. Prices in GBP, free UK delivery over £75.";

export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "";

/**
 * WhatsApp number in international format digits only (e.g. 447911123456).
 * Left empty until a real business number is provided via
 * NEXT_PUBLIC_WHATSAPP_NUMBER — the storefront hides the WhatsApp link
 * rather than publishing a placeholder number.
 */
export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ""
).replace(/\D/g, "");

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

/** Normalise any category name/slug ("Cricket", "cricket") to its URL segment. */
export function categorySlug(nameOrSlug: string): string {
  return slugify(nameOrSlug) || "shop";
}

export function categoryPath(nameOrSlug: string): string {
  return `/${categorySlug(nameOrSlug)}`;
}

type ProductPathInput = {
  category: string;
  id: string | number;
  slug?: string;
  name?: string;
};

/**
 * Canonical product URL: /{category}/{product-slug}
 * e.g. /cricket/pace-cricket-bat — replaces the legacy /product/{id} URLs.
 */
export function productPath(
  product: ProductPathInput & { name?: string },
): string {
  const slug = product.slug || slugify(product.name || String(product.id));
  return `${categoryPath(product.category)}/${slug}`;
}

export function absoluteProductUrl(product: ProductPathInput & { name?: string }): string {
  return absoluteUrl(productPath(product));
}

/**
 * True only for a plausible, real phone number. Placeholder values such as
 * "+00 000 000 0000" (the old default) are rejected so they are never
 * rendered on the site or in structured data.
 */
export function hasRealPhone(value?: string | null): boolean {
  if (!value) return false;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^0+$/.test(digits)) return false;
  if (/(\d)\1{6,}/.test(digits)) return false;
  return true;
}

export function hasRealAddress(value?: string | null): boolean {
  if (!value || !value.trim()) return false;
  return !/sample\s*street|your\s+city|placeholder/i.test(value);
}

export function hasRealEmail(value?: string | null): boolean {
  return Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()));
}

/** Social profile URLs that are safe to publish in footer/schema. */
export const SOCIAL_PROFILES = {
  instagram: "https://instagram.com/yozaimpex",
  facebook: "https://facebook.com/yozaimpex",
  x: "https://x.com/yozaimpex",
  youtube: "https://youtube.com/@yozaimpex",
  tiktok: "https://tiktok.com/@yozaimpex",
} as const;
