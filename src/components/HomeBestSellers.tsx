"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useMemo, useState } from "react";
import { FeaturedDropCard } from "@/components/FeaturedDropCard";
import { MagneticLink } from "@/components/MotionPrimitives";
import type { StoreProduct } from "@/types/store";

const BEST_TABS = [
  "All",
  "Football",
  "Running",
  "Training",
  "Cricket",
] as const;

const ease = [0.16, 1, 0.3, 1] as const;

export function HomeBestSellers({ products }: { products: StoreProduct[] }) {
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<string>("All");

  const filtered = useMemo(
    () =>
      products
        .filter((p) => activeTab === "All" || p.category === activeTab)
        .slice(0, 8),
    [products, activeTab]
  );

  return (
    <section
      className="best-sellers-sec"
      id="bs"
      aria-labelledby="best-sellers-title"
    >
      <motion.div
        className="best-sellers-head"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: reduced ? 0 : 0.55, ease }}
      >
        <div>
          <h2 id="best-sellers-title" className="d best-sellers-title">
            Best sellers
          </h2>
          <p className="best-sellers-lede mut">
            Top picks by sport — find your gear and enquire to order directly.
          </p>
        </div>
      </motion.div>

      <div
        className="best-sellers-tabs"
        role="tablist"
        aria-label="Filter best sellers by sport"
      >
        {BEST_TABS.map((tab) => {
          const selected = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`best-tab-${tab.replace(/\s+/g, "-").toLowerCase()}`}
              aria-selected={selected}
              aria-controls="best-sellers-panel"
              className={`best-sellers-tab ${selected ? "on" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {selected ? (
                <motion.span
                  layoutId="bestSellerTabPill"
                  className="best-sellers-tab-pill"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                />
              ) : null}
              <span className="best-sellers-tab-text">{tab}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          id="best-sellers-panel"
          role="tabpanel"
          aria-labelledby={`best-tab-${activeTab.replace(/\s+/g, "-").toLowerCase()}`}
          className="best-sellers-panel"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: reduced ? 0 : 0.4, ease }}
        >
          {filtered.length > 0 ? (
            <ul className="best-sellers-grid">
              {filtered.map((product, index) => (
                <motion.li
                  key={product.id}
                  initial={reduced ? false : { opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.48,
                    delay: reduced ? 0 : index * 0.06,
                    ease,
                  }}
                >
                  <FeaturedDropCard product={product} />
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="best-sellers-empty mut">
              No products in this category yet. Try another sport or browse the
              full shop.
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      <motion.div
        className="best-sellers-cta"
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.1 }}
      >
        <MagneticLink href="/shop" className="btn ghost">
          View all products
        </MagneticLink>
      </motion.div>
    </section>
  );
}