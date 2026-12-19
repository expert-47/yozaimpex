"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import Link from "next/link";
import { SmartImage } from "@/components/MotionPrimitives";
import type { CategoryDoc } from "@/types/store";

export function StoreScrollProgress() {
  const { scrollYProgress } = useScroll();
  return <motion.div aria-hidden className="store-scroll-progress" style={{ scaleX: scrollYProgress }} />;
}

export function SportLookbook({ categories }: { categories: CategoryDoc[] }) {
  const track = useRef<HTMLDivElement>(null);
  if (!categories.length) return null;
  function move(direction: number) {
    const row = track.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return (
    <section className="sport-lookbook" aria-labelledby="lookbook-title">
      <header className="editorial-heading">
        <div><p className="editorial-kicker">02 / The field guide</p><h2 id="lookbook-title">Find your arena.</h2></div>
        <div className="lookbook-controls">
          <button type="button" aria-label="Previous sport" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label="Next sport" onClick={() => move(1)}>→</button>
        </div>
      </header>
      <div className="lookbook-track" ref={track}>
        {categories.map((category, index) => (
          <Link key={category.id} className="lookbook-card" href={`/shop?cat=${encodeURIComponent(category.name)}`}>
            <SmartImage key={category.imageUrl} src={category.imageUrl} imageIndexOrId={category.imageIndex} width={900} />
            <span className="lookbook-number">0{index + 1} / SPORT</span>
            <span className="lookbook-name">{category.name}<span aria-hidden>↗</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
