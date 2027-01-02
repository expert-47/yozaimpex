"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FeaturedDropCard } from "@/components/FeaturedDropCard";
import { ShopPagination } from "@/components/ShopPagination";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";
import { getValidProductColors, getValidProductSizes } from "@/lib/product-options";
import {
  filterShopProducts,
  paginateShopResults,
  readShopFilters,
} from "@/lib/shop-filters";
import {
  getShopSubcategoryOptions,
  subcategorySlug,
} from "@/lib/subcategories";
import type { CategoryDoc, StoreProduct } from "@/types/store";

export type ShopSearchParamsRecord = Record<string, string | string[] | undefined>;

const sortOptions = [
  ["featured", "Featured"],
  ["newest", "Newest"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"],
  ["name", "Name: A–Z"],
] as const;

export function ShopPageContent({
  initialProducts,
  initialCategories,
  searchParamsRecord,
}: {
  initialProducts?: StoreProduct[];
  initialCategories?: CategoryDoc[];
  searchParamsRecord?: ShopSearchParamsRecord;
} = {}) {
  const { products: contextProducts, categories: contextCategories } = useStore();
  // Server-rendered initial data (SEO): the grid is in the HTML before any
  // JavaScript runs. Falls back to the client store only if reused without
  // server props.
  const products = initialProducts ?? contextProducts;
  const categories = initialCategories ?? contextCategories;
  const router = useRouter();
  const pathname = "/shop";
  const searchParams = useMemo(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParamsRecord ?? {})) {
      if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
      else if (value !== undefined) params.set(key, value);
    }
    return params;
  }, [searchParamsRecord]);
  const [showFilters, setShowFilters] = useState(false);
  const [priceError, setPriceError] = useState("");
  const [searchDraft, setSearchDraft] = useState(() =>
    readShopFilters(searchParams).query
  );

  const filters = useMemo(() => readShopFilters(searchParams), [searchParams]);
  const allResults = useMemo(
    () => filterShopProducts(products, filters),
    [products, filters]
  );
  const pagination = useMemo(
    () => paginateShopResults(allResults, filters.page),
    [allResults, filters.page]
  );
  const results = pagination.items;

  useEffect(() => {
    setSearchDraft(filters.query);
  }, [filters.query]);

  const categoryNames = useMemo(
    () => [
      ...new Set(
        categories.filter(({ active }) => active).map(({ name }) => name)
      ),
    ],
    [categories]
  );

  const facetProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          (filters.category === "All" || product.category === filters.category) &&
          (!filters.subcategory ||
            subcategorySlug(product.subcategory ?? "") === filters.subcategory),
      ),
    [products, filters.category, filters.subcategory]
  );

  // Admin-managed subcategories ("types") for the selected sport, plus any
  // subcategory a product still carries so nothing silently disappears.
  const subcategoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const name of getShopSubcategoryOptions(
      filters.category,
      categories,
      products,
    )) {
      map.set(subcategorySlug(name), name);
    }
    if (filters.subcategory && !map.has(filters.subcategory)) {
      map.set(
        filters.subcategory,
        filters.subcategory.replace(/-/g, " "),
      );
    }
    return [...map.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [categories, products, filters.category, filters.subcategory]);

  const sizeOptions = useMemo(() => {
    const fromProducts = facetProducts.flatMap((p) =>
      getValidProductSizes(p.sizes)
    );
    return [...new Set([...fromProducts, ...filters.sizes])].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [facetProducts, filters.sizes]);

  const colorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of facetProducts) {
      for (const c of getValidProductColors(p.colors)) {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      }
    }
    for (const name of filters.colors) {
      if (!map.has(name)) map.set(name, "#9ca3b1");
    }
    return [...map.entries()]
      .map(([name, hex]) => ({ name, hex }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [facetProducts, filters.colors]);

  function update(
    change: (params: URLSearchParams) => void,
    { resetPage = true }: { resetPage?: boolean } = {}
  ) {
    const params = new URLSearchParams(searchParams.toString());
    change(params);
    if (resetPage) params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setPriceError("");
  }

  function setPage(nextPage: number) {
    update(
      (params) => {
        if (nextPage <= 1) params.delete("page");
        else params.set("page", String(nextPage));
      },
      { resetPage: false }
    );
    document.getElementById("shop-results")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  useEffect(() => {
    if (allResults.length === 0 || filters.page <= pagination.totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    if (pagination.totalPages <= 1) params.delete("page");
    else params.set("page", String(pagination.totalPages));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [
    allResults.length,
    filters.page,
    pagination.totalPages,
    pathname,
    router,
    searchParams,
  ]);

  function set(key: string, value: string) {
    update((params) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
  }

  function toggle(key: string, value: string) {
    update((params) => {
      const options = params.getAll(key);
      const next = options.includes(value)
        ? options.filter((item) => item !== value)
        : [...options, value];
      params.delete(key);
      next.forEach((item) => params.append(key, item));
    });
  }

  function clear() {
    update((params) => {
      [
        "cat",
        "sub",
        "q",
        "size",
        "color",
        "min",
        "max",
        "stock",
        "sale",
        "sort",
        "page",
      ].forEach((key) => params.delete(key));
    });
  }

  const selected = [
    ...(filters.query
      ? [{ label: `Search: ${filters.query}`, remove: () => set("q", "") }]
      : []),
    ...(filters.category !== "All"
      ? [{ label: filters.category, remove: () => set("cat", "") }]
      : []),
    ...(filters.subcategory
      ? [
          {
            label: `Subcategory: ${
              subcategoryOptions.find(
                ({ value }) => value === filters.subcategory,
              )?.label ?? filters.subcategory.replace(/-/g, " ")
            }`,
            remove: () => set("sub", ""),
          },
        ]
      : []),
    ...filters.sizes.map((label) => ({
      label: `Size: ${label}`,
      remove: () => toggle("size", label),
    })),
    ...filters.colors.map((label) => ({
      label: `Color: ${label}`,
      remove: () => toggle("color", label),
    })),
    ...(filters.min !== null
      ? [{ label: `From ${formatPrice(filters.min)}`, remove: () => set("min", "") }]
      : []),
    ...(filters.max !== null
      ? [{ label: `Up to ${formatPrice(filters.max)}`, remove: () => set("max", "") }]
      : []),
    ...(filters.inStock
      ? [{ label: "In stock", remove: () => set("stock", "") }]
      : []),
    ...(filters.onSale
      ? [{ label: "On sale", remove: () => set("sale", "") }]
      : []),
  ];

  const sortValue = sortOptions.some(([value]) => value === filters.sort)
    ? filters.sort
    : "featured";

  function onSearchChange(value: string) {
    const next = value.slice(0, 120);
    setSearchDraft(next);
    const trimmed = next.trim();
    update((params) => {
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
    });
  }

  return (
    <div className="shop-workspace">
      <div className="shop-layout">
        <button
          type="button"
          className="shop-mobile-filters"
          aria-expanded={showFilters}
          aria-controls="shop-filters"
          onClick={() => setShowFilters((open) => !open)}
        >
          {showFilters ? "Hide filters" : "Filter & sort"}
          {selected.length ? ` (${selected.length})` : ""}{" "}
          <span aria-hidden="true">{showFilters ? "−" : "+"}</span>
        </button>

        <aside
          className={`shop-filters${showFilters ? " is-open" : ""}`}
          id="shop-filters"
          aria-labelledby="shop-filter-heading"
        >
          <div className="shop-filter-heading">
            <h2 id="shop-filter-heading">Filters</h2>
            {selected.length > 0 && (
              <button type="button" onClick={clear}>
                Clear all
              </button>
            )}
          </div>

          <fieldset className="shop-filter-block">
            <legend>Sort by</legend>
            <select
              aria-label="Sort products"
              className="shop-sort-select"
              value={sortValue}
              onChange={(event) =>
                set(
                  "sort",
                  event.target.value === "featured" ? "" : event.target.value
                )
              }
            >
              {sortOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </fieldset>

          <fieldset className="shop-filter-block">
            <legend>Sport</legend>
            <select
              aria-label="Sport"
              value={filters.category}
              onChange={(event) =>
                update((params) => {
                  const value = event.target.value;
                  if (value && value !== "All") params.set("cat", value);
                  else params.delete("cat");
                  // Subcategories belong to one sport; drop the stale type.
                  params.delete("sub");
                })
              }
            >
              <option value="All">All sports</option>
              {!categoryNames.includes(filters.category) &&
                filters.category !== "All" && (
                  <option value={filters.category}>{filters.category}</option>
                )}
              {categoryNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </fieldset>

          {subcategoryOptions.length > 0 ? (
            <fieldset className="shop-filter-block">
              <legend>Subcategory</legend>
              <select
                aria-label="Subcategory"
                value={filters.subcategory}
                onChange={(event) => set("sub", event.target.value)}
              >
                <option value="">All subcategories</option>
                {subcategoryOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </fieldset>
          ) : null}

          <form
            className="shop-price"
            key={`${filters.min}-${filters.max}`}
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const min = String(values.get("min") ?? "");
              const max = String(values.get("max") ?? "");
              if (min && max && Number(min) > Number(max)) {
                setPriceError("Maximum price must be at least the minimum.");
                return;
              }
              update((params) => {
                for (const [key, value] of [
                  ["min", min],
                  ["max", max],
                ] as const) {
                  if (value) params.set(key, String(Number(value)));
                  else params.delete(key);
                }
              });
            }}
          >
            <fieldset className="shop-filter-block">
              <legend>Price (£)</legend>
              <div className="shop-price-fields">
                <label>
                  Min
                  <input
                    name="min"
                    type="number"
                    min="0"
                    max="99999999"
                    step="0.01"
                    placeholder="0"
                    defaultValue={filters.min ?? ""}
                  />
                </label>
                <label>
                  Max
                  <input
                    name="max"
                    type="number"
                    min="0"
                    max="99999999"
                    step="0.01"
                    placeholder="Any"
                    defaultValue={filters.max ?? ""}
                  />
                </label>
              </div>
              {priceError ? (
                <p className="field-err" role="alert">
                  {priceError}
                </p>
              ) : null}
              <button type="submit">Apply price</button>
            </fieldset>
          </form>

          <fieldset className="shop-filter-block shop-options">
            <legend>Availability &amp; offers</legend>
            <label className="shop-check-row">
              <input
                type="checkbox"
                checked={filters.inStock}
                onChange={(event) =>
                  set("stock", event.target.checked ? "1" : "")
                }
              />
              In stock only
            </label>
            <label className="shop-check-row">
              <input
                type="checkbox"
                checked={filters.onSale}
                onChange={(event) => set("sale", event.target.checked ? "1" : "")}
              />
              On sale
            </label>
          </fieldset>

          {sizeOptions.length > 0 ? (
            <fieldset className="shop-filter-block">
              <legend>Size</legend>
              <div className="shop-size-chips" role="group" aria-label="Size">
                {sizeOptions.map((size) => {
                  const on = filters.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      className={`shop-chip ${on ? "on" : ""}`}
                      aria-pressed={on}
                      onClick={() => toggle("size", size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          {colorOptions.length > 0 ? (
            <fieldset className="shop-filter-block">
              <legend>Colour</legend>
              <div className="shop-color-chips" role="group" aria-label="Colour">
                {colorOptions.map(({ name, hex }) => {
                  const on = filters.colors.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      className={`shop-color-chip ${on ? "on" : ""}`}
                      aria-pressed={on}
                      aria-label={name}
                      title={name}
                      onClick={() => toggle("color", name)}
                    >
                      <span style={{ background: hex }} aria-hidden="true" />
                      <span className="shop-color-name">{name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <button
            type="button"
            className="shop-filter-done"
            onClick={() => setShowFilters(false)}
          >
            Show {pagination.total}{" "}
            {pagination.total === 1 ? "product" : "products"}
          </button>
        </aside>

        <section
          className="shop-results"
          id="shop-results"
          aria-label="Shop results"
        >
          <label className="shop-search" htmlFor="shop-q">
            <span className="shop-search-label">Search</span>
            <input
              id="shop-q"
              name="q"
              type="search"
              value={searchDraft}
              maxLength={120}
              placeholder="Search products…"
              autoComplete="off"
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>

          <div className="shop-results-head">
            <p role="status">
              {pagination.total === 0
                ? "No products"
                : pagination.totalPages > 1
                  ? `Showing ${pagination.rangeStart}–${pagination.rangeEnd} of ${pagination.total}`
                  : `${pagination.total} ${pagination.total === 1 ? "product" : "products"}`}
            </p>
          </div>

          {selected.length > 0 ? (
            <ul className="shop-filter-chips" aria-label="Active filters">
              {selected.map(({ label, remove }) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={remove}
                    aria-label={`Remove ${label}`}
                  >
                    {label} <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {results.length > 0 ? (
            <>
              <ul className="shop-product-grid">
                {results.map((product) => (
                  <li key={product.id}>
                    <FeaturedDropCard
                      product={product}
                      showReviews={false}
                      className="shop-card"
                    />
                  </li>
                ))}
              </ul>
              <ShopPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="shop-empty">
              <h2>No products found</h2>
              <p>
                {selected.length
                  ? "Try a different search or remove a filter to see more gear."
                  : "Check back for new gear."}
              </p>
              {selected.length > 0 ? (
                <button type="button" onClick={clear}>
                  Clear filters
                </button>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}