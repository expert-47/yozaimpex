"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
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
  { href: "/login", label: "Account" },
];

export function Navbar() {
  const { count } = useStore();
  const { isAdmin } = useAuth();
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const lastY = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isAdminRoute = pathname?.startsWith("/admin");

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (menuOpen) {
      lastY.current = latest;
      return;
    }
    const shouldHide = latest > lastY.current && latest > 200;
    if (shouldHide !== hidden) {
      setHidden(shouldHide);
    }
    lastY.current = latest;
  });

  if (isAdminRoute) {
    return null;
  }

  return (
    <>
      <motion.nav
        id="nv"
        className="nv"
        animate={reduced ? undefined : { y: hidden ? "-120%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <Link href="/" onClick={() => setMenuOpen(false)}>
          <BrandLogo variant="adaptive" size="md" />
        </Link>

        <div className="nv-links">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          {isAdmin ? <Link href="/admin">Admin</Link> : null}
          <Link href="/cart">Cart ({count})</Link>
        </div>

        <div className="nv-mobile">
          <Link href="/cart" onClick={() => setMenuOpen(false)}>
            Cart ({count})
          </Link>
          <button
            type="button"
            className="nv-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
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
      </motion.nav>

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
              className="nv-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={reduced ? { opacity: 1 } : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="nv-sidebar-head">
                <Link href="/" onClick={() => setMenuOpen(false)}>
                  <BrandLogo variant="dark" size="sm" />
                </Link>
                <button
                  type="button"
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
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`d ${pathname === item.href ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className={`d ${pathname === "/admin" ? "active" : ""}`}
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
