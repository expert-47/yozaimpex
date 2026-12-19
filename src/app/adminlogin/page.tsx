"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { BrandLogo } from "@/components/BrandLogo";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

interface AdminLoginValues {
  email: string;
  password: string;
}

const CAPABILITIES = [
  {
    code: "01",
    title: "Order Pipeline",
    desc: "Confirm, pack, dispatch, deliver, and complete every order.",
  },
  {
    code: "02",
    title: "Catalog & Storage",
    desc: "Full CRUD for products, categories, pricing, and media uploads.",
  },
  {
    code: "03",
    title: "Rich-Text Journal",
    desc: "Publish editorial articles with visual formatting and SEO tags.",
  },
  {
    code: "04",
    title: "Users & SEO Engine",
    desc: "Inspect customer accounts, order histories, and page metadata.",
  },
];

function AdminQueryError() {
  const params = useSearchParams();
  const errParam = params.get("error");
  if (!errParam) return null;
  const msg =
    errParam === "not_admin"
      ? "Access denied: this account does not have admin privileges."
      : errParam;
  return (
    <div className="err-banner" role="alert">
      {msg}
    </div>
  );
}

export default function AdminLoginPage() {
  const { user, profile, isAdmin, loading, signInAdmin, logout } = useAuth();
  const { showToast } = useStore();
  const router = useRouter();

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!loading && user && isAdmin) {
      router.replace("/admin");
    }
  }, [loading, user, isAdmin, router]);

  const onSubmit = async (values: AdminLoginValues) => {
    setServerError("");
    try {
      await signInAdmin(values.email.trim().toLowerCase(), values.password);
      showToast("Admin session active ✓");
      router.push("/admin");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not sign in as admin."
      );
    }
  };

  return (
    <div className="adm-login-shell">
      <aside className="adm-login-brand">
        <div className="adm-login-orb" aria-hidden="true" />
        <div className="adm-login-grid-bg" aria-hidden="true" />

        <div className="adm-login-brand-top">
          <Link href="/" style={{ display: "inline-flex" }}>
            <BrandLogo variant="dark" size="md" />
          </Link>
          <span className="adm-status-pill">
            <span className="adm-pulse-dot" />
            CONTROL ROOM
          </span>
        </div>

        <div className="adm-login-hero">
          <span className="adm-eyebrow">ADMINISTRATION DECK</span>
          <h1 className="d">
            Command
            <br />
            the drop.
          </h1>
          <p>
            Centralized operations for Yozaimpex orders, storefront inventory,
            customer accounts, journal publishing, and page SEO.
          </p>

          <div className="adm-cap-grid">
            {CAPABILITIES.map((cap) => (
              <div key={cap.code} className="adm-cap-card">
                <span className="adm-cap-num">{cap.code}</span>
                <b>{cap.title}</b>
                <span>{cap.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="adm-login-brand-foot">
          <Link href="/" className="adm-back-link">
            ← Return to storefront
          </Link>
          <span style={{ opacity: 0.6 }}>Yozaimpex Operations</span>
        </div>
      </aside>

      <section className="adm-login-panel">
        <div className="adm-login-card-wrap">
          {!loading && user && profile && !isAdmin ? (
            <div className="note" style={{ marginBottom: 20 }}>
              Signed in as customer <b>{profile.email}</b>.{" "}
              <button
                type="button"
                onClick={() => void logout()}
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
                Sign out
              </button>{" "}
              to switch to an administrator account.
            </div>
          ) : null}

          <form
            className="adm-login-card"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="adm-login-card-head">
              <span className="adm-eyebrow-dark">SECURE ACCESS</span>
              <h2 className="d">Admin Sign In</h2>
              <p className="mut">
                Enter your administrator credentials to unlock the dashboard.
              </p>
            </div>

            {serverError ? (
              <div className="err-banner" role="alert">
                {serverError}
              </div>
            ) : (
              <Suspense fallback={null}>
                <AdminQueryError />
              </Suspense>
            )}

            <FieldLabel htmlFor="adm-email" label="Admin email" required />
            <input
              className={`fi ${errors.email ? "fi-err" : ""}`}
              id="adm-email"
              type="email"
              autoComplete="username"
              placeholder="abc@gmail.com"
              {...register("email", {
                required: "Admin email is required.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              })}
            />
            <FieldError message={errors.email?.message} />

            <FieldLabel htmlFor="adm-pass" label="Password" required />
            <div className="pw-field">
              <input
                className={`fi ${errors.password ? "fi-err" : ""}`}
                id="adm-pass"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••••••"
                style={{ paddingRight: 76 }}
                {...register("password", {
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
            <FieldError message={errors.password?.message} />

            <MagneticButton
              type="submit"
              className="btn"
              disabled={isSubmitting}
              style={{
                border: 0,
                width: "100%",
                justifyContent: "center",
                marginTop: 26,
                background: "var(--heat)",
                color: "#fff",
              }}
            >
              {isSubmitting ? "Verifying session..." : "Enter Control Room →"}
            </MagneticButton>

            <div className="adm-login-card-foot">
              <span className="mut">Customer account?</span>
              <Link href="/login" style={{ fontWeight: 700, color: "var(--heat)" }}>
                Player Sign In →
              </Link>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
