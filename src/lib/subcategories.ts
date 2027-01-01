import { slugify } from "./text-utils.ts";
import type { CategoryDoc, StoreProduct } from "@/types/store";

/**
 * Admin-managed subcategories (e.g. Jackets → Leather Jackets, Denim Jackets).
 *
 * Subcategories are stored as plain display names on the category row and are
 * matched to products by slug, so renaming only affects the label while the
 * products keep pointing at the same group until the name is changed.
 */

export const MAX_SUBCATEGORIES = 24;
export const MAX_SUBCATEGORY_LENGTH = 60;

/** Trim, collapse whitespace and cap the length of a single subcategory name. */
export function normalizeSubcategoryName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_SUBCATEGORY_LENGTH);
}

/**
 * Clean an admin-supplied list of subcategory names: drop blanks and
 * case-insensitive duplicates, keep the first spelling, cap the list length.
 */
export function normalizeSubcategories(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const raw of value) {
    const name = normalizeSubcategoryName(raw);
    if (!name) continue;
    const key = subcategorySlug(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length >= MAX_SUBCATEGORIES) break;
  }
  return names;
}

/** URL-safe identifier used for shop filter links and product matching. */
export function subcategorySlug(name: string): string {
  return slugify(normalizeSubcategoryName(name));
}

/** Subcategory names defined by the admin for a category. */
export function categorySubcategories(
  category: Pick<CategoryDoc, "subcategories"> | null | undefined
): string[] {
  return normalizeSubcategories(category?.subcategories ?? []);
}

/** The subcategory label assigned to a product, or an empty string. */
export function productSubcategory(product: Pick<StoreProduct, "subcategory">): string {
  return normalizeSubcategoryName(product.subcategory ?? "");
}

/** Does this product sit inside the given subcategory? */
export function productMatchesSubcategory(
  product: Pick<StoreProduct, "subcategory">,
  subcategory: string
): boolean {
  const wanted = subcategorySlug(subcategory);
  if (!wanted) return false;
  return subcategorySlug(productSubcategory(product)) === wanted;
}

/** Products in a category, optionally narrowed to one subcategory. */
export function productsForSubcategory(
  products: readonly StoreProduct[],
  categoryName: string,
  subcategory: string
): StoreProduct[] {
  return products.filter(
    (product) =>
      product.category === categoryName &&
      productMatchesSubcategory(product, subcategory)
  );
}

/** Count products assigned to each admin subcategory of a category. */
export function subcategoryCounts(
  categories: readonly CategoryDoc[],
  products: readonly StoreProduct[]
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const category of categories) {
    for (const name of categorySubcategories(category)) {
      counts.set(
        `${category.slug}::${subcategorySlug(name)}`,
        productsForSubcategory(products, category.name, name).length
      );
    }
  }
  return counts;
}

/** Shop URL that lists one subcategory, e.g. /shop?cat=Cricket&sub=bats */
export function subcategoryShopHref(
  categoryName: string,
  subcategory: string
): string {
  const params = new URLSearchParams();
  if (categoryName.trim()) params.set("cat", categoryName.trim());
  const sub = subcategorySlug(subcategory);
  if (sub) params.set("sub", sub);
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

/** Subcategories available when a customer picks a category in the shop. */
export function getShopSubcategoryOptions(
  categoryName: string,
  categories: readonly CategoryDoc[],
  products: readonly StoreProduct[] = []
): string[] {
  const names = new Set<string>();
  for (const category of categories) {
    if (categoryName !== "All" && category.name !== categoryName) continue;
    if (!category.active) continue;
    for (const name of categorySubcategories(category)) names.add(name);
  }
  // Products may still reference a subcategory the admin renamed; surface it
  // so customers never lose the items from the shop filters.
  for (const product of products) {
    if (categoryName !== "All" && product.category !== categoryName) continue;
    const name = productSubcategory(product);
    if (name) names.add(name);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}
