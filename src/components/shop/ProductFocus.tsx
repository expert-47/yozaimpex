"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { getGradientStyle } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { getValidProductSizes } from "@/lib/product-options";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";
import { SportBall } from "./SportBall";
import styles from "./ShopMotion.module.css";
import { useModal } from "./useModal";

export function ProductFocus({
  products,
  id,
  from,
  onSelect,
  onClose,
  onAdd,
}: {
  products: StoreProduct[];
  id: string;
  from: DOMRect | null;
  onSelect: (id: string) => void;
  onClose: () => void;
  onAdd: (product: StoreProduct, from: DOMRect) => void;
}) {
  const { addItem } = useStore();
  const reduced = useReducedMotion();
  const ref = useModal(true);
  const hero = useRef<HTMLDivElement>(null);
  const [tagOpen, setTagOpen] = useState(false);
  const index = Math.max(0, products.findIndex((p) => p.id === id));
  const product = products[index];

  // Grow the picture out of the card that was clicked.
  useLayoutEffect(() => {
    const el = hero.current;
    if (!el || !from || reduced) return;
    const to = el.getBoundingClientRect();
    el.animate(
      [
        { transformOrigin: "top left", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transformOrigin: "top left", transform: "none" },
      ],
      { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)" },
    );
  }, [from, reduced]);

  if (!product) return null;

  const at = (offset: number) => products[(index + offset + products.length) % products.length];
  const step = (by: number) => {
    setTagOpen(false);
    onSelect(at(by).id);
  };
  const sizes = getValidProductSizes(product.sizes);

  const picture = (p: StoreProduct) => (
    <SmartImage src={p.imageUrl} imageIndexOrId={p.imageIndex} alt="" width={900} />
  );

  return (
    <dialog
      ref={ref}
      className={styles.focus}
      aria-label={product.name}
      onCancel={(e) => {
        e.preventDefault();
        if (tagOpen) setTagOpen(false);
        else onClose();
      }}
      onKeyDown={(e) => {
        if (products.length < 2) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close">✕</button>

      <div className={styles.stage}>
        {products.length > 2 &&
          [-1, 1].map((side) => (
            <button
              key={side}
              type="button"
              className={`${styles.neighbour} ${side < 0 ? styles.left : styles.right}`}
              style={{ background: getGradientStyle(at(side).imageIndex) }}
              onClick={() => step(side)}
              aria-label={`Show ${at(side).name}`}
            >
              {picture(at(side))}
            </button>
          ))}

        <div ref={hero} className={styles.hero}>
          <motion.div
            key={product.id}
            className={styles.heroShot}
            style={{ background: getGradientStyle(product.imageIndex) }}
            initial={reduced || from ? false : { opacity: 0, scale: 0.8, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 170, damping: 18 }}
            drag={reduced || products.length < 2 ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1);
            }}
          >
            {picture(product)}
          </motion.div>
        </div>

        <motion.button
          key={`tag-${product.id}`}
          type="button"
          className={styles.tag}
          aria-expanded={tagOpen}
          onClick={() => setTagOpen(true)}
          initial={reduced ? false : { rotate: 35, y: -30 }}
          animate={{ rotate: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 4 }}
        >
          <b>{formatPrice(product.price)}</b>
          <small>Tap for details</small>
        </motion.button>

        <AnimatePresence>
          {tagOpen ? (
            <motion.div
              className={styles.card}
              initial={reduced ? false : { opacity: 0, rotateX: -90 }}
              animate={{ opacity: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: -60 }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
            >
              <button type="button" onClick={() => setTagOpen(false)} aria-label="Close details">✕</button>
              <h3 className="d">{product.name}</h3>
              <p>{product.description}</p>
              <dl>
                {(product.specs ?? []).map((s) => (
                  <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                ))}
                {sizes.length ? (
                  <div><dt>Sizes</dt><dd>{sizes.join(" · ")}</dd></div>
                ) : null}
              </dl>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <motion.div
        key={product.id}
        className={styles.info}
        initial={reduced ? false : "hidden"}
        animate="shown"
        transition={{ staggerChildren: 0.07, delayChildren: 0.15 }}
      >
        {[
          <span key="c" className={styles.sport}>
            <i><SportBall sport={product.category} /></i>
            {product.category}
          </span>,
          <h2 key="n" className="d">{product.name}</h2>,
          <p key="p" className={styles.price}>
            {formatPrice(product.price)}
            {product.oldPrice ? <s>{formatPrice(product.oldPrice)}</s> : null}
          </p>,
          <button
            key="a"
            type="button"
            className="btn"
            disabled={product.stock <= 0}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              addItem(product.id, 1);
              onAdd(product, rect);
            }}
          >
            {product.stock > 0 ? "Add to bag" : "Out of stock"}
          </button>,
          <Link key="l" href={productPath(product)} className={styles.more}>
            {sizes.length ? "Choose size and see full details →" : "See full details →"}
          </Link>,
        ].map((child) => (
          <motion.div key={child.key} variants={{ hidden: { opacity: 0, x: 50 }, shown: { opacity: 1, x: 0 } }}>
            {child}
          </motion.div>
        ))}
        {products.length > 1 ? (
          <nav className={styles.arrows}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous product">←</button>
            <span>{index + 1} / {products.length}</span>
            <button type="button" onClick={() => step(1)} aria-label="Next product">→</button>
          </nav>
        ) : null}
      </motion.div>
    </dialog>
  );
}
