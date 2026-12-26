"use client";

import { useEffect, useState } from "react";
import { MagneticLink } from "@/components/MotionPrimitives";
import type { PromotionDoc } from "@/types/store";

function usePromotionCountdown(endsAt: string) {
  const [parts, setParts] = useState({
    days: "00",
    hrs: "00",
    min: "00",
    sec: "00",
  });

  useEffect(() => {
    const end = new Date(endsAt).getTime();
    if (Number.isNaN(end)) return;
    const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
    const update = () => {
      const remaining = Math.max(0, end - Date.now());
      setParts({
        days: pad(remaining / 864e5),
        hrs: pad((remaining % 864e5) / 36e5),
        min: pad((remaining % 36e5) / 6e4),
        sec: pad((remaining % 6e4) / 1e3),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return parts;
}

function PromotionSlide({ promo }: { promo: PromotionDoc }) {
  const countdown = usePromotionCountdown(promo.endsAt);

  return (
    <div className="deal-carousel-slide">
      <div className="deal-carousel-copy">
        <span
          style={{
            fontWeight: 700,
            letterSpacing: ".12em",
            fontSize: 13,
          }}
        >
          {promo.eyebrow}
        </span>
        <h2 className="d" style={{ marginTop: 10 }}>
          {promo.title.split("\n").map((line, i) => (
            <span key={`${line}-${i}`}>
              {i > 0 ? <br /> : null}
              {line}
            </span>
          ))}
        </h2>
        <MagneticLink
          href={promo.ctaHref}
          className="btn"
          style={{ marginTop: 28 }}
        >
          {promo.ctaLabel}
        </MagneticLink>
      </div>
      <div className="cdn" aria-live="polite" aria-label="Sale countdown">
        <div>
          <b>{countdown.days}</b>
          <span>DAYS</span>
        </div>
        <div>
          <b>{countdown.hrs}</b>
          <span>HRS</span>
        </div>
        <div>
          <b>{countdown.min}</b>
          <span>MIN</span>
        </div>
        <div>
          <b>{countdown.sec}</b>
          <span>SEC</span>
        </div>
      </div>
    </div>
  );
}

export function HomePromotionCarousel({
  promotions,
}: {
  promotions: PromotionDoc[];
}) {
  const [index, setIndex] = useState(0);
  const total = promotions.length;

  useEffect(() => {
    if (index >= total) setIndex(0);
  }, [index, total]);

  if (total === 0) return null;

  const current = promotions[index] ?? promotions[0];
  const hasBg = Boolean(current.imageUrl);

  const go = (delta: number) => {
    setIndex((i) => (i + delta + total) % total);
  };

  return (
    <section
      className={`deal deal-carousel${hasBg ? " deal-has-bg" : ""}`}
      style={{ marginTop: 96 }}
      aria-roledescription="carousel"
      aria-label="Season promotions"
    >
      {hasBg && current.imageUrl ? (
        <div
          className="deal-bg-image"
          style={{ backgroundImage: `url(${current.imageUrl})` }}
          aria-hidden="true"
        />
      ) : null}
      <div className="deal-carousel-inner">
        <PromotionSlide key={current.id} promo={current} />
        {total > 1 ? (
          <div className="deal-carousel-controls">
            <button
              type="button"
              className="deal-carousel-btn"
              onClick={() => go(-1)}
              aria-label="Previous promotion"
            >
              ‹
            </button>
            <div className="deal-carousel-dots" role="tablist" aria-label="Promotion slides">
              {promotions.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Promotion ${i + 1} of ${total}`}
                  className={`deal-carousel-dot${i === index ? " on" : ""}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              type="button"
              className="deal-carousel-btn"
              onClick={() => go(1)}
              aria-label="Next promotion"
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}