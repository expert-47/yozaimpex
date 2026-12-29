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

export function HomeCategoryJourney({ categories }: { categories: CategoryDoc[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (categories.length < 2) return;
    const mm = gsap.matchMedia();
    // Desktop only. The horizontal track is driven by a plain scrub tween with
    // no `pin`: the viewport-sized panel is held in place with CSS `position:
    // sticky` inside a tall scroll region (see HomeCategoryJourney.module.css).
    // GSAP's pin is deliberately avoided here — it wraps the trigger in a
    // pin-spacer, and on every ScrollTrigger refresh the measured start offset
    // grew by the pin distance, so the spacer expanded without bound and the
    // pinned panel was translated thousands of pixels below the viewport.
    mm.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      const section = rootRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const travel = () => Math.max(0, track.scrollWidth - window.innerWidth);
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
              const current = Math.round(self.progress * (categories.length - 1)) + 1;
              counterRef.current.textContent = `${pad(current)} / ${pad(categories.length)}`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => mm.revert();
  }, { scope: rootRef, dependencies: [categories] });

  if (categories.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.section} id="sports" aria-labelledby="sports-title">
      <div ref={sectionRef} className={styles.sticky} data-category-scroll>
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
              <span className={styles.cardMedia}>
                <CategoryVisual
                  src={category.imageUrl}
                  alt={category.name}
                  gradientIndex={category.gradientIndex}
                  priority={index === 0}
                />
              </span>
              <span className={styles.cardTop}>
                <span>{pad(index + 1)}</span>
                <span>EXPLORE COLLECTION ↗</span>
              </span>
              <div className={styles.cardBottom}>
                <div>
                  <p>CATEGORY / {pad(index + 1)}</p>
                  <h3>{category.name}</h3>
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
