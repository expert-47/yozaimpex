"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { PageSeoSync } from "@/components/PageSeoSync";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { filterShopProducts, readShopFilters } from "@/lib/shop-filters";

const sortOptions = [
  ["featured", "Featured"], ["newest", "Newest"], ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"], ["name", "Name: A–Z"],
];

function ShopContent() {
  const { products, categories } = useStore();
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [priceError, setPriceError] = useState("");
  const filters = useMemo(() => readShopFilters(searchParams), [searchParams]);
  const results = useMemo(() => filterShopProducts(products, filters), [products, filters]);
  const categoryNames = [...new Set(categories.filter(({ active }) => active).map(({ name }) => name))];
  const facetProducts = filters.category === "All" ? products : products.filter(({ category }) => category === filters.category);
  const sizeOptions = [...new Set([...facetProducts.flatMap(({ sizes }) => sizes), ...filters.sizes])];
  const colorOptions = [...new Set([...facetProducts.flatMap(({ colors }) => colors.map(({ name }) => name)), ...filters.colors])];

  function update(change: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(window.location.search);
    change(params);
    const query = params.toString();
    window.history.pushState(null, "", query ? `/shop?${query}` : "/shop");
    setPriceError("");
  }
  function set(key: string, value: string) {
    update((params) => { if (value) params.set(key, value); else params.delete(key); });
  }
  function toggle(key: string, value: string) {
    update((params) => {
      const options = params.getAll(key);
      const next = options.includes(value) ? options.filter((item) => item !== value) : [...options, value];
      params.delete(key);
      next.forEach((item) => params.append(key, item));
    });
  }
  function clear() {
    update((params) => ["cat", "q", "size", "color", "min", "max", "stock", "sale"].forEach((key) => params.delete(key)));
  }
  const selected = [
    ...(filters.query ? [{ label: `Search: ${filters.query}`, remove: () => set("q", "") }] : []),
    ...(filters.category !== "All" ? [{ label: filters.category, remove: () => set("cat", "") }] : []),
    ...filters.sizes.map((label) => ({ label: `Size: ${label}`, remove: () => toggle("size", label) })),
    ...filters.colors.map((label) => ({ label: `Color: ${label}`, remove: () => toggle("color", label) })),
    ...(filters.min !== null ? [{ label: `From $${filters.min}`, remove: () => set("min", "") }] : []),
    ...(filters.max !== null ? [{ label: `Up to $${filters.max}`, remove: () => set("max", "") }] : []),
    ...(filters.inStock ? [{ label: "In stock", remove: () => set("stock", "") }] : []),
    ...(filters.onSale ? [{ label: "On sale", remove: () => set("sale", "") }] : []),
  ];

  return (
    <div className="shop-workspace">
      <form className="shop-search" role="search" key={filters.query} onSubmit={(event) => {
        event.preventDefault();
        set("q", String(new FormData(event.currentTarget).get("q") ?? "").trim());
      }}>
        <label htmlFor="shop-q">Search gear</label>
        <div><input id="shop-q" name="q" type="search" defaultValue={filters.query} maxLength={120} placeholder="Try cricket, gloves, or football" /><button type="submit">Search</button></div>
      </form>

      <div className="shop-layout">
        <button type="button" className="shop-mobile-filters" aria-expanded={showFilters} aria-controls="shop-filters" onClick={() => setShowFilters((open) => !open)}>
          {showFilters ? "Hide filters" : "Show filters"}{selected.length ? ` (${selected.length})` : ""} <span aria-hidden="true">{showFilters ? "−" : "+"}</span>
        </button>
        <aside className={`shop-filters${showFilters ? " is-open" : ""}`} id="shop-filters" aria-labelledby="shop-filter-heading">
          <div className="shop-filter-heading"><h2 id="shop-filter-heading">Filters</h2>{selected.length > 0 && <button type="button" onClick={clear}>Clear all</button>}</div>
          <fieldset><legend>Sport</legend>
            <select aria-label="Sport" value={filters.category} onChange={(event) => set("cat", event.target.value === "All" ? "" : event.target.value)}>
              <option value="All">All sports</option>
              {!categoryNames.includes(filters.category) && filters.category !== "All" && <option value={filters.category}>{filters.category}</option>}
              {categoryNames.map((name) => <option key={name}>{name}</option>)}
            </select>
          </fieldset>
          <form className="shop-price" key={`${filters.min}-${filters.max}`} onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            const min = String(values.get("min") ?? "");
            const max = String(values.get("max") ?? "");
            if (min && max && Number(min) > Number(max)) { setPriceError("Maximum price must be at least the minimum."); return; }
            update((params) => { for (const [key, value] of [["min", min], ["max", max]]) { if (value) params.set(key, String(Number(value))); else params.delete(key); } });
          }}>
            <fieldset><legend>Price ($)</legend>
              <div className="shop-price-fields"><label>Min<input name="min" type="number" min="0" max="99999999" step="0.01" placeholder="0" defaultValue={filters.min ?? ""} /></label><label>Max<input name="max" type="number" min="0" max="99999999" step="0.01" placeholder="Any" defaultValue={filters.max ?? ""} /></label></div>
              {priceError && <p className="field-err" role="alert">{priceError}</p>}
              <button type="submit">Apply price</button>
            </fieldset>
          </form>
          <fieldset className="shop-options"><legend>Availability &amp; offers</legend>
            <label><input type="checkbox" checked={filters.inStock} onChange={(event) => set("stock", event.target.checked ? "1" : "")} /> In stock</label>
            <label><input type="checkbox" checked={filters.onSale} onChange={(event) => set("sale", event.target.checked ? "1" : "")} /> On sale</label>
          </fieldset>
          {sizeOptions.length > 0 && <fieldset className="shop-options"><legend>Size</legend><div>
            {sizeOptions.map((size) => <label key={size}><input type="checkbox" checked={filters.sizes.includes(size)} onChange={() => toggle("size", size)} /> {size}</label>)}
          </div></fieldset>}
          {colorOptions.length > 0 && <fieldset className="shop-options"><legend>Color</legend><div>
            {colorOptions.map((color) => <label key={color}><input type="checkbox" checked={filters.colors.includes(color)} onChange={() => toggle("color", color)} /> {color}</label>)}
          </div></fieldset>}
          <button type="button" className="shop-filter-done" onClick={() => setShowFilters(false)}>Show {results.length} {results.length === 1 ? "product" : "products"}</button>
        </aside>
        <section className="shop-results" aria-label="Shop results">
          <div className="shop-results-head"><p role="status">{results.length} {results.length === 1 ? "product" : "products"}</p><label>Sort by <select value={sortOptions.some(([value]) => value === filters.sort) ? filters.sort : "featured"} onChange={(event) => set("sort", event.target.value === "featured" ? "" : event.target.value)}>{sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
          {selected.length > 0 && <ul className="shop-filter-chips" aria-label="Active filters">{selected.map(({ label, remove }) => <li key={label}><button type="button" onClick={remove} aria-label={`Remove ${label}`}>{label} <span aria-hidden="true">×</span></button></li>)}</ul>}
          {results.length ? <div className="pgrid shop-grid">{results.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="shop-empty"><h2>No products found</h2><p>{selected.length ? "Try a different search or remove a filter to see more gear." : "Check back for new gear."}</p>{selected.length > 0 && <button type="button" onClick={clear}>Clear filters</button>}</div>}
        </section>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="shop-page">
      <PageSeoSync pageKey="shop" />
      <header className="ph"><span className="shop-kicker">YOZA IMPEX / ALL GEAR</span><h1 className="d">Shop</h1><p>Find the right gear for your sport, from training to match day.</p></header>
      <Suspense fallback={<div className="pad mut">Loading products...</div>}><ShopContent /></Suspense>
    </main>
  );
}
