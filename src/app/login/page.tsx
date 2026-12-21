"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { GoogleIcon } from "@/components/FormPrimitives";
import { useAuth } from "@/context/AuthContext";

function LoginQueryError() {
  const params = useSearchParams();
  const errParam = params.get("error");
  if (!errParam) return null;
  const msg = errParam === "account_suspended"
    ? "This account has been suspended. Please contact support."
    : errParam === "access_denied"
      ? "Google sign-in was cancelled. You can try again when you’re ready."
      : "We couldn’t complete Google sign-in. Please try again.";
  return (
    <div className="err-banner" role="alert">
      {msg}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, signInWithGoogle } = useAuth();

  const [serverError, setServerError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const signedIn = !loading && Boolean(user);

  // Signed-in customers belong on /profile — never show the sign-in form again.
  useEffect(() => {
    if (signedIn) router.replace("/profile");
  }, [signedIn, router]);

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

  if (loading || signedIn) {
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
              <h1>{loading ? "One moment…" : "Taking you to your profile…"}</h1>
              <p>
                {loading
                  ? "Checking your session."
                  : "Your orders and account details live on your profile page."}
              </p>
            </header>
          </section>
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
            <h1 id="customer-auth-title">Sign in or create an account</h1>
            <p>Continue with Google to manage your orders and delivery details. If you’re new here, we’ll create your Yoza Impex account when you sign in.</p>
          </header>
          <div className="customer-auth-form">
            {serverError ? <div className="err-banner" role="alert">{serverError}</div> : <Suspense fallback={null}><LoginQueryError /></Suspense>}
            <button type="button" className="btn-google" disabled={googleLoading} onClick={handleGoogleAuth}>
              <GoogleIcon />
              <span>{googleLoading ? "Connecting to Google…" : "Continue with Google"}</span>
            </button>
            <div className="customer-auth-foot">
              <Link href="/privacy" className="mut">Privacy policy</Link>
              <Link href="/terms" className="mut">Terms &amp; conditions</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
