"use client";

import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { MagneticLink, Reveal, SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";

export default function CartPage() {
  const { lines, total, addItem, removeItem, siteContent } = useStore();
  const threshold = siteContent.freeShippingThreshold || 75;
  const flatFee = siteContent.flatShippingFee ?? 6;
  const freeRemaining = Math.max(0, threshold - total);
  const deliveryCost = total && !freeRemaining ? "Free" : total ? formatPrice(flatFee) : formatPrice(0);
  const progressPercent = Math.min(100, (total / threshold) * 100);

  return (
    <main>
      <PageHeader kicker="YOUR BAG" title="Cart" />

      <div className="wrap two cart-two">
        <div id="ln">
          {lines.length > 0 ? (
            lines.map(({ product, quantity }, idx) => (
              <Reveal key={product.id} delay={Math.min(idx * 0.05, 0.25)}>
              <div className="line">
                <div className="t">
                  <SmartImage
                    src={product.imageUrl}
                    imageIndexOrId={product.imageIndex}
                    alt={product.name}
                    width={300}
                  />
                </div>
                <div>
                  <b>{product.name}</b>
                  <br />
                  <span className="mut">
                    {product.category} · {formatPrice(product.price)}
                  </span>
                  <br />
                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    style={{
                      background: "none",
                      border: 0,
                      color: "var(--mut)",
                      textDecoration: "underline",
                      cursor: "pointer",
                      minHeight: 44,
                      padding: 0,
                    }}
                  >
                    Remove
                  </button>
                </div>
                <div className="qt">
                  <button
                    type="button"
                    aria-label="Less"
                    onClick={() => addItem(product.id, -1)}
                  >
                    −
                  </button>
                  <b>{quantity}</b>
                  <button
                    type="button"
                    aria-label="More"
                    onClick={() => addItem(product.id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              </Reveal>
            ))
          ) : (
            <div className="box">
              <p className="mut" style={{ margin: 0 }}>
                Your cart is empty.{" "}
                <Link href="/shop" style={{ textDecoration: "underline" }}>
                  Start shopping
                </Link>
              </p>
            </div>
          )}
        </div>

        <aside className="box" id="sm">
          <h2 className="type-card-title">Summary</h2>
          <p className="mut" style={{ margin: "12px 0 0" }}>
            {freeRemaining
              ? `Add ${formatPrice(freeRemaining)} more for free delivery`
              : "You unlocked free delivery 🎉"}
          </p>
          <div className="prog">
            <i style={{ width: `${progressPercent}%` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal</span>
            <b>{formatPrice(total)}</b>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              margin: "8px 0 20px",
            }}
          >
            <span>Delivery</span>
            <b>{deliveryCost}</b>
          </div>
          <p className="mut" style={{ fontSize: 12, margin: "-12px 0 16px" }}>
            Prices in GBP, including VAT where applicable.
          </p>
          <MagneticLink
            href="/checkout"
            className="btn"
            style={{ width: "100%", justifyContent: "center" }}
          >
            Checkout
          </MagneticLink>
        </aside>
      </div>
    </main>
  );
}
