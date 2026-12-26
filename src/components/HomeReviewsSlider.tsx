"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { TESTIMONIALS } from "@/data/catalog";
import { fetchHomeReviews } from "@/lib/store-service";
import type { ReviewDoc } from "@/types/store";

interface ReviewSlide {
  id: string;
  quote: string;
  author: string;
  rating: number;
  productId?: string;
  productName?: string;
  isReal: boolean;
  createdAt?: string;
}

function Stars({ rating }: { rating: number }) {
  const value = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div className="player-review-stars" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < value ? "on" : ""}>
          ★
        </span>
      ))}
    </div>
  );
}

function mapToSlides(
  reviews: ReviewDoc[],
  productNameById: Map<string, string>
): ReviewSlide[] {
  return reviews.map((r) => ({
    id: r.id,
    quote: r.comment.trim(),
    author: r.userName || "Yoza Impex player",
    rating: r.rating,
    productId: r.productId,
    productName: productNameById.get(r.productId),
    isReal: true,
    createdAt: r.createdAt,
  }));
}

function fallbackSlides(): ReviewSlide[] {
  return TESTIMONIALS.map((t, idx) => ({
    id: `sample-${idx}`,
    quote: t.quote,
    author: t.author,
    rating: 5,
    isReal: false,
  }));
}

export function HomeReviewsSlider() {
  const { products } = useStore();
  const reduced = useReducedMotion();
  const [realReviews, setRealReviews] = useState<ReviewDoc[] | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetchHomeReviews(20).then((list) => {
      if (active) setRealReviews(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const productNameById = useMemo(
    () => new Map(products.map((p) => [p.id, p.name])),
    [products]
  );

  const slides = useMemo(() => {
    if (realReviews === null) return [];
    if (realReviews.length > 0) {
      return mapToSlides(realReviews, productNameById);
    }
    return fallbackSlides();
  }, [realReviews, productNameById]);

  const total = slides.length;
  const usingReal = Boolean(realReviews && realReviews.length > 0);
  const current = slides[index];

  const go = useCallback(
    (delta: number) => {
      if (total === 0) return;
      setIndex((i) => (i + delta + total) % total);
    },
    [total]
  );

  useEffect(() => {
    setIndex(0);
  }, [usingReal, total]);

  useEffect(() => {
    if (paused || reduced || total <= 1) return;
    const id = setInterval(() => go(1), 6000);
    return () => clearInterval(id);
  }, [paused, reduced, total, go]);

  if (realReviews === null) {
    return (
      <motion.div
        className="player-review-card player-review-card--loading"
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
      >
        <p className="mut" style={{ margin: 0 }}>
          Loading player reviews…
        </p>
      </motion.div>
    );
  }

  if (!current) return null;

  return (
    <div
      className="player-reviews-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <p className="player-reviews-source">
        {usingReal ? (
          <>
            <span className="player-reviews-badge">Live reviews</span> from
            verified players
          </>
        ) : (
          <>
            <span className="player-reviews-badge player-reviews-badge--sample">
              Player favorites
            </span>{" "}
            — be the first to leave a review on our gear
          </>
        )}
      </p>

      <div className="player-reviews-stage">
        {total > 1 ? (
          <button
            type="button"
            className="player-reviews-nav"
            aria-label="Previous review"
            onClick={() => go(-1)}
          >
            ‹
          </button>
        ) : null}

        <div className="player-reviews-viewport">
          <AnimatePresence mode="wait">
            <motion.article
              key={current.id}
              className="player-review-card"
              initial={reduced ? { opacity: 1 } : { opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 1 } : { opacity: 0, x: -28 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Stars rating={current.rating} />
              <blockquote className="player-review-quote">
                “{current.quote.replace(/^["“]|["”]$/g, "")}”
              </blockquote>
              <footer className="player-review-foot">
                <div>
                  <cite className="player-review-author">{current.author}</cite>
                  {current.isReal && current.productName && current.productId ? (
                    <p className="player-review-product mut">
                      Reviewed{" "}
                      <Link href={`/product/${current.productId}`}>
                        {current.productName}
                      </Link>
                    </p>
                  ) : null}
                  {current.isReal && current.createdAt ? (
                    <p className="player-review-date mut">
                      {new Date(current.createdAt).toLocaleDateString()}
                    </p>
                  ) : null}
                </div>
                {usingReal ? (
                  <span className="player-reviews-verified">Verified</span>
                ) : null}
              </footer>
            </motion.article>
          </AnimatePresence>
        </div>

        {total > 1 ? (
          <button
            type="button"
            className="player-reviews-nav"
            aria-label="Next review"
            onClick={() => go(1)}
          >
            ›
          </button>
        ) : null}
      </div>

      {total > 1 ? (
        <div className="player-reviews-dots" role="tablist" aria-label="Reviews">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === index}
              aria-label={`Review ${idx + 1} of ${total}`}
              className={idx === index ? "on" : undefined}
              onClick={() => setIndex(idx)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}