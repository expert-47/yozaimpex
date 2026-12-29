"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type TouchEvent,
} from "react";
import { DropProductImage } from "@/components/DropProductImage";
import { HomeDropQuickView } from "@/components/HomeDropQuickView";
import styles from "@/components/HomeFeaturedDrop.module.css";
import { useStore } from "@/context/StoreContext";
import {
  getDiscountPercentage,
  getFeaturedProducts,
  getProductImageUrls,
} from "@/lib/drop-products";
import { gsap } from "@/lib/gsap";
import { formatPrice } from "@/lib/money";
import { categoryPath, productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

const ease = [0.22, 1, 0.36, 1] as const;
const pad = (value: number) => String(value).padStart(2, "0");

function DropHeading({ count, loading = false }: { count: number; loading?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={styles.heading}
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: reduced ? 0 : 0.5, ease }}
    >
      <div>
        <p className={styles.kicker}>THE DROP / 01</p>
        <h2 id="drop-title" className={styles.title}>
          GEAR THAT DEMANDS<br />ATTENTION.
        </h2>
      </div>
      <div className={styles.headingAside}>
        <p>Explore the latest equipment and essentials.<br />Built to perform. Designed to stand out.</p>
        <span className={styles.productCount}>
          <i aria-hidden="true" /> {loading ? "—" : pad(count)} FEATURED {count === 1 ? "PRODUCT" : "PRODUCTS"}
        </span>
      </div>
    </motion.div>
  );
}

function DropSkeleton() {
  return (
    <div className={styles.skeletonStage} aria-hidden="true">
      <div className={styles.skeletonCopy}>
        <i /><i /><i /><span /><span />
      </div>
      <div className={styles.skeletonMedia} />
      <div className={styles.skeletonRail}><i /><i /></div>
      <div className={styles.skeletonSelector}>
        {[0, 1, 2, 3, 4].map((item) => <span key={item} />)}
      </div>
    </div>
  );
}

