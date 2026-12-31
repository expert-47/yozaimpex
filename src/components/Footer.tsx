"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { MagneticButton } from "@/components/MotionPrimitives";
import { SocialLinks } from "@/components/SocialIcons";
import {
  categoryPath,
  hasRealAddress,
  hasRealPhone,
  phoneHref,
} from "@/lib/site-config";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { showToast, categories, siteContent } = useStore();
  const { user } = useAuth();
  const pathname = usePathname();
  const accountHref = user ? "/profile" : "/login";
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      showToast("Enter a valid email address.");
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not subscribe.");
      }
      showToast("Thanks for subscribing ✓");
      setEmail("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not subscribe.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="ft">
      <div className="nl">
        <div>
          <h2 className="d">Join the squad</h2>
          <p className="mut">
            Early access to every drop. Get 10% off your first order.
          </p>
        </div>
        <form onSubmit={handleSubscribe}>
          <label htmlFor="fe" style={{ position: "absolute", left: -9999 }}>
            Email
          </label>
          <input
            id="fe"
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <MagneticButton
            type="submit"
            className="btn"
            style={{ border: 0 }}
            disabled={subscribing}
          >
            {subscribing ? "…" : "Subscribe"}
          </MagneticButton>
        </form>
      </div>

      <div className="fg">
        <div>
          <BrandLogo variant="dark" size="lg" />
          <p className="mut" style={{ maxWidth: 320, marginTop: 14 }}>
            {siteContent.tagline}
          </p>
          <SocialLinks />
          <p className="mut" style={{ fontSize: 14, marginTop: 20 }}>
            <a href={`mailto:${siteContent.contactEmail}`}>
              {siteContent.contactEmail}
            </a>
            <br />
            {hasRealPhone(siteContent.contactPhone) ? (
              <>
                <a href={phoneHref(siteContent.contactPhone)}>
                  {siteContent.contactPhone}
                </a>
                <br />
              </>
            ) : null}
            {hasRealAddress(siteContent.contactAddress) ? (
              <>
                {siteContent.contactAddress}
                <br />
              </>
            ) : null}
            {siteContent.contactHours}
          </p>
        </div>

        <div>
          <h3>SHOP</h3>
          <ul>
            <li>
              <Link href="/shop">All products</Link>
            </li>
            {categories
              .filter((c) => c.active)
              .slice(0, 6)
              .map((cat) => (
                <li key={cat.id}>
                  <Link href={categoryPath(cat.slug || cat.name)}>
                    {cat.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>

        <div>
          <h3>HELP</h3>
          <ul>
            <li>
              <Link href="/shipping-returns">Shipping &amp; returns</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
            <li>
              <Link href="/contact">Contact us</Link>
            </li>
            <li>
              <Link href={accountHref}>Track order</Link>
            </li>
            <li>
              <Link href="/faq">Size guide</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>COMPANY</h3>
          <ul>
            <li>
              <Link href="/about">About us</Link>
            </li>
            <li>
              <Link href="/collections">Collections</Link>
            </li>
            <li>
              <Link href="/blog">Journal / Blog</Link>
            </li>
            <li>
              <Link href={accountHref}>My account</Link>
            </li>
            <li>
              <Link href="/cart">Cart</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>LEGAL</h3>
          <ul>
            <li>
              <Link href="/privacy">Privacy policy</Link>
            </li>
            <li>
              <Link href="/terms">Terms &amp; conditions</Link>
            </li>
            <li>
              <Link href="/shipping-returns">Shipping &amp; returns</Link>
            </li>
            <li>
            </li>
          </ul>
          <h3 style={{ marginTop: 24 }}>WE ACCEPT</h3>
          <div className="pay">
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>PAYPAL</span>
            <span>COD</span>
          </div>
        </div>
      </div>

      <div className="fb">
        <span className="mut">© 2026 Yozaimpex. All rights reserved.</span>
        <nav>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping-returns">Returns</Link>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Back to top ↑
          </a>
        </nav>
      </div>
    </footer>
  );
}
