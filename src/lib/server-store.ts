import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { GUIDE_POSTS } from "@/data/guides";
import {
  DEFAULT_SITE_CONTENT,
  fallbackCategories,
  fallbackProducts,
} from "@/lib/store-service";
import { mapBlog, mapCategory, mapProduct, mapReview } from "@/lib/mappers";
import type {
  BlogPostDoc,
  CategoryDoc,
  ReviewDoc,
  SiteContentDoc,
  StoreProduct,
} from "@/types/store";

/**
 * Server-side catalog fetching for SEO: product/category/blog pages are
 * server-rendered (or statically generated) with real HTML so crawlers and
 * shoppers see content immediately — no "Loading products…" shells.
 *
 * Uses the publishable anon key with no cookies, so results are cacheable
 * with `use cache`. When Supabase env vars are absent (local builds, CI)
 * every fetcher falls back to the local catalog data, exactly like the
 * client-side store service does.
 */
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    return createSupabaseClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

function sortProducts(list: StoreProduct[]): StoreProduct[] {
  return list.sort((a, b) => {
    const na = Number(a.id);
    const nb = Number(b.id);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return (b.createdAt || "").localeCompare(a.createdAt || "");
  });
}

export async function fetchProductsServer(): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("hours");
  const supabase = publicClient();
  if (!supabase) return fallbackProducts();
  try {
    const { data, error } = await supabase.from("products").select("*");
    if (error || !data || data.length === 0) return fallbackProducts();
    return sortProducts(data.map(mapProduct));
  } catch {
    return fallbackProducts();
  }
}

export async function fetchProductBySlugServer(
  category: string,
  slug: string,
): Promise<StoreProduct | null> {
  "use cache";
  cacheLife("hours");
  const all = await fetchProductsServer();
  return (
    all.find(
      (p) =>
        p.slug === slug &&
        p.category.toLowerCase() === category.toLowerCase(),
    ) ??
    all.find((p) => p.slug === slug) ??
    null
  );
}

export async function fetchProductByIdServer(
  id: string,
): Promise<StoreProduct | null> {
  "use cache";
  cacheLife("hours");
  const all = await fetchProductsServer();
  return all.find((p) => p.id === id) ?? null;
}

export async function fetchCategoriesServer(): Promise<CategoryDoc[]> {
  "use cache";
  cacheLife("hours");
  const supabase = publicClient();
  if (!supabase) return fallbackCategories();
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallbackCategories();
    return data.map(mapCategory);
  } catch {
    return fallbackCategories();
  }
}

export async function fetchSiteContentServer(): Promise<SiteContentDoc> {
  "use cache";
  cacheLife("hours");
  const supabase = publicClient();
  if (!supabase) return DEFAULT_SITE_CONTENT;
  try {
    const { data, error } = await supabase
      .from("site_content")
      .select("data, updated_at")
      .eq("id", "global")
      .maybeSingle();
    if (error || !data?.data) return DEFAULT_SITE_CONTENT;
    const saved = data.data as Partial<SiteContentDoc>;
    return {
      ...DEFAULT_SITE_CONTENT,
      ...saved,
      seo: {
        ...DEFAULT_SITE_CONTENT.seo,
        ...(saved.seo || {}),
      },
      updatedAt: data.updated_at ? String(data.updated_at) : undefined,
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function fetchBlogsServer(onlyPublished = true): Promise<BlogPostDoc[]> {
  "use cache";
  cacheLife("days");
  const supabase = publicClient();
  if (supabase) {
    try {
      let q = supabase
        .from("blogs")
        .select("*")
        .order("created_at", { ascending: false });
      if (onlyPublished) q = q.eq("published", true);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        return data.map(mapBlog);
      }
    } catch {
      // Fall through to guide content below.
    }
  }
  // No database content yet: serve the built-in editorial guides so the
  // journal is never an empty "Loading stories..." shell.
  return GUIDE_POSTS.filter((p) => (onlyPublished ? p.published : true));
}

export async function fetchBlogBySlugServer(slug: string): Promise<BlogPostDoc | null> {
  "use cache";
  cacheLife("days");
  const supabase = publicClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) return mapBlog(data);
    } catch {
      // Fall through to guide content below.
    }
  }
  return GUIDE_POSTS.find((p) => p.slug === slug) ?? null;
}

export async function fetchProductReviewsServer(productId: string): Promise<ReviewDoc[]> {
  "use cache";
  cacheLife("minutes");
  const supabase = publicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map(mapReview);
  } catch {
    return [];
  }
}
