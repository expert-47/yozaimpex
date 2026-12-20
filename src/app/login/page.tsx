"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FieldError,
  FieldLabel,
  GoogleIcon,
} from "@/components/FormPrimitives";
import { MagneticButton, SmartImage } from "@/components/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  fetchUserOrders,
  updateUserProfileInfo,
} from "@/lib/store-service";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  type OrderDoc,
} from "@/types/store";

interface AuthFormValues {
  name: string;
  email: string;
  password: string;
}

interface ProfileFormValues {
  displayName: string;
  address: string;
  city: string;
  postalCode: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginQueryError() {
  const params = useSearchParams();
  const errParam = params.get("error");
  if (!errParam) return null;
  const msg =
    errParam === "account_suspended"
      ? "This account has been suspended. Please contact support."
      : errParam;
  return (
    <div className="err-banner" role="alert">
      {msg}
    </div>
  );
}

export default function LoginPage() {
  const {
    user,
    profile,
    loading,
    isAdmin,
    signInUser,
    registerUser,
    signInWithGoogle,
    sendResetEmail,
    resendVerification,
    refreshProfile,
    logout,
  } = useAuth();
  const { showToast } = useStore();

  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [serverError, setServerError] = useState("");
  const [infoBanner, setInfoBanner] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  // Account dashboard state
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [ordersFetchedFor, setOrdersFetchedFor] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "profile">("orders");

  const authForm = useForm<AuthFormValues>({
    defaultValues: { name: "", email: "", password: "" },
  });

  const profileForm = useForm<ProfileFormValues>({
    values: {
      displayName: profile?.displayName ?? "",
      address: profile?.savedAddress?.address ?? "",
      city: profile?.savedAddress?.city ?? "",
      postalCode: profile?.savedAddress?.postalCode ?? "",
    },
  });

  const ordersLoading = Boolean(
    user && profile && ordersFetchedFor !== user.uid
  );

  useEffect(() => {
    if (!user || !profile) return;
    let active = true;
    fetchUserOrders(user.uid, profile.email)
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setOrdersFetchedFor(user.uid);
      });
    return () => {
      active = false;
    };
  }, [user, profile]);

  const onSubmitAuth = async (values: AuthFormValues) => {
    setServerError("");
    setInfoBanner("");
    const cleanEmail = values.email.trim().toLowerCase();
    try {
      if (mode === "reset") {
        await sendResetEmail(cleanEmail);
        showToast("Password reset link sent to your email ✓");
        setMode("signin");
      } else if (mode === "signin") {
        await signInUser(cleanEmail, values.password);
        showToast("Welcome back ✓");
      } else {
        const res = await registerUser(
          values.name.trim(),
          cleanEmail,
          values.password
        );
        if (res.needsEmailConfirmation) {
          setInfoBanner(
            `Account created for ${cleanEmail}. Check your inbox and click the confirmation link to sign in.`
          );
          showToast("Check your email to confirm signup ✓");
          setMode("signin");
        } else {
          showToast("Account created ✓");
        }
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    }
  };

  const handleGoogleAuth = async () => {
    setServerError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      showToast("Signed in with Google ✓");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Google sign-in failed."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const onSaveProfile = async (values: ProfileFormValues) => {
    if (!user) return;
    try {
      await updateUserProfileInfo(user.uid, {
        displayName: values.displayName.trim(),
        savedAddress: {
          address: values.address.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
        },
      });
      await refreshProfile();
      showToast("Account details saved ✓");
    } catch {
      showToast("Could not update profile.");
    }
  };

  if (loading) {
    return (
      <main>
        <header className="ph">
          <span
            className="mut"
            style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
          >
            ACCOUNT
          </span>
          <h1 className="d">Loading...</h1>
        </header>
      </main>
    );
  }

  if (user && profile) {
    return (
      <main>
        <header className="ph">
          <span
            className="mut"
            style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
          >
            PLAYER ACCOUNT
          </span>
          <h1 className="d">Hey, {profile.displayName}</h1>
          <p>
            Signed in with email <b>{profile.email}</b>{" "}
            {user.emailVerified ? (
              <span
                className="pill-badge"
                style={{ background: "#D6FF3F", color: "#0E1116" }}
              >
                Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await resendVerification();
                  showToast("Verification email resent ✓");
                }}
                style={{
                  background: "none",
                  border: 0,
                  textDecoration: "underline",
                  color: "var(--heat)",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Verify email
              </button>
            )}
          </p>
        </header>

        <div className="wrap">
          <div
            className="bar2"
            style={{ padding: "0 0 28px", justifyContent: "space-between" }}
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`ch ${tab === "orders" ? "on" : ""}`}
                onClick={() => setTab("orders")}
              >
                My Orders ({orders.length})
              </button>
              <button
                type="button"
                className={`ch ${tab === "profile" ? "on" : ""}`}
                onClick={() => setTab("profile")}
              >
                Account Information
              </button>
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="ch on"
                  style={{
                    background: "var(--heat)",
                    borderColor: "var(--heat)",
                    color: "#fff",
                  }}
                >
                  Admin Dashboard →
                </Link>
              ) : null}
            </div>

            <button
              type="button"
              className="ch"
              onClick={async () => {
                await logout();
                showToast("Signed out");
              }}
            >
              Sign out
            </button>
          </div>

          {tab === "orders" ? (
            <div style={{ display: "grid", gap: 24 }}>
              {ordersLoading ? (
                <div className="box">Loading your orders...</div>
              ) : orders.length === 0 ? (
                <div className="box">
                  <h2 className="d" style={{ fontSize: 36 }}>
                    No orders yet
                  </h2>
                  <p className="mut">
                    Once you place an order with {profile.email}, you can track
                    every step from confirmation to delivery here.
                  </p>
                  <Link href="/shop" className="btn">
                    Start shopping
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const activeStepIdx = ORDER_STATUS_FLOW.indexOf(order.status);

                  return (
                    <div key={order.id} className="box">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          flexWrap: "wrap",
                          gap: 16,
                          paddingBottom: 16,
                          borderBottom: "1px solid #e3dfd3",
                        }}
                      >
                        <div>
                          <span className="mut" style={{ fontSize: 13 }}>
                            ORDER {order.orderNumber} ·{" "}
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                          <h3
                            className="d"
                            style={{ fontSize: 32, marginTop: 4 }}
                          >
                            ${order.total} · {order.items.length} item
                            {order.items.length === 1 ? "" : "s"}
                          </h3>
                        </div>
                        <span
                          className="pill-badge"
                          style={{ background: meta.bg, color: meta.color }}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <p className="mut" style={{ margin: "12px 0 16px" }}>
                        {meta.description}
                      </p>

                      {order.status !== "cancelled" ? (
                        <div className="order-steps">
                          {ORDER_STATUS_FLOW.map((step, idx) => {
                            const done = activeStepIdx >= idx;
                            return (
                              <div
                                key={step}
                                className={`order-step ${done ? "done" : ""}`}
                              >
                                <span className="step-dot" />
                                <span>{ORDER_STATUS_META[step].label}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}

                      <div
                        style={{
                          display: "grid",
                          gap: 12,
                          marginTop: 20,
                        }}
                      >
                        {order.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 14,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                              }}
                            >
                              <div
                                style={{
                                  width: 48,
                                  height: 48,
                                  borderRadius: 10,
                                  overflow: "hidden",
                                  position: "relative",
                                  background: "#2D4BFF",
                                  flexShrink: 0,
                                }}
                              >
                                <SmartImage
                                  src={item.imageUrl}
                                  imageIndexOrId={item.imageIndex}
                                  alt={item.name}
                                  width={160}
                                />
                              </div>
                              <div>
                                <b>{item.name}</b>
                                <div className="mut" style={{ fontSize: 13 }}>
                                  Qty {item.quantity} · ${item.price}
                                </div>
                              </div>
                            </div>
                            <b>${item.price * item.quantity}</b>
                          </div>
                        ))}
                      </div>

                      {order.statusHistory?.length > 0 ? (
                        <div
                          style={{
                            marginTop: 18,
                            paddingTop: 14,
                            borderTop: "1px solid #e3dfd3",
                          }}
                        >
                          <b style={{ fontSize: 13 }}>Order timeline</b>
                          <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                            {[...order.statusHistory]
                              .reverse()
                              .map((ev, idx) => (
                                <div
                                  key={`${ev.status}-${idx}`}
                                  className="mut"
                                  style={{ fontSize: 13 }}
                                >
                                  <b>
                                    {ORDER_STATUS_META[ev.status]?.label ||
                                      ev.status}
                                  </b>
                                  {" — "}
                                  {new Date(ev.updatedAt).toLocaleString()}
                                  {ev.note ? ` · ${ev.note}` : ""}
                                </div>
                              ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <form
              className="box"
              style={{ maxWidth: 620 }}
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              noValidate
            >
              <h2 className="d" style={{ fontSize: 36 }}>
                Account Information
              </h2>
              <FieldLabel
                htmlFor="acc-email"
                label="Primary Email (used for validation & orders)"
              />
              <input
                className="fi"
                id="acc-email"
                type="email"
                value={profile.email}
                disabled
                style={{ opacity: 0.7 }}
              />

              <FieldLabel htmlFor="acc-name" label="Full name" required />
              <input
                className={`fi ${profileForm.formState.errors.displayName ? "fi-err" : ""}`}
                id="acc-name"
                type="text"
                {...profileForm.register("displayName", {
                  required: "Full name is required.",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters.",
                  },
                })}
              />
              <FieldError
                message={profileForm.formState.errors.displayName?.message}
              />

              <FieldLabel htmlFor="acc-addr" label="Default delivery address" />
              <input
                className="fi"
                id="acc-addr"
                type="text"
                placeholder="Street, apartment, landmark"
                {...profileForm.register("address")}
              />

              <div className="two-fields">
                <div>
                  <FieldLabel htmlFor="acc-city" label="City" />
                  <input
                    className="fi"
                    id="acc-city"
                    type="text"
                    {...profileForm.register("city")}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="acc-zip" label="Postal code" />
                  <input
                    className="fi"
                    id="acc-zip"
                    type="text"
                    {...profileForm.register("postalCode")}
                  />
                </div>
              </div>

              <MagneticButton
                type="submit"
                className="btn"
                disabled={profileForm.formState.isSubmitting}
                style={{ border: 0, marginTop: 24 }}
              >
                {profileForm.formState.isSubmitting
                  ? "Saving..."
                  : "Save account info"}
              </MagneticButton>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="customer-auth">
      <div className="customer-auth-layout">
        <aside className="customer-auth-story" aria-label="Yoza Impex customer account benefits">
          <Image src="/hero-all-sports.jpg" alt="" fill sizes="(max-width: 760px) 100vw, 54vw" />
          <div className="customer-auth-story-copy">
            <p className="customer-auth-kicker">YOZA IMPEX / PLAYER ACCOUNT</p>
            <p className="d customer-auth-slogan">Stay in<br />the game.</p>
            <p>Track your orders, manage delivery details, and review your gear.</p>
            <Link href="/shop">Explore the store <span aria-hidden="true">↗</span></Link>
          </div>
        </aside>
        <section className="customer-auth-panel" aria-labelledby="customer-auth-title">
          <header className="customer-auth-header">
            <p className="customer-auth-kicker">Customer account</p>
            <h1 id="customer-auth-title">{mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back"}</h1>
            <p>{mode === "signup" ? "Create an account to keep your orders and delivery details in one place." : mode === "reset" ? "Enter your email and we’ll send you a password reset link." : "Sign in to manage your orders and account details."}</p>
          </header>
          {mode !== "reset" && <div className="customer-auth-modes" role="group" aria-label="Account action">
          <button
            type="button"
            aria-pressed={mode === "signin"}
            onClick={() => {
              setMode("signin");
              setServerError("");
              authForm.clearErrors();
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            aria-pressed={mode === "signup"}
            onClick={() => {
              setMode("signup");
              setServerError("");
              authForm.clearErrors();
            }}
          >
            Create account
          </button>
          </div>}

        <form
          className="customer-auth-form"
          id="lf"
          onSubmit={authForm.handleSubmit(onSubmitAuth)}
          noValidate
        >
          {infoBanner ? (
            <div className="note" role="status">
              {infoBanner}
            </div>
          ) : null}

          {serverError ? (
            <div className="err-banner" role="alert">
              {serverError}
            </div>
          ) : (
            <Suspense fallback={null}>
              <LoginQueryError />
            </Suspense>
          )}

          {mode !== "reset" ? (
            <>
              <button
                type="button"
                className="btn-google"
                disabled={googleLoading}
                onClick={handleGoogleAuth}
              >
                <GoogleIcon />
                <span>
                  {googleLoading
                    ? "Connecting to Google..."
                    : mode === "signup"
                      ? "Sign up with Google"
                      : "Sign in with Google"}
                </span>
              </button>
              <div className="divider-or">OR WITH EMAIL</div>
            </>
          ) : null}

          {mode === "signup" ? (
            <div id="nmw">
              <FieldLabel htmlFor="nm" label="Full name" required />
              <input
                className={`fi ${authForm.formState.errors.name ? "fi-err" : ""}`}
                id="nm"
                type="text"
                autoComplete="name"
                {...authForm.register("name", {
                  required:
                    mode === "signup" ? "Full name is required." : false,
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters.",
                  },
                })}
              />
              <FieldError message={authForm.formState.errors.name?.message} />
            </div>
          ) : null}

          <FieldLabel htmlFor="le" label="Email address" required />
          <input
            className={`fi ${authForm.formState.errors.email ? "fi-err" : ""}`}
            id="le"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...authForm.register("email", {
              required: "Email address is required.",
              pattern: {
                value: EMAIL_PATTERN,
                message: "Enter a valid email address.",
              },
            })}
          />
          <FieldError message={authForm.formState.errors.email?.message} />

          {mode !== "reset" ? (
            <>
              <FieldLabel htmlFor="lp" label="Password" required />
              <input
                className={`fi ${authForm.formState.errors.password ? "fi-err" : ""}`}
                id="lp"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                {...authForm.register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters.",
                  },
                })}
              />
              <FieldError
                message={authForm.formState.errors.password?.message}
              />
            </>
          ) : null}

          <button type="submit" className="customer-auth-submit" disabled={authForm.formState.isSubmitting}>
            {authForm.formState.isSubmitting
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
          </button>

          <div className="customer-auth-foot">
            {mode !== "reset" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("reset");
                  setServerError("");
                  authForm.clearErrors();
                }}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  textDecoration: "underline",
                  cursor: "pointer",
                  color: "var(--mut)",
                }}
              >
                Forgot password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("signin")}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  textDecoration: "underline",
                  cursor: "pointer",
                  color: "var(--mut)",
                }}
              >
                Back to sign in
              </button>
            )}
            <Link
              href="/adminlogin"
              className="mut"
              style={{ textDecoration: "underline" }}
            >
              Admin login →
            </Link>
          </div>
        </form>
        </section>
      </div>
    </main>
  );
}
