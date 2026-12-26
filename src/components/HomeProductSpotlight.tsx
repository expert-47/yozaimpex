"use client";

import { useEffect, useState } from "react";
import {
  MagneticLink,
  Reveal,
  SmartImage,
} from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";
import { getValidProductColors } from "@/lib/product-options";
import { productPath } from "@/lib/site-config";
import { truncateDescription } from "@/lib/text-utils";
import type { StoreProduct } from "@/types/store";

function pickSpotlightProduct(products: StoreProduct[]): StoreProduct | null {
  if (products.length === 0) return null;
  const inStock = products.filter((p) => p.stock > 0);
  const pool = inStock.length > 0 ? inStock : products;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? null;
}

export function HomeProductSpotlight() {
  const { products } = useStore();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [colorIndex, setColorIndex] = useState(0);

  useEffect(() => {
    if (products.length === 0) {
      setProduct(null);
      return;
    }
    setProduct(pickSpotlightProduct(products));
    setColorIndex(0);
  }, [products]);

  if (!product) return null;

  const description = product.description || "";
  const shortDescription = truncateDescription(description, 160);
  const descriptionTruncated = shortDescription !== description.trim();
  const colorOptions = getValidProductColors(product.colors);

  return (
    <section className="sec spotlight-sec" id="spotlight" aria-labelledby="spotlight-title">
      <div className="sp spotlight-layout">
        <Reveal className="bi spotlight-media" id="spi">
          <SmartImage
            src={product.imageUrl}
            imageIndexOrId={product.imageIndex}
            alt={`${product.name} (${product.category})`}
            width={900}
          />
        </Reveal>

        <Reveal className="spotlight-copy">
          <div className="spotlight-kicker-row">
            <span className="spotlight-kicker mut">Product spotlight</span>
            {product.tag ? (
              <span className="spotlight-tag">{product.tag}</span>
            ) : null}
          </div>

          <h2 className="d spotlight-title" id="spotlight-title">
            {product.name}
          </h2>

          {shortDescription ? (
            <p
              className="spotlight-desc mut"
              title={descriptionTruncated ? description : undefined}
            >
              {shortDescription}
            </p>
          ) : null}

          <p className="spotlight-price-row">
            <span className="type-price">{formatPrice(product.price)}</span>
            {product.oldPrice ? (
              <s className="mut spotlight-old-price">{formatPrice(product.oldPrice)}</s>
            ) : null}
          </p>

          {colorOptions.length > 0 ? (
            <div className="spotlight-swatches" role="group" aria-label="Available colours">
              {colorOptions.map((color, idx) => (
                <button
                  key={`${color.name}-${color.hex}`}
                  type="button"
                  aria-label={color.name}
                  aria-pressed={colorIndex === idx}
                  className={`sw ${colorIndex === idx ? "on" : ""}`}
                  style={{ background: color.hex }}
                  onClick={() => setColorIndex(idx)}
                />
              ))}
            </div>
          ) : null}

          <MagneticLink href={productPath(product)} className="btn spotlight-cta">
            View product
          </MagneticLink>
        </Reveal>
      </div>
    </section>
  );
}