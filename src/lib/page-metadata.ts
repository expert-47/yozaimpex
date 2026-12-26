import type { Metadata } from "next";
import { fetchSiteContentServer } from "@/lib/server-store";
import { absoluteUrl, SITE_NAME } from "@/lib/site-config";

/**
 * Remove a trailing brand suffix from admin-entered titles such as
 * "Shop — Yozaimpex" so the root title template ("%s | Yozaimpex")
 * doesn't produce "Shop — Yozaimpex | Yozaimpex".
 */
export function stripBrandSuffix(title: string): string {
  return title
    .replace(/[\s|—–-]+yoza\s*impex\s*$/i, "")
    .replace(/[\s|—–-]+$/, "")
    .trim();
}

export function fullTitle(title: string): string {
  const clean = stripBrandSuffix(title);
  if (!clean) return SITE_NAME;
  return clean.toLowerCase().includes("yozaimpex") ? clean : `${clean} | ${SITE_NAME}`;
}

interface BuildMetadataInput {
  title: string;
  description: string;
  /** Canonical path, e.g. "/cricket/junior-cricket-bats". */
  path: string;
  type?: "website" | "article" | "profile";
  images?: string[];
  noindex?: boolean;
}

/**
 * Build a complete Metadata object (canonical, Open Graph, Twitter card,
 * robots) for a page. Every public page gets unique metadata through here
 * or through generateMetadata — never the single root default.
 */
export function buildMetadata(input: BuildMetadataInput): Metadata {
  const title = fullTitle(input.title);
  const images = input.images?.filter(Boolean);
  return {
    title: stripBrandSuffix(input.title),
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.noindex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description: input.description,
      url: absoluteUrl(input.path),
      siteName: SITE_NAME,
      locale: "en_GB",
      type: input.type ?? "website",
      ...(images && images.length > 0 ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description,
      ...(images && images.length > 0 ? { images } : {}),
    },
  };
}

/**
 * Server-side generateMetadata backed by the admin-managed SEO config
 * (Admin → SEO & content, stored in site_content). Falls back to the
 * supplied defaults when no saved config exists. This replaces the old
 * client-side PageSeoSync, which set titles/descriptions only after
 * JavaScript ran — invisible to crawlers fetching the initial HTML.
 */
export async function generateSeoMetadata(
  pageKey: string,
  path: string,
  fallback: { title: string; description: string },
  extra: Partial<Omit<BuildMetadataInput, "title" | "description" | "path">> = {},
): Promise<Metadata> {
  const content = await fetchSiteContentServer();
  const seo = content.seo[pageKey];
  return buildMetadata({
    title: seo?.title?.trim() ? seo.title : fallback.title,
    description: seo?.description?.trim()
      ? seo.description
      : fallback.description,
    path,
    images: seo?.ogImage?.trim() ? [seo.ogImage] : extra.images,
    ...extra,
  });
}
