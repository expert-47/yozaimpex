"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { CategoryVisual } from "@/components/CategoryVisual";
import { gsap } from "@/lib/gsap";
import { categoryPath } from "@/lib/site-config";
import type { CategoryDoc } from "@/types/store";
import styles from "@/components/HomeCategoryJourney.module.css";

const pad = (value: number) => String(value).padStart(2, "0");

/** Scroll distance granted per pixel of horizontal travel. */
const SCROLL_PER_PX = 1;

export function HomeCategoryJourney({
  categories,
  productCounts,
}: {
  categories: CategoryDoc[];
  /** Live product count per category name, from the storefront catalogue. */
  productCounts?: Record<string, number>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (categories.length < 2) return;
    const mm = gsap.matchMedia();
    // Desktop only. The horizontal track is driven by a plain scrub tween with
    // no `pin`: the viewport-sized panel is held in place with CSS `position:
    // sticky` inside a tall scroll region. GSAP's pin is deliberately avoided
    // here — it wraps the trigger in a pin-spacer, and on every ScrollTrigger
    // refresh the measured start offset grew by the pin distance, so the spacer
    // expanded without bound and the pinned panel was translated thousands of
    // pixels below the viewport.
    mm.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      const section = rootRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const travel = () => Math.max(0, track.scrollWidth - window.innerWidth);

      // Keep the scrub window in step with the track: the scroll region must be
      // `viewport + travel`, otherwise the tween completes early and leaves the
      // rest of the section as a static dead zone.
      const syncScrollRoom = () => {
        const room = Math.round(travel() * SCROLL_PER_PX);
        section.style.setProperty("--scroll-room", `${room}px`);
      };
      syncScrollRoom();
      window.addEventListener("resize", syncScrollRoom);

      const tween = gsap.to(track, {
        x: () => -travel(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (counterRef.current) {
              const current = Math.min(
                categories.length,
                Math.round(self.progress * (categories.length - 1)) + 1
              );
              counterRef.current.textContent = `${pad(current)} / ${pad(categories.length)}`;
            }
          },
        },
      });

      // Depth: media drifts opposite to the track, so cards feel layered rather
      // than flat. Each card's own trigger keeps the offset relative to where it
      // sits in the viewport instead of the section's progress.
      const parallax = gsap.utils.toArray<HTMLElement>("[data-parallax]").map((media) =>
        gsap.fromTo(
          media,
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: media.closest("a") ?? media,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        )
      );

      return () => {
        window.removeEventListener("resize", syncScrollRoom);
        parallax.forEach((p) => {
          p.scrollTrigger?.kill();
          p.kill();
        });
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => mm.revert();
  }, { scope: rootRef, dependencies: [categories] });

  if (categories.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.section} id="sports" aria-labelledby="sports-title">
      <div className={styles.sticky}>
        <div className={styles.header}>
          <div>
            <p className={styles.kicker}>DYNAMIC COLLECTIONS / {pad(categories.length)}</p>
            <h2 id="sports-title" className={styles.title}>CHOOSE YOUR<br /><span>ARENA.</span></h2>
          </div>
          <p className={styles.intro}>Every collection is built around the game. Explore the latest categories and move directly into the gear that moves with you.</p>
        </div>

        <div ref={trackRef} className={styles.track}>
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={categoryPath(category.name)}
              className={styles.card}
              aria-label={`Shop ${category.name}`}
            >
              <span className={styles.cardMedia} data-parallax>
                <CategoryVisual
                  src={category.imageUrl}
                  alt={category.name}
                  gradientIndex={category.gradientIndex}
                  imageIndex={category.imageIndex}
                  sizes="(max-width: 760px) 84vw, 70vw"
                  priority={index === 0}
                />
              </span>
              <span className={styles.cardTint} aria-hidden="true" />
              <span className={styles.cardTop}>
                <span>{pad(index + 1)}</span>
                <span>
                  {productCounts?.[category.name]
                    ? `${pad(productCounts[category.name])} PIECES`
                    : "EXPLORE COLLECTION"}
                </span>
              </span>
              <div className={styles.cardBottom}>
                <div>
                  <p>CATEGORY / {pad(index + 1)}</p>
                  <h3>{category.name}</h3>
                  {category.description ? <small>{category.description}</small> : null}
                </div>
                <span aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
          <Link href="/shop" className={styles.allCard} aria-label="Shop all categories">
            <span>THE FULL LINEUP</span>
            <h3>ALL<br />GEAR.</h3>
            <small>SHOP EVERYTHING ↗</small>
          </Link>
        </div>

        <div className={styles.footer}>
          <div className={styles.progress} aria-hidden="true"><i ref={progressRef} /></div>
          <span ref={counterRef} className={styles.counter}>01 / {pad(categories.length)}</span>
        </div>
      </div>
    </div>
  );
}
