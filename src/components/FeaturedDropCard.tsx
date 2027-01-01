"use client";

import Link from "next/link";
import { SmartImage } from "@/components/MotionPrimitives";
import { getGradientStyle } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { buildEnquiryHref } from "@/lib/product-enquiry";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

export function FeaturedDropCard({
  product,
  showReviews = true,
  className,
}: {
  product: StoreProduct;
  showReviews?: boolean;
  className?: string;
}) {
  return (
    <div className={className ? `drop-card ${className}` : "drop-card"}>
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
        <Link
          href={productPath(product)}
          className="drop-card-media-link"
          aria-label={`View ${product.name}`}
        />
        <Link
          href={buildEnquiryHref({ name: product.name, price: product.price })}
          className="drop-card-quick"
          aria-label={`Enquire about ordering ${product.name}`}
        >
          <span aria-hidden="true">✉</span>
          <span className="drop-card-quick-label">Enquire now</span>
        </Link>
      </div>
      <Link href={productPath(product)} className="drop-card-body">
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
      </Link>
    </div>
  );
}
