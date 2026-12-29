"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { BrandMark } from "@/components/BrandLogo";
import { DropProductImage } from "@/components/DropProductImage";
import { useStore } from "@/context/StoreContext";
import { getProductImageUrls } from "@/lib/drop-products";
import { gsap } from "@/lib/gsap";
import { formatPrice } from "@/lib/money";
import { productPath } from "@/lib/site-config";
import styles from "./CartPage.module.css";

const pad = (value: number) => String(value).padStart(2, "0");

export default function CartPage() {
  const { lines, count, total, addItem, removeItem, siteContent } = useStore();
  const rootRef = useRef<HTMLElement>(null);
  const threshold = siteContent.freeShippingThreshold || 75;
  const flatFee = siteContent.flatShippingFee ?? 6;
  const freeRemaining = Math.max(0, threshold - total);
  const delivery = total > 0 && total < threshold ? flatFee : 0;
  const progressPercent = threshold > 0 ? Math.min(100, (total / threshold) * 100) : 100;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.from("[data-cart-reveal]", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
      });
      const items = gsap.from("[data-cart-item]", {
        x: -18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        delay: 0.12,
        ease: "power3.out",
      });
      return () => {
        intro.kill();
        items.kill();
      };
    });
    return () => mm.revert();
  }, { scope: rootRef, dependencies: [lines.length] });

  return (
    <main ref={rootRef} className={styles.page}>
      <header className={styles.hero} data-cart-reveal>
        <div>
          <p className={styles.kicker}>YOUR LOADOUT / {pad(lines.length)}</p>
          <h1 className={styles.title}>YOUR BAG<span>.</span></h1>
          <p className={styles.lead}>
            {count > 0
              ? "Your selection is ready. Review the details, confirm your delivery, and get straight to checkout."
              : "Your next piece of gear is waiting. Build your loadout and keep moving."}
          </p>
        </div>
        <div className={styles.heroMeta} aria-label={`${count} items in cart`}>
          <strong>{pad(count)}</strong>
          <span>{count === 1 ? "ITEM READY" : "ITEMS READY"}</span>
        </div>
      </header>

      {lines.length > 0 ? (
        <div className={styles.content}>
          <section className={styles.items} aria-label="Shopping bag items">
            <div className={styles.itemsHead}>
              <span>YOUR SELECTION</span>
              <span>{pad(lines.length)} {lines.length === 1 ? "STYLE" : "STYLES"}</span>
            </div>
            {lines.map(({ product, quantity }) => (
              <article key={product.id} className={styles.item} data-cart-item>
                <Link href={productPath(product)} className={styles.itemImage} aria-label={`View ${product.name}`}>
                  <DropProductImage
                    sources={getProductImageUrls(product)}
                    alt={product.name}
                    sizes="148px"
                  />
                </Link>
                <div className={styles.itemDetails}>
                  <div className={styles.itemTop}>
                    <div>
                      <p className={styles.category}>{product.category}</p>
                      <h2 className={styles.itemName}>
                        <Link href={productPath(product)}>{product.name}</Link>
                      </h2>
                    </div>
                    <p className={styles.linePrice}>{formatPrice(product.price * quantity)}</p>
                  </div>
                  <p className={styles.unitPrice}>{formatPrice(product.price)} each</p>
                  <div className={styles.itemActions}>
                    <div className={styles.quantity} role="group" aria-label={`Quantity for ${product.name}`}>
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        onClick={() => addItem(product.id, -1)}
                      >
                        −
                      </button>
                      <output aria-live="polite">{quantity}</output>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product.name}`}
                        disabled={quantity >= product.stock}
                        onClick={() => addItem(product.id, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => removeItem(product.id)}
                      aria-label={`Remove ${product.name} from cart`}
                    >
                      Remove item
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className={styles.summary} data-cart-reveal aria-labelledby="cart-summary-title">
            <p className={styles.summaryKicker}>ORDER SUMMARY / 01</p>
            <h2 id="cart-summary-title" className={styles.summaryTitle}>READY WHEN<br />YOU ARE.</h2>
            <div className={styles.shipping}>
              <p>
                {freeRemaining > 0
                  ? `Add ${formatPrice(freeRemaining)} more to unlock free delivery.`
                  : "Free delivery unlocked. Your full loadout ships on us."}
              </p>
              <div className={styles.shippingTrack} aria-hidden="true">
                <i style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            <div className={styles.totalRow}><span>Subtotal</span><b>{formatPrice(total)}</b></div>
            <div className={styles.totalRow}><span>Delivery</span><b>{delivery === 0 ? "Free" : formatPrice(delivery)}</b></div>
            <div className={`${styles.totalRow} ${styles.grandTotal}`}>
              <span>Total</span><b>{formatPrice(total + delivery)}</b>
            </div>
            <p className={styles.vat}>Prices in GBP, including VAT where applicable.</p>
            <Link href="/checkout" className={styles.checkoutLink}>
              <span>CONTINUE TO CHECKOUT</span><span aria-hidden="true">→</span>
            </Link>
            <Link href="/shop" className={styles.continueLink}>Continue shopping</Link>
            <p className={styles.trust}>30-day returns · Secure checkout · UK delivery</p>
          </aside>
        </div>
      ) : (
        <section className={styles.empty} data-cart-reveal aria-labelledby="empty-cart-title">
          <div className={styles.emptyVisual} aria-hidden="true"><BrandMark size={66} /></div>
          <div className={styles.emptyCopy}>
            <span>YOUR BAG / EMPTY</span>
            <h2 id="empty-cart-title">NOTHING<br />HERE. YET.</h2>
            <p>Your next piece of gear is already in the lineup. Explore the latest categories or go straight to The Drop.</p>
            <div className={styles.emptyActions}>
              <Link href="/shop" className={styles.primaryLink}>SHOP ALL GEAR <span aria-hidden="true">↗</span></Link>
              <Link href="/#drop" className={styles.secondaryLink}>EXPLORE THE DROP</Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
