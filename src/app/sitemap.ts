import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { activeSubcategories } from "@/lib/seo-taxonomy";
import {
  fetchBlogsServer,
  fetchCategoriesServer,
  fetchProductsServer,
} from "@/lib/server-store";
import { absoluteProductUrl, absoluteUrl, categorySlug } from "@/lib/site-config";
import { productImages } from "@/lib/structured-data";
import { slugify } from "@/lib/text-utils";

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");

  const [categories, products, posts] = await Promise.all([
    fetchCategoriesServer(),
    fetchProductsServer(),
    fetchBlogsServer(true),
  ]);

  const staticUrls: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/collections"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/shipping-returns"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const activeCategorySlugs = new Set(
    categories.filter((c) => c.active).map((c) => slugify(c.slug)),
  );
  // Fall back to product categories if the categories table is empty.
  if (activeCategorySlugs.size === 0) {
    products.forEach((p) => activeCategorySlugs.add(categorySlug(p.category)));
  }

  const categoryUrls: MetadataRoute.Sitemap = [...activeCategorySlugs].map(
    (slug) => ({
      url: absoluteUrl(`/${slug}`),
      changeFrequency: "weekly" as const,
      priority: slug === "cricket" ? 0.9 : 0.8,
    }),
  );

  const subcategoryUrls: MetadataRoute.Sitemap = activeSubcategories(products)
    .filter((sub) => activeCategorySlugs.has(sub.categorySlug))
    .map((sub) => ({
      url: absoluteUrl(`/${sub.categorySlug}/${sub.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteProductUrl(product),
    lastModified: parseDate(product.updatedAt || product.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
    images: productImages(product),
  }));

  const blogUrls: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: parseDate(post.updatedAt || post.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    ...(post.coverImageUrl ? { images: [absoluteUrl(post.coverImageUrl)] } : {}),
  }));

  return [...staticUrls, ...categoryUrls, ...subcategoryUrls, ...productUrls, ...blogUrls];
}
