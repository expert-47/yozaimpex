"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { getGradientStyle } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import styles from "./ShopMotion.module.css";
import { useModal } from "./useModal";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, total, addItem, removeItem } = useStore();
  const reduced = useReducedMotion();
  const ref = useModal(open);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      className={styles.drawer}
      aria-label="Your bag"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className={styles.panel}
        initial={reduced ? false : { x: "100%" }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <header>
          <h2 className="d">Your bag</h2>
          <button type="button" onClick={onClose} aria-label="Close bag">✕</button>
        </header>
        <ul>
          {lines.map(({ product, quantity }, i) => (
            <motion.li
              key={product.id}
              initial={reduced ? false : { opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
            >
              <span className={styles.thumb} style={{ background: getGradientStyle(product.imageIndex) }}>
                <SmartImage src={product.imageUrl} imageIndexOrId={product.imageIndex} alt="" width={160} />
              </span>
              <span>
                <b>{product.name}</b>
                <span className={styles.qty}>
                  <button type="button" onClick={() => addItem(product.id, -1)} aria-label={`One fewer ${product.name}`}>−</button>
                  {quantity}
                  <button type="button" onClick={() => addItem(product.id, 1)} aria-label={`One more ${product.name}`}>+</button>
                  <button type="button" className={styles.remove} onClick={() => removeItem(product.id)}>Remove</button>
                </span>
              </span>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </motion.li>
          ))}
        </ul>
        {lines.length === 0 ? <p>Your bag is empty.</p> : (
          <footer>
            <p><span>Subtotal</span><b>{formatPrice(total)}</b></p>
            <Link href="/checkout" className="btn">Checkout</Link>
            <Link href="/cart">View full bag</Link>
          </footer>
        )}
      </motion.div>
    </dialog>
  );
}
