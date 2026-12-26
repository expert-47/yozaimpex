"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { getGradientStyle, type Product } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

type CardProduct = Product | StoreProduct;

export function ProductCard({ product }: { product: CardProduct }) {
  const { addItem, showToast } = useStore();
  const customImageUrl = "imageUrl" in product ? product.imageUrl : undefined;
  const customHoverUrl =
    "hoverImageUrl" in product ? product.hoverImageUrl : undefined;

  const handleQuickAdd = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product.id, 1);
    showToast("Added to cart ✓");
  };

  return (
    <Link href={productPath(product)} className="pc">
      <div
        className="pi"
        style={{ background: getGradientStyle(product.imageIndex) }}
      >
        <SmartImage
          src={customImageUrl}
          imageIndexOrId={product.imageIndex}
          alt={`${product.name} (${product.category})`}
        />
        {customHoverUrl && <span className="a">
          <SmartImage src={customHoverUrl} imageIndexOrId={product.imageIndex} alt="" />
        </span>}
        {product.tag ? <em className="tg">{product.tag}</em> : null}
        <button
          type="button"
          className="qa"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name}`}
        >
          +
        </button>
      </div>
      <b>{product.name}</b>
      <span className="mut">
        {product.category} · {formatPrice(product.price)}
        {product.oldPrice ? (
          <>
            {" "}
            <s>{formatPrice(product.oldPrice)}</s>
          </>
        ) : null}
      </span>
    </Link>
  );
}
