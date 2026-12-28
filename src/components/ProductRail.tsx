"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";
import { productPath } from "@/lib/site-config";
import { getValidProductColors, getValidProductSizes } from "@/lib/product-options";
import type { StoreProduct } from "@/types/store";
import styles from "./ProductRail.module.css";

const APPAREL = /\b(jersey|tee|t-shirt|shirt|hoodie|jacket|vest|shorts)\b/i;
const SPRING = { type: "spring", stiffness: 170, damping: 22 } as const;

/** Real photos are used only when they are transparent cut-outs (PNG/WebP). */
const cutout = (p: StoreProduct) =>
  p.imageUrl && /\.(png|webp)(\?|$)/i.test(p.imageUrl) ? p.imageUrl : undefined;

/** Placeholder drawing, shown until a product has a cut-out photo. */
function Garment({ name, color }: { name: string; color: string }) {
  const shape = /shorts/i.test(name)
    ? "M52 52h96l14 118-46 8-16-72-16 72-46-8z"
    : /vest/i.test(name)
      ? "M68 36h16q16 34 32 0h16q0 42 22 52v110H46V88q22-10 22-52z"
      : "M72 36q28 26 56 0l52 24 14 56-34 12-6-22v104H46V106l-6 22-34-12 14-56z";
  return (
    <svg viewBox="0 0 200 220" aria-hidden="true">
      <path d={shape} fill={color} stroke="#0E1116" strokeOpacity=".35" strokeWidth="2" strokeLinejoin="round" />
      <path d={shape} fill="url(#rail-shade)" />
    </svg>
  );
}

function Hanger() {
  return (
    <svg className={styles.hanger} viewBox="0 0 120 46" aria-hidden="true">
      <path d="M60 22v-6c10-2 9-14 0-13-5 0-7 4-6 7M60 22 8 42h104z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProductRail() {
  const { products, addItem, showToast } = useStore();
  const reduced = useReducedMotion();
  const items = products.filter((p) => APPAREL.test(p.name)).slice(0, 7);
  const [openId, setOpenId] = useState<string | null>(null);
  const [tagOpen, setTagOpen] = useState(false);
  const [colorIndex, setColorIndex] = useState(0);

  const index = items.findIndex((p) => p.id === openId);
  const active = index >= 0 ? items[index] : null;
  const colors = active ? getValidProductColors(active.colors) : [];

  const open = (id: string | null) => {
    setOpenId(id);
    setTagOpen(false);
    setColorIndex(0);
  };
  const step = (by: number) => open(items[(index + by + items.length) % items.length].id);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (tagOpen) setTagOpen(false);
      else setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, tagOpen]);

  if (items.length === 0) return null;

  const art = (p: StoreProduct, color?: string) => {
    const src = cutout(p);
    return src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" draggable={false} />
    ) : (
      <Garment name={p.name} color={color || getValidProductColors(p.colors)[0]?.hex || "#2D4BFF"} />
    );
  };

  return (
    <section className={styles.rail} aria-labelledby="rail-title">
      <svg width="0" height="0" aria-hidden="true">
        <linearGradient id="rail-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
      </svg>

      <header className={styles.head}>
        <span className="mut">THE RAIL</span>
        <h2 id="rail-title" className="d">Pick your kit</h2>
      </header>

      <LayoutGroup>
        {!active ? (
          <ul className={styles.row}>
            {items.map((p, i) => (
              <li key={p.id}>
                <motion.button
                  type="button"
                  onClick={() => open(p.id)}
                  style={{ originY: 0 }}
                  initial={reduced ? false : { opacity: 0, rotate: 10 }}
                  whileInView={{ opacity: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  whileHover={reduced ? undefined : { rotate: [0, -5, 3.5, -2, 0], transition: { duration: 1.1 } }}
                  transition={{ type: "spring", stiffness: 90, damping: 7, delay: i * 0.08 }}
                >
                  <Hanger />
                  <motion.span layoutId={reduced ? undefined : `rail-${p.id}`} className={styles.art} transition={SPRING}>
                    {art(p)}
                  </motion.span>
                  <b>{p.name}</b>
                  <span>{formatPrice(p.price)}</span>
                </motion.button>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.focus}>
            <div className={styles.stage}>
              <Hanger />
              <motion.div
                key={active.id}
                layoutId={reduced ? undefined : `rail-${active.id}`}
                className={styles.big}
                transition={SPRING}
                drag={reduced ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1);
                }}
              >
                {art(active, colors[colorIndex]?.hex)}
              </motion.div>
              <motion.button
                key={`tag-${active.id}`}
                type="button"
                className={styles.tag}
                aria-expanded={tagOpen}
                onClick={() => setTagOpen(true)}
                style={{ originY: 0 }}
                initial={reduced ? false : { rotate: 25 }}
                animate={{ rotate: 0 }}
                transition={{ type: "spring", stiffness: 60, damping: 4 }}
              >
                {formatPrice(active.price)}
                <small>Details</small>
              </motion.button>
            </div>

            <motion.div
              key={active.id}
              className={styles.info}
              initial={reduced ? false : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              <span className="mut">{active.category.toUpperCase()}</span>
              <h3 className="d">{active.name}</h3>
              <p className={styles.price}>
                {formatPrice(active.price)}
                {active.oldPrice ? <s>{formatPrice(active.oldPrice)}</s> : null}
              </p>
              {!cutout(active) && colors.length > 1 ? (
                <div className={styles.swatches}>
                  {colors.map((c, i) => (
                    <button key={c.name} type="button" aria-label={c.name} aria-pressed={i === colorIndex} style={{ background: c.hex }} onClick={() => setColorIndex(i)} />
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  addItem(active.id);
                  showToast(`${active.name} added to your bag`);
                }}
              >
                Add to bag
              </button>
              <Link href={productPath(active)} className={styles.more}>Choose size on product page →</Link>
              <nav className={styles.nav}>
                <button type="button" onClick={() => step(-1)} aria-label="Previous item">←</button>
                <span>{index + 1} / {items.length}</span>
                <button type="button" onClick={() => step(1)} aria-label="Next item">→</button>
                <button type="button" className={styles.back} onClick={() => open(null)}>Back to rail</button>
              </nav>
            </motion.div>

            <AnimatePresence>
              {tagOpen ? (
                <motion.div
                  className={styles.card}
                  role="dialog"
                  aria-label={`${active.name} details`}
                  style={{ originY: 0, x: "-50%" }}
                  initial={reduced ? false : { opacity: 0, rotateX: -80 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -40 }}
                  transition={SPRING}
                >
                  <button type="button" onClick={() => setTagOpen(false)} aria-label="Close details" autoFocus>✕</button>
                  <h4 className="d">{active.name}</h4>
                  <p>{active.description}</p>
                  <dl>
                    {(active.specs ?? []).map((s) => (
                      <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                    ))}
                    {getValidProductSizes(active.sizes).length ? (
                      <div><dt>Sizes</dt><dd>{getValidProductSizes(active.sizes).join(" · ")}</dd></div>
                    ) : null}
                  </dl>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )}
      </LayoutGroup>
    </section>
  );
}