export function HomeFeaturedDrop({ products }: { products: StoreProduct[] }) {
  const { catalogLoading, catalogError, refreshStoreData } = useStore();
  const reduced = useReducedMotion();
  const featured = useMemo(() => getFeaturedProducts(products), [products]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const mediaTiltRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const selectedIndex = featured.findIndex((item) => item.id === selectedId);
  const index = selectedIndex >= 0 ? selectedIndex : 0;
  const product = featured[index];
  const quickViewOpen = Boolean(product && quickViewProductId === product.id);

  useEffect(() => {
    const selector = selectorRef.current;
    const selected = selector?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!selector || !selected) return;
    const left = selected.offsetLeft - (selector.clientWidth - selected.clientWidth) / 2;
    selector.scrollTo({
      left: Math.max(0, left),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [index, reduced, product]);

  const go = useCallback((delta: number) => {
    if (featured.length <= 1) return;
    const current = Math.max(0, featured.findIndex((item) => item.id === selectedId));
    const next = (current + delta + featured.length) % featured.length;
    setSelectedId(featured[next].id);
  }, [featured, selectedId]);

  const closeQuickView = useCallback(() => setQuickViewProductId(null), []);

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || quickViewOpen) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  };

  const handleSelectorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (featured.length === 0) return;
    event.stopPropagation();
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + featured.length) % featured.length;
    else if (event.key === "ArrowRight") next = (index + 1) % featured.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = featured.length - 1;
    else return;
    event.preventDefault();
    setSelectedId(featured[next].id);
    requestAnimationFrame(() => {
      selectorRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']")[next]?.focus();
    });
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartRef.current = null;
    const target = event.target;
    if (
      event.touches.length !== 1 ||
      (target instanceof Element && target.closest('button, a, input, [role="tablist"]'))
    ) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      go(deltaX < 0 ? 1 : -1);
    }
  };

  const handleMediaPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse" || !mediaTiltRef.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    gsap.to(mediaTiltRef.current, {
      rotateX: y * -5,
      rotateY: x * 7,
      x: x * 8,
      y: y * 6,
      transformPerspective: 1000,
      duration: 0.55,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const resetMediaTilt = () => {
    if (!mediaTiltRef.current) return;
    gsap.to(mediaTiltRef.current, {
      rotateX: 0,
      rotateY: 0,
      x: 0,
      y: 0,
      duration: reduced ? 0 : 0.65,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  return (
    <section id="drop" className={styles.section} aria-labelledby="drop-title" aria-busy={catalogLoading}>
      <DropHeading count={featured.length} loading={catalogLoading} />

      {catalogLoading ? (
        <>
          <p className={styles.srOnly} role="status">Loading featured products…</p>
          <DropSkeleton />
        </>
      ) : catalogError ? (
        <div className={styles.statusPanel} role="alert">
          <span>THE DROP / TEMPORARILY UNAVAILABLE</span>
          <h3>THE LINEUP COULDN’T BE LOADED.</h3>
          <p>Please try again. The rest of the shop is still available.</p>
          <button type="button" className={styles.secondaryButton} onClick={() => void refreshStoreData()}>
            TRY AGAIN
          </button>
        </div>
      ) : !product ? (
        <div className={styles.statusPanel}>
          <span>THE DROP / COMING SOON</span>
          <h3>THE NEXT DROP IS BEING PREPARED.</h3>
          <p>New equipment and essentials will appear here as soon as they’re released.</p>
          <Link href="/shop" className={styles.secondaryButton}>EXPLORE THE SHOP <span aria-hidden="true">↗</span></Link>
        </div>
      ) : (
        <motion.div
          className={styles.showcase}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0 : 0.55, ease }}
        >
          <div
            className={styles.stage}
            role="group"
            aria-roledescription="carousel"
            aria-label="Featured product showcase"
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`media-${product.id}`}
                className={styles.media}
                initial={reduced ? false : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 1.005 }}
                transition={{ duration: reduced ? 0 : 0.28, ease }}
                onPointerMove={handleMediaPointerMove}
                onPointerLeave={resetMediaTilt}
              >
                <div ref={mediaTiltRef} className={styles.mediaTilt}>
                  <span className={styles.ghostIndex} aria-hidden="true">{pad(index + 1)}</span>
                  <DropProductImage
                    key={`${product.id}-${getProductImageUrls(product).join("|")}`}
                    sources={getProductImageUrls(product)}
                    alt={`${product.name} — ${product.category}`}
                    className={styles.mainImage}
                    sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) 55vw, 48vw"
                    priority
                  />
                  <div className={styles.floatingMeta}>
                    <span>{product.category}</span>
                    <b>{formatPrice(product.price)}</b>
                  </div>
                </div>
                <div className={styles.mediaTopline}>
                  <span>SELECTED / {pad(index + 1)}</span>
                  {product.tag ? <b>{product.tag}</b> : null}
                </div>
                <div className={styles.mediaBaseline} aria-hidden="true">
                  <span>YOZAIMPEX</span><span>PERFORMANCE / 01</span>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`identity-${product.id}`}
                className={styles.identity}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduced ? 0 : 0.25, ease }}
              >
                <div className={styles.productMeta}>
                  <Link href={categoryPath(product.category)}>{product.category}</Link>
                  {getDiscountPercentage(product) !== null ? (
                    <span>−{getDiscountPercentage(product)}%</span>
                  ) : null}
                </div>
                <h3>{product.name}</h3>
                <p className={styles.price}>
                  {formatPrice(product.price)}
                  {product.oldPrice && getDiscountPercentage(product) !== null ? <s>{formatPrice(product.oldPrice)}</s> : null}
                </p>
                <p className={product.stock > 0 ? styles.availability : styles.unavailable}>
                  <i aria-hidden="true" /> {product.stock > 0 ? `IN STOCK · ${product.stock} AVAILABLE` : "CURRENTLY UNAVAILABLE"}
                </p>
                {product.description ? <p className={styles.description}>{product.description}</p> : null}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`actions-${product.id}`}
                className={styles.actions}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.25 }}
              >
                <button type="button" className={styles.primaryButton} onClick={() => setQuickViewProductId(product.id)}>
                  QUICK VIEW <span aria-hidden="true">↗</span>
                </button>
                <Link href={productPath(product)} className={styles.textLink}>View full product</Link>
              </motion.div>
            </AnimatePresence>

            <div className={styles.rail}>
              <p className={styles.counter} aria-live="polite" aria-atomic="true">
                {pad(index + 1)} <span>/ {pad(featured.length)}</span>
              </p>
              <div className={styles.arrows} aria-label="Product navigation">
                <button type="button" aria-label="Previous product" disabled={featured.length <= 1} onClick={() => go(-1)}>
                  <span aria-hidden="true">←</span>
                </button>
                <button type="button" aria-label="Next product" disabled={featured.length <= 1} onClick={() => go(1)}>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              <span className={styles.keyboardHint}>USE ← → TO EXPLORE</span>
            </div>

            <div
              ref={selectorRef}
              className={styles.selector}
              role="tablist"
              aria-label="Choose a featured product"
              onKeyDown={handleSelectorKeyDown}
            >
              {featured.map((item, itemIndex) => {
                const selected = itemIndex === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`${item.name}, ${item.category}`}
                    tabIndex={selected ? 0 : -1}
                    className={styles.selectorItem}
                    onClick={() => setSelectedId(item.id)}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="drop-selector-highlight"
                        className={styles.selectorHighlight}
                        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                      />
                    ) : null}
                    <span className={styles.selectorImage}>
                      <DropProductImage
                        sources={getProductImageUrls(item)}
                        alt=""
                        sizes="180px"
                      />
                    </span>
                    <span className={styles.selectorCopy}>
                      <small>{item.category}</small>
                      <b>{item.name}</b>
                      <em>{pad(itemIndex + 1)}</em>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {quickViewOpen && product ? (
          <HomeDropQuickView key={product.id} product={product} onClose={closeQuickView} />
        ) : null}
      </AnimatePresence>
    </section>
  );
}
