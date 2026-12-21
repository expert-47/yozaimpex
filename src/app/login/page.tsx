"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import {
  FieldError,
  FieldLabel,
  GoogleIcon,
} from "@/components/FormPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { describeAuthRedirectError } from "@/lib/auth-errors";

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

interface RedirectErrorInfo {
  error: string | null;
  errorCode: string | null;
  errorDescription: string | null;
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** Parse `#error=…&error_code=…&error_description=…` (Supabase implicit-flow errors). */
function parseAuthFragment(hash: string): RedirectErrorInfo | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  const frag = new URLSearchParams(raw);
  if (!frag.get("error") && !frag.get("error_code")) return null;
  return {
    error: frag.get("error"),
    errorCode: frag.get("error_code"),
    errorDescription: frag.get("error_description"),
  };
}

/**
 * Supabase Auth reports failed email links two ways: PKCE flows put
 * error/error_code/error_description in the query string (forwarded by
 * /auth/callback), implicit flows put them in the URL fragment, which the
 * browser re-attaches across redirects — the server never sees it. Read both
 * and prefer the fragment when present.
 */
function LoginQueryError() {
  const params = useSearchParams();
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => ""
  );

  const info: RedirectErrorInfo = parseAuthFragment(hash) ?? {
    error: params.get("error"),
    errorCode: params.get("error_code"),
    errorDescription: params.get("error_description"),
  };

  if (!info.error && !info.errorCode) return null;

  const msg = describeAuthRedirectError(
    info.error,
    info.errorCode,
    info.errorDescription
  );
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
    signInUser,
    registerUser,
    signInWithGoogle,
    sendResetEmail,
    updatePassword,
    resendSignupConfirmation,
    refreshProfile,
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

  // Signed-in customers belong on /profile — except in recovery mode, where
  // they must stay here to choose a new password.
  const signedIn = !loading && Boolean(user) && !recoveryMode;

  useEffect(() => {
    if (signedIn) router.replace("/profile");
  }, [signedIn, router]);

  useEffect(() => {
    if (searchParams.get("verified") !== "1" || !user) return;
    showToast("Email verified — welcome to Yoza Impex ✓");
    router.replace("/profile");
  }, [searchParams, user, showToast, router]);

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
      router.replace("/profile");
      showToast("Password updated ✓");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not update password."
      );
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

  // Signed-in customers are sent to /profile; this placeholder covers the
  // moment before the redirect (recovery mode stays on this page instead).
  if (user && profile && !recoveryMode) {
    return (
      <main className="customer-auth">
        <div className="customer-auth-layout">
          <aside className="customer-auth-story" aria-hidden="true">
            <Image src="/hero-all-sports.jpg" alt="" fill sizes="(max-width: 760px) 100vw, 54vw" />
            <div className="customer-auth-story-copy">
              <p className="customer-auth-kicker">YOZA IMPEX / PLAYER ACCOUNT</p>
              <p className="d customer-auth-slogan">Stay in<br />the game.</p>
            </div>
          </aside>
          <section className="customer-auth-panel" aria-live="polite">
            <header className="customer-auth-header">
              <p className="customer-auth-kicker">Customer account</p>
              <h1>Taking you to your profile…</h1>
              <p>Your orders and account details live on your profile page.</p>
            </header>
          </section>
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
