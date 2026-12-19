"use client";

import Link from "next/link";
import { MagneticLink, SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { lines, total, addItem, removeItem, siteContent } = useStore();
  const threshold = siteContent.freeShippingThreshold || 75;
  const flatFee = siteContent.flatShippingFee ?? 6;
  const freeRemaining = Math.max(0, threshold - total);
  const deliveryCost = total && !freeRemaining ? "Free" : total ? `$${flatFee}` : "$0";
  const progressPercent = Math.min(100, (total / threshold) * 100);

  return (
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          YOUR BAG
        </span>
        <h1 className="d">Cart</h1>
      </header>

      <div className="wrap two cart-two">
        <div id="ln">
          {lines.length > 0 ? (
            lines.map(({ product, quantity }) => (
              <div key={product.id} className="line">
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
                    {product.category} · ${product.price}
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
            ))
          ) : (
            <p className="mut">
              Your cart is empty.{" "}
              <Link href="/shop" style={{ textDecoration: "underline" }}>
                Start shopping
              </Link>
            </p>
          )}
        </div>

        <aside className="box" id="sm">
          <h2 className="d" style={{ fontSize: 40 }}>
            Summary
          </h2>
          <p className="mut" style={{ margin: "12px 0 0" }}>
            {freeRemaining
              ? `Add $${freeRemaining} more for free delivery`
              : "You unlocked free delivery 🎉"}
          </p>
          <div className="prog">
            <i style={{ width: `${progressPercent}%` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal</span>
            <b>${total}</b>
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
