"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FeaturedDropCard } from "@/components/FeaturedDropCard";
import type { StoreProduct } from "@/types/store";

const AUTO_MS = 4200;
const ease = [0.22, 1, 0.36, 1] as const;

type MeasureState = {
  stepPx: number;
  scrollable: number;
  maxStep: number;
};

export function HomeFeaturedDrop({ products }: { products: StoreProduct[] }) {
  const reduced = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [measure, setMeasure] = useState<MeasureState>({
    stepPx: 0,
    scrollable: 0,
    maxStep: 0,
  });
  const [paused, setPaused] = useState(false);
  const x = useMotionValue(0);

  const readMeasure = useCallback((): MeasureState | null => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!viewport || !track || !first) return null;

    const gap =
      Number.parseFloat(getComputedStyle(track).columnGap) ||
      Number.parseFloat(getComputedStyle(track).gap) ||
      16;
    const cardW = first.getBoundingClientRect().width;
    if (cardW < 1) return null;

    const stepPx = cardW + gap;
    const scrollable = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const maxStep =
      scrollable > 4 ? Math.max(0, Math.ceil(scrollable / stepPx)) : 0;

    return { stepPx, scrollable, maxStep };
  }, []);

  const runMeasure = useCallback(() => {
    const next = readMeasure();
    if (next) setMeasure(next);
  }, [readMeasure]);

  useLayoutEffect(() => {
    runMeasure();
    const id = requestAnimationFrame(() => runMeasure());
    const t = window.setTimeout(runMeasure, 120);
    const t2 = window.setTimeout(runMeasure, 450);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [runMeasure, products.length]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const ro = new ResizeObserver(() => runMeasure());
    ro.observe(viewport);
    ro.observe(track);
    window.addEventListener("resize", runMeasure);

    const imgs = track.querySelectorAll("img");
    const onImg = () => runMeasure();
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener("load", onImg, { once: true });
    });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", runMeasure);
    };
  }, [runMeasure, products.length]);

  const hasOverflow = measure.maxStep > 0 && measure.stepPx > 0;
  const slideCount = hasOverflow
    ? measure.maxStep + 1
    : Math.max(products.length, 1);
  const canAuto = products.length > 1 && !reduced;

  const spotlightIndex = hasOverflow
    ? Math.min(index, products.length - 1)
    : index % products.length;

  const go = useCallback(
    (delta: number) => {
      if (products.length <= 1) return;
      setIndex((i) => (i + delta + slideCount) % slideCount);
    },
    [products.length, slideCount]
  );

  useEffect(() => {
    if (!canAuto || paused) return;
    const id = window.setInterval(() => go(1), AUTO_MS);
    return () => clearInterval(id);
  }, [canAuto, paused, go]);

  useEffect(() => {
    setIndex(0);
  }, [products.length]);

  const targetX = hasOverflow
    ? -Math.min(index * measure.stepPx, measure.scrollable)
    : 0;

  useEffect(() => {
    if (reduced) {
      x.set(targetX);
      return;
    }
  }, [reduced, targetX, x]);

  useEffect(() => {
    if (reduced) return;
    const controls = animate(x, targetX, {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [targetX, reduced, x]);

  if (products.length === 0) return null;

  return (
    <section
      id="drop"
      className="featured-drop"
      aria-labelledby="drop-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <motion.div
        className="featured-drop-head"
        initial={reduced ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.5, ease }}
      >
        <h2 id="drop-title" className="d featured-drop-title">
          The drop
        </h2>
        {products.length > 1 ? (
          <div className="featured-drop-arrows" aria-label="Carousel controls">
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => go(-1)}
            >
              ←
            </button>
            <button type="button" aria-label="Next products" onClick={() => go(1)}>
              →
            </button>
          </div>
        ) : null}
      </motion.div>

      <div ref={viewportRef} className="featured-drop-viewport">
        <motion.div
          ref={trackRef}
          className="featured-drop-track"
          style={{ x }}
          role="list"
        >
          {products.map((product, i) => {
            const isSpotlit = !hasOverflow && i === spotlightIndex;
            return (
              <motion.div
                key={product.id}
                className="featured-drop-item"
                role="listitem"
                animate={
                  reduced
                    ? undefined
                    : {
                        scale: isSpotlit ? 1 : hasOverflow ? 1 : 0.94,
                        opacity: isSpotlit ? 1 : hasOverflow ? 1 : 0.78,
                      }
                }
                transition={{
                  duration: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <FeaturedDropCard product={product} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {products.length > 1 ? (
        <div className="featured-drop-progress-wrap" aria-hidden="true">
          <motion.div
            key={`${index}-${paused}`}
            className="featured-drop-progress-bar"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: paused || !canAuto ? 0 : 1 }}
            transition={{
              duration: paused || !canAuto ? 0.2 : AUTO_MS / 1000,
              ease: paused || !canAuto ? "easeOut" : "linear",
            }}
          />
        </div>
      ) : null}

      {slideCount > 1 ? (
        <div className="featured-drop-dots" role="tablist" aria-label="Slide position">
          {Array.from({ length: slideCount }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index % slideCount}
              aria-label={`Show slide ${i + 1} of ${slideCount}`}
              className={i === index % slideCount ? "on" : ""}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}