"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { CategoryVisual } from "@/components/CategoryVisual";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { categoryPath } from "@/lib/site-config";
import type { CategoryDoc } from "@/types/store";
import styles from "@/components/HomeCategoryJourney.module.css";

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Category showcase.
 *
 * The layout is a normal grid, so the section never hijacks scrolling: every
 * card is reachable by ordinary page scroll and the section takes roughly one
 * screen. GSAP is used for what it is good at here — entrance choreography,
 * media parallax, and a hover sheen — and never for `pin` or horizontal
 * translation. An earlier version drove the cards with a pinned horizontal
 * rail; that required a pin-spacer, a sticky viewport panel and a scroll region
 * sized to measured travel, and each of those failed in turn (the spacer grew
 * without bound on refresh, the scrub window finished early, and reduced-motion
 * still reserved the room). None of that machinery is needed to make this move.
 */
export function HomeCategoryJourney({
  categories,
  productCounts,
}: {
  categories: CategoryDoc[];
  /** Live product count per category name, from the storefront catalogue. */
  productCounts?: Record<string, number>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!categories.length) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;

      // Heading: mask-reveal the display type, then slide the intro in.
      // `refreshPriority` matters here: the hero above changes height as its
      // media settles, which moves this section's trigger point. Without the
      // refresh the timeline can be created with a start position that has
      // already passed, leaving the lines parked at their `from` offset.
      const heading = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 85%",
          once: true,
          refreshPriority: -1,
        },
      });
      heading
        .from(`.${styles.titleLine}`, {
          yPercent: 115,
          duration: 0.85,
          stagger: 0.09,
          ease: "power4.out",
        })
        .from(`.${styles.kicker}`, { opacity: 0, x: -18, duration: 0.5, ease: "power2.out" }, 0.1)
        .from(`.${styles.intro}`, { opacity: 0, y: 16, duration: 0.6, ease: "power3.out" }, 0.25);

      // Cards: staggered rise + settle, then a soft scale so the grid feels
      // assembled rather than simply revealed.
      const cards = gsap.fromTo(
        `.${styles.card}`,
        { y: 46, opacity: 0, scale: 0.975 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: { each: 0.08, from: "start" },
          ease: "power3.out",
          scrollTrigger: { trigger: track, start: "top 88%", once: true },
        }
      );

      // Media parallax: each card's artwork drifts against its own scroll
      // progress. Because the trigger is the card itself (not the section), the
      // offset is local to that card and cannot accumulate into layout drift.
      const parallax = gsap.utils.toArray<HTMLElement>(`.${styles.cardMedia}`).map((media) =>
        gsap.fromTo(
          media,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: media.closest("a") ?? media,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        )
      );

      // Recalculate trigger positions once the document has settled (web fonts
      // and hero media change heights after first paint).
      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState === "complete") refresh();
      else window.addEventListener("load", refresh, { once: true });

      return () => {
        window.removeEventListener("load", refresh);
        heading.kill();
        cards.kill();
        parallax.forEach((p) => {
          p.scrollTrigger?.kill();
          p.kill();
        });
      };
    });

    return () => mm.revert();
    // Depend on the category *ids*, not the array itself. The parent builds
    // `categories` with a filter on every render, so a fresh array identity
    // re-ran this effect on every parent render and stacked duplicate timelines
    // and triggers without bound.
  }, {
    scope: rootRef,
    dependencies: [categories.map((category) => category.id).join("|")],
  });

  if (categories.length === 0) return null;

  return (
    <section ref={rootRef} className={styles.section} id="sports" aria-labelledby="sports-title">
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>DYNAMIC COLLECTIONS / {pad(categories.length)}</p>
          <h2 id="sports-title" className={styles.title}>
            <span className={styles.titleMask}>
              <span className={styles.titleLine}>CHOOSE YOUR</span>
            </span>
            <span className={styles.titleMask}>
              <span className={`${styles.titleLine} ${styles.titleOutline}`}>ARENA.</span>
            </span>
          </h2>
        </div>
        <p className={styles.intro}>
          Every collection is built around the game. Explore the latest categories and move
          directly into the gear that moves with you.
        </p>
      </div>

      <div ref={trackRef} className={styles.grid}>
        {categories.map((category, index) => {
          const count = productCounts?.[category.name];
          return (
            <Link
              key={category.id}
              href={categoryPath(category.name)}
              className={styles.card}
              aria-label={`Shop ${category.name}`}
            >
              <span className={styles.cardMedia}>
                <CategoryVisual
                  src={category.imageUrl}
                  alt={category.name}
                  gradientIndex={category.gradientIndex}
                  imageIndex={category.imageIndex}
                  sizes="(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 40vw"
                  priority={index === 0}
                />
              </span>
              <span className={styles.sheen} aria-hidden="true" />
              <span className={styles.cardTop}>
                <span>{pad(index + 1)}</span>
                <span>{count ? `${count} ${count === 1 ? "PIECE" : "PIECES"}` : "EXPLORE COLLECTION"}</span>
              </span>
              <div className={styles.cardBottom}>
                <div>
                  <p>CATEGORY / {pad(index + 1)}</p>
                  <h3>{category.name}</h3>
                  {category.description ? <small>{category.description}</small> : null}
                </div>
                <span className={styles.arrow} aria-hidden="true">↗</span>
              </div>
            </Link>
          );
        })}

        <Link href="/shop" className={`${styles.card} ${styles.allCard}`} aria-label="Shop all categories">
          <span>THE FULL LINEUP</span>
          <h3>ALL<br />GEAR.</h3>
          <small>
            SHOP EVERYTHING
            <span className={styles.arrow} aria-hidden="true">↗</span>
          </small>
        </Link>
      </div>
    </section>
  );
}
