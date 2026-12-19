"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { getGradientStyle, type Product } from "@/data/catalog";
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
    <Link href={`/product/${product.id}`} className="pc">
      <div
        className="pi"
        style={{ background: getGradientStyle(product.imageIndex) }}
      >
        <SmartImage
          src={customImageUrl}
          imageIndexOrId={product.imageIndex}
          alt={product.name}
        />
        <span className="a">
          <SmartImage
            src={customHoverUrl || customImageUrl}
            imageIndexOrId={product.imageIndex + 3}
            alt=""
          />
        </span>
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
        {product.category} · ${product.price}
        {product.oldPrice ? (
          <>
            {" "}
            <s>${product.oldPrice}</s>
          </>
        ) : null}
      </span>
    </Link>
  );
}
