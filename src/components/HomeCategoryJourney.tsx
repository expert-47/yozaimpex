import Link from "next/link";
import { CategoryVisual } from "@/components/CategoryVisual";
import { categoryPath } from "@/lib/site-config";
import type { CategoryDoc } from "@/types/store";
import styles from "@/components/HomeCategoryJourney.module.css";

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Category showcase.
 *
 * This is a plain responsive grid and deliberately does not hijack scrolling.
 * A previous version drove the cards with a GSAP-pinned horizontal rail, which
 * required a pin-spacer, a sticky viewport panel and a scroll region sized to
 * the measured travel distance. That combination repeatedly broke: the
 * pin-spacer grew without bound on every ScrollTrigger refresh (blank screen),
 * the scrub window finished early (empty section while scrolling), and cards
 * had no artwork because the fallback categories carry `imageIndex` rather than
 * `imageUrl`. Ordinary page scroll has none of those failure modes.
 */
export function HomeCategoryJourney({
  categories,
  productCounts,
}: {
  categories: CategoryDoc[];
  /** Live product count per category name, from the storefront catalogue. */
  productCounts?: Record<string, number>;
}) {
  if (categories.length === 0) return null;

  return (
    <section className={styles.section} id="sports" aria-labelledby="sports-title">
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>DYNAMIC COLLECTIONS / {pad(categories.length)}</p>
          <h2 id="sports-title" className={styles.title}>
            CHOOSE YOUR<br /><span>ARENA.</span>
          </h2>
        </div>
        <p className={styles.intro}>
          Every collection is built around the game. Explore the latest categories and move
          directly into the gear that moves with you.
        </p>
      </div>

      <div className={styles.grid}>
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
