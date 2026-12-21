"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { createOrder, updateUserProfileInfo } from "@/lib/store-service";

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
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          ALMOST THERE
        </span>
        <h1 className="d">Checkout</h1>
      </header>

      <div className="wrap two checkout-two">
        {orderNumber ? (
          <div className="box">
            <h2 className="d" style={{ fontSize: 48 }}>
              Thank you!
            </h2>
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
            className="box"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {serverError ? (
              <div className="err-banner" role="alert">
                {serverError}
              </div>
            ) : null}

            <h2 className="d" style={{ fontSize: 36 }}>
              Contact
            </h2>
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

            <h2 className="d" style={{ fontSize: 36, marginTop: 28 }}>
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

            <h2 className="d" style={{ fontSize: 36, marginTop: 28 }}>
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
          <aside className="box" id="os">
            <h2 className="d" style={{ fontSize: 36 }}>
              Your order
            </h2>
            {lines.length > 0 ? (
              lines.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px 0",
                    borderTop: "1px solid #e3dfd3",
                  }}
                >
                  <span>
                    {product.name} × {quantity}
                  </span>
                  <b>${product.price * quantity}</b>
                </div>
              ))
            ) : (
              <p className="mut">Cart is empty.</p>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: "1px solid #e3dfd3",
                marginTop: 8,
              }}
            >
              <span>Delivery</span>
              <b>{deliveryFee === 0 ? "Free" : `$${deliveryFee}`}</b>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 14,
                fontSize: 20,
              }}
            >
              <b>Total</b>
              <b>${grandTotal}</b>
            </div>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
