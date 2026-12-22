"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { SocialLinks } from "@/components/SocialIcons";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blogs" },
  { href: "/login", label: "Account" },
];

const PRIMARY_LINKS = NAV_LINKS.filter(({ href }) => href !== "/login");

function NavIcon({ kind }: { kind: "bag" | "account" }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "bag" ? <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></> : <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>}
  </svg>;
}

export function Navbar() {
  const { count } = useStore();
  const { user, profile, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));
  const accountHref = user ? "/profile" : "/login";
  const accountLabel = user ? "Profile" : "Account";
  const navLinks = user
    ? NAV_LINKS.map((item) =>
        item.href === "/login" ? { ...item, href: "/profile", label: "Profile" } : item
      )
    : NAV_LINKS;
  const [menuOpen, setMenuOpen] = useState(false);
  const drawer = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const trigger = menuToggle.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if (e.key !== "Tab") return;
      const items = drawer.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 901px)");
    const onResize = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
      if (!desktop.matches) trigger?.focus();
    };
  }, [menuOpen]);

  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return null;
  }

  return (
    <>
      <nav id="nv" className="nv" aria-label="Main navigation">
        <Link href="/" className="nv-brand" aria-label="Yoza Impex home" onClick={() => setMenuOpen(false)}>
          <BrandLogo variant="adaptive" size="sm" />
        </Link>

        <div className="nv-links">
          {PRIMARY_LINKS.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? (pathname === item.href ? "page" : "location") : undefined}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="nv-actions">
          {isAdmin ? <Link className="nv-account" href="/admin">Admin</Link> : null}
          <Link
            className="nv-account"
            href={accountHref}
            aria-current={pathname === accountHref ? "page" : undefined}
          >
            {profile?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element -- customer photos are plain, unoptimized URLs
              <img src={profile.photoURL} alt="" className="nv-avatar" />
            ) : (
              <NavIcon kind="account" />
            )}
            {accountLabel}
          </Link>
          <Link className="nv-cart" href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setMenuOpen(false)}>
            <NavIcon kind="bag" /><span className="nv-cart-label">Cart</span><span className="nv-cart-count">{count}</span>
          </Link>
          <button
            type="button"
            ref={menuToggle}
            className="nv-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "nv-drawer" : undefined}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="7" x2="21" y2="7" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="17" x2="21" y2="17" />
            </svg>
            <span>Menu</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.div
              className="nv-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              ref={drawer}
              id="nv-drawer"
              className="nv-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={reduced ? { opacity: 1 } : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: reduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="nv-sidebar-head">
                <Link href="/" onClick={() => setMenuOpen(false)}>
                  <BrandLogo variant="dark" size="sm" />
                </Link>
                <button
                  type="button"
                  ref={closeButton}
                  className="nv-close"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="nv-drawer-list">
                <Link
                  href="/"
                  className={`d ${pathname === "/" ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </Link>
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`d ${isCurrent(item.href) ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className={`d ${pathname?.startsWith("/admin") ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    Admin
                  </Link>
                ) : null}
                <Link
                  href="/cart"
                  className={`d ${pathname === "/cart" ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Cart ({count})
                </Link>
              </div>

              <div className="nv-sidebar-foot">
                <div className="nv-sidebar-meta">
                  <Link href="/contact" onClick={() => setMenuOpen(false)}>
                    Contact us
                  </Link>
                  <Link href="/faq" onClick={() => setMenuOpen(false)}>
                    FAQ &amp; Size guide
                  </Link>
                </div>
                <SocialLinks />
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
