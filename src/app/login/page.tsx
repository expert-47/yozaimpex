"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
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

interface ProfileFormValues {
  displayName: string;
  address: string;
  city: string;
  postalCode: string;
}

interface SignInFormValues {
  email: string;
  password: string;
}

interface SignUpFormValues {
  name: string;
  email: string;
  password: string;
}

interface ForgotFormValues {
  email: string;
}

interface NewPasswordFormValues {
  password: string;
  confirmPassword: string;
}

type AuthMode = "signin" | "signup" | "forgot";

function LoginQueryError() {
  const params = useSearchParams();
  const errParam = params.get("error");
  if (!errParam) return null;
  const msg =
    errParam === "account_suspended"
      ? "This account has been suspended. Please contact support."
      : errParam === "access_denied"
        ? "Google sign-in was cancelled. You can try again when you’re ready."
        : errParam === "oauth_failed"
          ? "We couldn’t finish signing you in. Please try again."
          : errParam === "missing_code"
            ? "This sign-in link is invalid or has expired."
            : "We couldn’t complete sign-in. Please try again.";
  return (
    <div className="err-banner" role="alert">
      {msg}
    </div>
  );
}

function CustomerAuthScreen() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    profile,
    loading,
    isAdmin,
    signInUser,
    registerUser,
    signInWithGoogle,
    sendResetEmail,
    updatePassword,
    resendVerification,
    resendSignupConfirmation,
    refreshProfile,
    logout,
  } = useAuth();
  const { showToast } = useStore();

  const [serverError, setServerError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resendSignupLoading, setResendSignupLoading] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(() =>
    searchParams.get("mode") === "signup" ? "signup" : "signin"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [signupPendingEmail, setSignupPendingEmail] = useState("");
  const recoveryMode = searchParams.get("recovery") === "1";

  const signInForm = useForm<SignInFormValues>({
    defaultValues: { email: "", password: "" },
  });
  const signUpForm = useForm<SignUpFormValues>({
    defaultValues: { name: "", email: "", password: "" },
  });
  const forgotForm = useForm<ForgotFormValues>({
    defaultValues: { email: "" },
  });
  const newPasswordForm = useForm<NewPasswordFormValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  // Account dashboard state
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [ordersFetchedFor, setOrdersFetchedFor] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "profile">("orders");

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
    if (searchParams.get("verified") !== "1" || !user) return;
    showToast("Email verified — welcome to Yoza Impex ✓");
    router.replace("/login");
  }, [searchParams, user, showToast, router]);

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

  const handleGoogleAuth = async () => {
    setServerError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Google sign-in failed."
      );
      setGoogleLoading(false);
    }
  };

  const switchAuthMode = (mode: AuthMode) => {
    setServerError("");
    setSignupPendingEmail("");
    setAuthMode(mode);
  };

  const onSignIn = async (values: SignInFormValues) => {
    setServerError("");
    try {
      await signInUser(values.email.trim().toLowerCase(), values.password);
      showToast("Welcome back ✓");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not sign in."
      );
    }
  };

  const onSignUp = async (values: SignUpFormValues) => {
    setServerError("");
    const email = values.email.trim().toLowerCase();
    try {
      const result = await registerUser(
        values.name.trim(),
        email,
        values.password
      );
      if (result.needsEmailConfirmation) {
        setSignupPendingEmail(email);
        signUpForm.reset({ name: "", email: "", password: "" });
        showToast("Check your inbox to verify your email ✓");
      } else {
        showToast("Account created ✓");
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not create account."
      );
    }
  };

  const onForgotPassword = async (values: ForgotFormValues) => {
    setServerError("");
    try {
      await sendResetEmail(values.email.trim().toLowerCase());
      showToast("Password reset link sent ✓");
      switchAuthMode("signin");
      signInForm.setValue("email", values.email.trim().toLowerCase());
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not send reset email."
      );
    }
  };

  const onSetNewPassword = async (values: NewPasswordFormValues) => {
    setServerError("");
    try {
      await updatePassword(values.password);
      newPasswordForm.reset();
      await refreshProfile();
      router.replace("/login");
      showToast("Password updated ✓");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not update password."
      );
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

  if (user && profile && !recoveryMode) {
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

  const authTitle =
    recoveryMode && user
      ? "Choose a new password"
      : authMode === "signup"
        ? "Create your account"
        : authMode === "forgot"
          ? "Reset your password"
          : "Sign in to your account";

  const authSubtitle =
    recoveryMode && user
      ? "Enter a new password for your Yoza Impex player account."
      : authMode === "signup"
        ? "Register with your name and email, or continue with Google."
        : authMode === "forgot"
          ? "We’ll email you a link to choose a new password."
          : "Use your email and password, or continue with Google.";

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
            <h1 id="customer-auth-title">{authTitle}</h1>
            <p>{authSubtitle}</p>
          </header>
          <div className="customer-auth-form">
            {serverError ? (
              <div className="err-banner" role="alert">
                {serverError}
              </div>
            ) : (
              <Suspense fallback={null}>
                <LoginQueryError />
              </Suspense>
            )}

            {signupPendingEmail ? (
              <div className="note" role="status">
                We sent a verification link to <b>{signupPendingEmail}</b>.
                Confirm your email, then sign in.{" "}
                <button
                  type="button"
                  disabled={resendSignupLoading}
                  onClick={async () => {
                    setServerError("");
                    setResendSignupLoading(true);
                    try {
                      await resendSignupConfirmation(signupPendingEmail);
                      showToast("Verification email resent ✓");
                    } catch (err) {
                      setServerError(
                        err instanceof Error
                          ? err.message
                          : "Could not resend verification email."
                      );
                    } finally {
                      setResendSignupLoading(false);
                    }
                  }}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    fontWeight: 700,
                    textDecoration: "underline",
                    cursor: resendSignupLoading ? "wait" : "pointer",
                    color: "inherit",
                  }}
                >
                  {resendSignupLoading ? "Sending…" : "Resend email"}
                </button>
                {" · "}
                <button
                  type="button"
                  onClick={() => setSignupPendingEmail("")}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    fontWeight: 700,
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: "inherit",
                  }}
                >
                  Dismiss
                </button>
              </div>
            ) : null}

            {recoveryMode && !user ? (
              <div className="err-banner" role="alert">
                This password reset link is invalid or expired. Use{" "}
                <button
                  type="button"
                  onClick={() => switchAuthMode("forgot")}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    fontWeight: 700,
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: "inherit",
                  }}
                >
                  Forgot password
                </button>{" "}
                on the sign-in form to request a new one.
              </div>
            ) : null}

            {recoveryMode && user ? (
              <form onSubmit={newPasswordForm.handleSubmit(onSetNewPassword)} noValidate>
                <FieldLabel htmlFor="cust-new-pass" label="New password" required />
                <div className="pw-field">
                  <input
                    className={`fi ${newPasswordForm.formState.errors.password ? "fi-err" : ""}`}
                    id="cust-new-pass"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    style={{ paddingRight: 76 }}
                    {...newPasswordForm.register("password", {
                      required: "Password is required.",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters.",
                      },
                    })}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <FieldError message={newPasswordForm.formState.errors.password?.message} />

                <FieldLabel htmlFor="cust-confirm-pass" label="Confirm password" required />
                <input
                  className={`fi ${newPasswordForm.formState.errors.confirmPassword ? "fi-err" : ""}`}
                  id="cust-confirm-pass"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  {...newPasswordForm.register("confirmPassword", {
                    required: "Please confirm your password.",
                    validate: (value) =>
                      value === newPasswordForm.getValues("password") ||
                      "Passwords do not match.",
                  })}
                />
                <FieldError
                  message={newPasswordForm.formState.errors.confirmPassword?.message}
                />

                <button
                  type="submit"
                  className="customer-auth-submit"
                  disabled={newPasswordForm.formState.isSubmitting}
                >
                  {newPasswordForm.formState.isSubmitting
                    ? "Updating…"
                    : "Update password"}
                </button>
              </form>
            ) : authMode === "forgot" ? (
              <form onSubmit={forgotForm.handleSubmit(onForgotPassword)} noValidate>
                <FieldLabel htmlFor="cust-forgot-email" label="Email" required />
                <input
                  className={`fi ${forgotForm.formState.errors.email ? "fi-err" : ""}`}
                  id="cust-forgot-email"
                  type="email"
                  autoComplete="email"
                  {...forgotForm.register("email", {
                    required: "Email is required.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address.",
                    },
                  })}
                />
                <FieldError message={forgotForm.formState.errors.email?.message} />

                <button
                  type="submit"
                  className="customer-auth-submit"
                  disabled={forgotForm.formState.isSubmitting}
                >
                  {forgotForm.formState.isSubmitting ? "Sending…" : "Send reset link"}
                </button>

                <div className="customer-auth-foot">
                  <button
                    type="button"
                    className="mut"
                    onClick={() => switchAuthMode("signin")}
                    style={{
                      background: "none",
                      border: 0,
                      padding: 0,
                      fontWeight: 700,
                      cursor: "pointer",
                      color: "inherit",
                      textDecoration: "underline",
                    }}
                  >
                    Back to sign in
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="customer-auth-modes" role="group" aria-label="Account action">
                  <button
                    type="button"
                    aria-pressed={authMode === "signin"}
                    onClick={() => switchAuthMode("signin")}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    aria-pressed={authMode === "signup"}
                    onClick={() => switchAuthMode("signup")}
                  >
                    Sign up
                  </button>
                </div>

                {authMode === "signin" ? (
                  <form onSubmit={signInForm.handleSubmit(onSignIn)} noValidate>
                    <FieldLabel htmlFor="cust-email" label="Email" required />
                    <input
                      className={`fi ${signInForm.formState.errors.email ? "fi-err" : ""}`}
                      id="cust-email"
                      type="email"
                      autoComplete="email"
                      {...signInForm.register("email", {
                        required: "Email is required.",
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: "Enter a valid email address.",
                        },
                      })}
                    />
                    <FieldError message={signInForm.formState.errors.email?.message} />

                    <FieldLabel htmlFor="cust-pass" label="Password" required />
                    <div className="pw-field">
                      <input
                        className={`fi ${signInForm.formState.errors.password ? "fi-err" : ""}`}
                        id="cust-pass"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        style={{ paddingRight: 76 }}
                        {...signInForm.register("password", {
                          required: "Password is required.",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters.",
                          },
                        })}
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <FieldError message={signInForm.formState.errors.password?.message} />

                    <div style={{ marginTop: 10, textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => switchAuthMode("forgot")}
                        style={{
                          background: "none",
                          border: 0,
                          padding: 0,
                          fontWeight: 700,
                          fontSize: ".875rem",
                          cursor: "pointer",
                          color: "var(--heat)",
                          textDecoration: "underline",
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="customer-auth-submit"
                      disabled={signInForm.formState.isSubmitting}
                    >
                      {signInForm.formState.isSubmitting ? "Signing in…" : "Sign in"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={signUpForm.handleSubmit(onSignUp)} noValidate>
                    <FieldLabel htmlFor="cust-name" label="Name" required />
                    <input
                      className={`fi ${signUpForm.formState.errors.name ? "fi-err" : ""}`}
                      id="cust-name"
                      type="text"
                      autoComplete="name"
                      {...signUpForm.register("name", {
                        required: "Name is required.",
                        minLength: {
                          value: 2,
                          message: "Enter your full name.",
                        },
                      })}
                    />
                    <FieldError message={signUpForm.formState.errors.name?.message} />

                    <FieldLabel htmlFor="cust-signup-email" label="Email" required />
                    <input
                      className={`fi ${signUpForm.formState.errors.email ? "fi-err" : ""}`}
                      id="cust-signup-email"
                      type="email"
                      autoComplete="email"
                      {...signUpForm.register("email", {
                        required: "Email is required.",
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: "Enter a valid email address.",
                        },
                      })}
                    />
                    <FieldError message={signUpForm.formState.errors.email?.message} />

                    <FieldLabel htmlFor="cust-signup-pass" label="Password" required />
                    <div className="pw-field">
                      <input
                        className={`fi ${signUpForm.formState.errors.password ? "fi-err" : ""}`}
                        id="cust-signup-pass"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        style={{ paddingRight: 76 }}
                        {...signUpForm.register("password", {
                          required: "Password is required.",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters.",
                          },
                        })}
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <FieldError message={signUpForm.formState.errors.password?.message} />

                    <button
                      type="submit"
                      className="customer-auth-submit"
                      disabled={signUpForm.formState.isSubmitting}
                    >
                      {signUpForm.formState.isSubmitting ? "Creating account…" : "Create account"}
                    </button>
                  </form>
                )}

                <div className="divider-or" aria-hidden="true">
                  OR
                </div>

                <button
                  type="button"
                  className="btn-google"
                  disabled={googleLoading}
                  onClick={handleGoogleAuth}
                >
                  <GoogleIcon />
                  <span>
                    {googleLoading ? "Connecting to Google…" : "Continue with Google"}
                  </span>
                </button>
              </>
            )}

            {!recoveryMode && authMode !== "forgot" ? (
              <div className="customer-auth-foot">
                <Link href="/privacy" className="mut">
                  Privacy policy
                </Link>
                <Link href="/terms" className="mut">
                  Terms &amp; conditions
                </Link>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="customer-auth">
          <div
            className="customer-auth-layout"
            style={{ padding: 40, textAlign: "center" }}
          >
            Loading account…
          </div>
        </main>
      }
    >
      <CustomerAuthScreen />
    </Suspense>
  );
}
