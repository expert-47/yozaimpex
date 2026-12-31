"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { getGradientStyle } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

export function FeaturedDropCard({
  product,
  showReviews = true,
  className,
  onQuickAdd,
}: {
  product: StoreProduct;
  showReviews?: boolean;
  className?: string;
  /** Replaces the default add-and-toast behaviour. */
  onQuickAdd?: (from: DOMRect) => void;
}) {
  const { addItem, showToast } = useStore();

  const handleQuickAdd = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product.id, 1);
    if (onQuickAdd) onQuickAdd(e.currentTarget.getBoundingClientRect());
    else showToast("Added to cart ✓");
  };

  return (
    <Link
      href={productPath(product)}
      className={className ? `drop-card ${className}` : "drop-card"}
    >
      <div
        className="drop-card-media"
        style={{ background: getGradientStyle(product.imageIndex) }}
      >
        <SmartImage
          src={product.imageUrl}
          imageIndexOrId={product.imageIndex}
          alt={`${product.name} (${product.category})`}
          width={640}
        />
        {product.hoverImageUrl ? (
          <span className="drop-card-media-alt" aria-hidden="true">
            <SmartImage
              src={product.hoverImageUrl}
              imageIndexOrId={product.imageIndex}
              alt=""
              width={640}
            />
          </span>
        ) : null}
        {product.tag ? <em className="drop-card-tag">{product.tag}</em> : null}
        <button
          type="button"
          className="drop-card-quick"
          onClick={handleQuickAdd}
          aria-label={`Add ${product.name} to cart`}
        >
          <span aria-hidden="true">+</span>
          <span className="drop-card-quick-label">Quick add</span>
        </button>
      </div>
      <div className="drop-card-body">
        <span className="drop-card-cat mut">{product.category}</span>
        <h3 className="drop-card-title">{product.name}</h3>
        {showReviews && product.reviewCount > 0 && product.rating > 0 ? (
          <p className="drop-card-meta">
            <span className="drop-card-stars" aria-hidden="true">
              {"★".repeat(Math.max(1, Math.min(5, Math.round(product.rating))))}
            </span>
            <span className="mut">
              {product.rating.toFixed(1)} · {product.reviewCount}{" "}
              {product.reviewCount === 1 ? "review" : "reviews"}
            </span>
          </p>
        ) : null}
        <p className="drop-card-price">
          <span className="type-price">{formatPrice(product.price)}</span>
          {product.oldPrice ? (
            <s className="mut">{formatPrice(product.oldPrice)}</s>
          ) : null}
        </p>
      </div>
    </Link>
  );
}