import type { StoreProduct } from "@/types/store";
import { subcategorySlug } from "./subcategories.ts";

export const SHOP_PAGE_SIZE = 12;

export function readShopFilters(params: Pick<URLSearchParams, "get" | "getAll">) {
  const price = (key: string) => {
    const value = params.get(key);
    return value && /^\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
  };
  const rawPage = Number(params.get("page"));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1
      ? Math.min(Math.floor(rawPage), 9999)
      : 1;
  return {
    query: (params.get("q") ?? "").trim().slice(0, 120),
    category: params.get("cat") || "All",
    subcategory: subcategorySlug(params.get("sub") ?? ""),
    sizes: [...new Set(params.getAll("size"))].filter(Boolean),
    colors: [...new Set(params.getAll("color"))].filter(Boolean),
    min: price("min"),
    max: price("max"),
    inStock: params.get("stock") === "1",
    onSale: params.get("sale") === "1",
    sort: params.get("sort") || "featured",
    page,
  };
}

export function paginateShopResults<T>(
  items: readonly T[],
  page: number,
  pageSize = SHOP_PAGE_SIZE
) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const safePage = total === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    page: safePage,
    totalPages,
    total,
    pageSize,
    rangeStart: total === 0 ? 0 : start + 1,
    rangeEnd: total === 0 ? 0 : start + slice.length,
  };
}

export function filterShopProducts(products: readonly StoreProduct[], filters: ReturnType<typeof readShopFilters>) {
  const { query, category, subcategory, sizes, colors, min, max, inStock, onSale, sort } = filters;
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = products.filter((product) => {
    const searchable = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase();
    return (category === "All" || product.category === category)
      && (!subcategory || subcategorySlug(product.subcategory ?? "") === subcategory)
      && terms.every((term) => searchable.includes(term))
      && (!sizes.length || product.sizes.some((size) => sizes.includes(size)))
      && (!colors.length || product.colors.some(({ name }) => colors.includes(name)))
      && (min === null || product.price >= min)
      && (max === null || product.price <= max)
      && (!inStock || product.stock > 0)
      && (!onSale || (product.oldPrice ?? 0) > product.price);
  });
  return results.sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "newest") return (Date.parse(b.createdAt ?? "") || 0) - (Date.parse(a.createdAt ?? "") || 0);
    return Number(b.featured) - Number(a.featured);
  });
}
