"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { SmartImage } from "@/components/MotionPrimitives";
import { PageSeoSync } from "@/components/PageSeoSync";
import { COLLECTIONS } from "@/data/catalog";

const MotionLink = motion.create(Link);

export default function CollectionsPage() {
  const reduced = useReducedMotion();

  return (
    <main>
      <PageSeoSync pageKey="collections" />
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          CURATED EDITS
        </span>
        <h1 className="d">Collections</h1>
        <p>Hand-picked edits for every game and every season.</p>
      </header>

      <div className="tiles" id="cl">
        {COLLECTIONS.map((col, idx) => (
          <MotionLink
            key={col.title}
            href={col.category === "All" ? "/shop" : `/shop?cat=${col.category}`}
            className="tl"
            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
              delay: reduced ? 0 : idx * 0.08,
            }}
          >
            <SmartImage
              imageIndexOrId={col.imageIndex}
              alt={col.title}
              width={900}
            />
            <span style={{ fontSize: 13, opacity: 0.85 }}>
              {col.count} ITEMS
            </span>
            <span className="d">{col.title}</span>
            <b style={{ color: "#D6FF3F", marginTop: 8 }}>Shop collection →</b>
          </MotionLink>
        ))}
      </div>
    </main>
  );
}
