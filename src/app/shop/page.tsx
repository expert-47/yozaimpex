"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { PageSeoSync } from "@/components/PageSeoSync";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

type SortMode = "f" | "l" | "h";

function ShopContent() {
  const { products, categories } = useStore();
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawCat = searchParams.get("cat") || "All";

  const categoryNames = useMemo(
    () => [
      "All",
      ...categories.filter((c) => c.active).map((c) => c.name),
    ],
    [categories]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>(rawCat);
  const [sortMode, setSortMode] = useState<SortMode>("f");
  const [fading, setFading] = useState(false);

  const activeCategory = categoryNames.includes(rawCat)
    ? rawCat
    : selectedCategory;

  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (p) => activeCategory === "All" || p.category === activeCategory
    );
    if (sortMode === "l") return [...filtered].sort((a, b) => a.price - b.price);
    if (sortMode === "h") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [products, activeCategory, sortMode]);

  const handleCategoryChange = (cat: string) => {
    setFading(true);
    setTimeout(() => {
      setSelectedCategory(cat);
      const nextUrl =
        cat === "All" ? "/shop" : `/shop?cat=${encodeURIComponent(cat)}`;
      router.replace(nextUrl, { scroll: false });
      setFading(false);
    }, 180);
  };

  return (
    <>
      <div className="bar2" id="ch">
        {categoryNames.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`ch ${activeCategory === cat ? "on" : ""}`}
            onClick={() => handleCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bar2" style={{ justifyContent: "space-between" }}>
        <span className="mut" id="ct">
          {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
        </span>
        <label>
          <span className="mut">Sort </span>
          <select
            id="so"
            className="fi"
            style={{ width: "auto", minHeight: 44 }}
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
          >
            <option value="f">Featured</option>
            <option value="l">Price: low to high</option>
            <option value="h">Price: high to low</option>
          </select>
        </label>
      </div>

      <div className="pgrid" id="g" style={{ opacity: fading ? 0 : 1 }}>
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="mut">Nothing here yet.</p>
        )}
      </div>
    </>
  );
}

export default function ShopPage() {
  return (
    <main>
      <PageSeoSync pageKey="shop" />
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          ALL GEAR
        </span>
        <h1 className="d">Shop</h1>
        <p>
          Football, running, cricket, training and basketball. Everything you need
          to play louder.
        </p>
      </header>
      <Suspense fallback={<div className="pad mut">Loading products...</div>}>
        <ShopContent />
      </Suspense>
    </main>
  );
}
