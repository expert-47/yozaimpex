"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { DropProductImage } from "@/components/DropProductImage";
import { getProductImageUrls } from "@/lib/drop-products";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import styles from "./CheckoutPage.module.css";
import { formatPrice } from "@/lib/money";
import { createOrder, updateUserProfileInfo } from "@/lib/store-service";
import { productPath } from "@/lib/site-config";

interface CheckoutFormValues {
  email: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: "cod" | "card";
}

export default function CheckoutPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { lines, total, clearCart, siteContent, showToast } = useStore();
  const pageRef = useRef<HTMLElement>(null);
  const pad = (value: number) => String(value).padStart(2, "0");

  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string>("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    values: {
      email: profile?.email ?? "",
      name: profile?.displayName ?? "",
      address: profile?.savedAddress?.address ?? "",
      city: profile?.savedAddress?.city ?? "",
      postalCode: profile?.savedAddress?.postalCode ?? "",
      paymentMethod: "cod",
    },
  });

  const threshold = siteContent.freeShippingThreshold || 75;
  const flatFee = siteContent.flatShippingFee ?? 6;
  const deliveryFee = total === 0 || total >= threshold ? 0 : flatFee;
  const grandTotal = total + deliveryFee;
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.from("[data-checkout-reveal]", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
      return () => intro.kill();
    });
    return () => mm.revert();
  }, { scope: pageRef });

  const onSubmit = async (values: CheckoutFormValues) => {
    setServerError("");
    if (lines.length === 0) {
      setServerError("Your cart is empty.");
      return;
    }
    const cleanEmail = values.email.trim().toLowerCase();
    try {
      const created = await createOrder({
        uid: user?.uid ?? null,
        customerEmail: cleanEmail,
        customerName: values.name.trim(),
        shippingAddress: {
          address: values.address.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
        },
        paymentMethod: values.paymentMethod,
        items: lines.map(({ product, quantity }) => ({
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          quantity,
          imageUrl: product.imageUrl,
          imageIndex: product.imageIndex,
        })),
        subtotal: total,
        deliveryFee,
        total: grandTotal,
      });

      if (user && profile && !profile.savedAddress?.address) {
        try {
          await updateUserProfileInfo(user.uid, {
            savedAddress: {
              address: values.address.trim(),
              city: values.city.trim(),
              postalCode: values.postalCode.trim(),
            },
          });
          await refreshProfile();
        } catch {
          // Non-blocking convenience save
        }
      }

      clearCart();
      setConfirmedEmail(cleanEmail);
      setOrderNumber(created.orderNumber);
      showToast("Order placed ✓");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not place order."
      );
    }
  };

  return (
    <main ref={pageRef} className={styles.page}>
      <header className={styles.hero} data-checkout-reveal>
        <div>
          <p className={styles.kicker}>SECURE CHECKOUT / 01</p>
          <h1 className={styles.title}>FINISH<br />STRONG<span>.</span></h1>
          <p className={styles.lead}>A few delivery details and your loadout is ready to move.</p>
        </div>
        <div className={styles.heroMeta}>
          <strong>{pad(itemCount)}</strong>
          <span>{itemCount === 1 ? "ITEM READY" : "ITEMS READY"}</span>
        </div>
      </header>

      <div className={`${styles.content} two checkout-two`}>
        {orderNumber ? (
          <div className={`${styles.panel} ${styles.confirmation}`} data-checkout-reveal>
            <h2 className="type-section-title case-normal">Thank you!</h2>
            <p>
              Order <b>{orderNumber}</b> is confirmed and saved to your email (
              <b>{confirmedEmail}</b>).
            </p>
            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginTop: 20,
              }}
            >
              <Link href="/profile" className="btn">
                Track order status
              </Link>
              <Link href="/shop" className="btn ghost">
                Keep shopping
              </Link>
            </div>
          </div>
        ) : (
          <form
            id="cf"
            className={styles.panel}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {serverError ? (
              <div className="err-banner" role="alert">
                {serverError}
              </div>
            ) : null}

            <h2 className="type-card-title">Contact</h2>
            <FieldLabel
              htmlFor="em"
              label="Email address (used for validation & order tracking)"
              required
            />
            <input
              className={`fi ${errors.email ? "fi-err" : ""}`}
              id="em"
              type="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email address is required.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              })}
            />
            <FieldError message={errors.email?.message} />

            <h2 className="type-card-title" style={{ marginTop: 28 }}>
              Delivery
            </h2>
            <FieldLabel htmlFor="nm" label="Full name" required />
            <input
              className={`fi ${errors.name ? "fi-err" : ""}`}
              id="nm"
              type="text"
              {...register("name", {
                required: "Full name is required.",
                minLength: {
                  value: 2,
                  message: "Enter at least 2 characters.",
                },
              })}
            />
            <FieldError message={errors.name?.message} />

            <FieldLabel htmlFor="ad" label="Address" required />
            <input
              className={`fi ${errors.address ? "fi-err" : ""}`}
              id="ad"
              type="text"
              {...register("address", {
                required: "Delivery address is required.",
              })}
            />
            <FieldError message={errors.address?.message} />

            <div className="two-fields">
              <div>
                <FieldLabel htmlFor="ci" label="City" required />
                <input
                  className={`fi ${errors.city ? "fi-err" : ""}`}
                  id="ci"
                  type="text"
                  {...register("city", { required: "City is required." })}
                />
                <FieldError message={errors.city?.message} />
              </div>
              <div>
                <FieldLabel htmlFor="zp" label="Postal code" required />
                <input
                  className={`fi ${errors.postalCode ? "fi-err" : ""}`}
                  id="zp"
                  type="text"
                  {...register("postalCode", {
                    required: "Postal code is required.",
                  })}
                />
                <FieldError message={errors.postalCode?.message} />
              </div>
            </div>

            <h2 className="type-card-title" style={{ marginTop: 28 }}>
              Payment <span className="req-star">*</span>
            </h2>
            <label className="l">
              <input type="radio" value="cod" {...register("paymentMethod")} />{" "}
              Cash on delivery
            </label>
            <label className="l">
              <input type="radio" value="card" {...register("paymentMethod")} />{" "}
              Card (demo only)
            </label>

            <MagneticButton
              type="submit"
              className="btn"
              disabled={isSubmitting || lines.length === 0}
              style={{
                border: 0,
                width: "100%",
                justifyContent: "center",
                marginTop: 28,
              }}
            >
              {isSubmitting ? "Placing order..." : "Place order"}
            </MagneticButton>
          </form>
        )}

        {!orderNumber ? (
          <aside className={`${styles.panel} ${styles.summary}`} id="os" data-checkout-reveal>
            <p className={styles.summaryKicker}>ORDER SUMMARY / {pad(itemCount)}</p>
            <h2 className={styles.summaryTitle}>ALMOST<br />THERE.</h2>
            {lines.length > 0 ? (
              <div className={styles.items}>
                {lines.map(({ product, quantity }) => (
                  <div key={product.id} className={styles.item}>
                    <Link href={productPath(product)} className={styles.itemImage} aria-label={`View ${product.name}`}>
                      <DropProductImage
                        sources={getProductImageUrls(product)}
                        alt={product.name}
                        sizes="64px"
                      />
                    </Link>
                    <div className={styles.itemInfo}>
                      <p>{product.category}</p>
                      <h3><Link href={productPath(product)}>{product.name}</Link></h3>
                      <span>{quantity} × {formatPrice(product.price)}</span>
                    </div>
                    <b>{formatPrice(product.price * quantity)}</b>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptySummary}>Cart is empty.</p>
            )}
            <div className={styles.totalRow}><span>Subtotal</span><b>{formatPrice(total)}</b></div>
            <div className={styles.totalRow}>
              <span>Delivery</span>
              <b>{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</b>
            </div>
            <div className={`${styles.totalRow} ${styles.grandTotal}`}>
              <b>Total</b><b>{formatPrice(grandTotal)}</b>
            </div>
            <p className={styles.vat}>Prices in GBP, including VAT where applicable.</p>
            <p className={styles.trust}>30-day returns · Secure checkout · UK delivery</p>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
