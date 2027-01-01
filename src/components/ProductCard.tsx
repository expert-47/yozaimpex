"use client";

import Link from "next/link";
import { SmartImage } from "@/components/MotionPrimitives";
import { getGradientStyle, type Product } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { buildEnquiryHref } from "@/lib/product-enquiry";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

type CardProduct = Product | StoreProduct;

export function ProductCard({ product }: { product: CardProduct }) {
  const customImageUrl = "imageUrl" in product ? product.imageUrl : undefined;
  const customHoverUrl =
    "hoverImageUrl" in product ? product.hoverImageUrl : undefined;
  const href = productPath(product);

  return (
    <div className="pc">
      <div className="pc-media">
        <Link href={href} className="pc-main" aria-label={`View ${product.name}`}>
          <div
            className="pi"
            style={{ background: getGradientStyle(product.imageIndex) }}
          >
            <SmartImage
              src={customImageUrl}
              imageIndexOrId={product.imageIndex}
              alt={`${product.name} (${product.category})`}
            />
            {customHoverUrl && (
              <span className="a">
                <SmartImage
                  src={customHoverUrl}
                  imageIndexOrId={product.imageIndex}
                  alt=""
                />
              </span>
            )}
            {product.tag ? <em className="tg">{product.tag}</em> : null}
          </div>
        </Link>
        <Link
          href={buildEnquiryHref({ name: product.name, price: product.price })}
          className="qa qa-enquire"
          aria-label={`Enquire about ordering ${product.name}`}
        >
          Enquire
        </Link>
      </div>
      <Link href={href} className="pc-info">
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
    </div>
  );
}
