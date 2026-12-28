"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { DropProductImage } from "@/components/DropProductImage";
import styles from "@/components/HomeFeaturedDrop.module.css";
import { useStore } from "@/context/StoreContext";
import {
  getDiscountPercentage,
  getProductImageUrls,
  validateDropSelection,
} from "@/lib/drop-products";
import { formatPrice } from "@/lib/money";
import { getValidProductColors, getValidProductSizes } from "@/lib/product-options";
import { productPath } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

interface HomeDropQuickViewProps {
  product: StoreProduct;
  onClose: () => void;
}

export function HomeDropQuickView({ product, onClose }: HomeDropQuickViewProps) {
  const { addItem, showToast, lines } = useStore();
  const reduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const addingRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const colorOptions = useMemo(
    () => getValidProductColors(product.colors),
    [product.colors],
  );
  const sizeOptions = useMemo(
    () => getValidProductSizes(product.sizes),
    [product.sizes],
  );
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]?.name ?? "");
  const imageSources = useMemo(() => getProductImageUrls(product), [product]);
  const discount = getDiscountPercentage(product);
  const existingQuantity = lines.find((line) => line.product.id === product.id)?.quantity ?? 0;
  const remainingStock = Math.max(0, product.stock - existingQuantity);
  const inStock = Number.isFinite(remainingStock) && remainingStock > 0;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      previousFocus?.focus();
    };
  }, [onClose]);

  const resetFeedback = () => {
    setAdded(false);
    setError("");
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (addingRef.current) return;
    const validationError = validateDropSelection(product, selectedSize, quantity, existingQuantity);
    if (validationError) {
      setError(validationError);
      return;
    }

    addingRef.current = true;
    setAdding(true);
    setError("");
    try {
      addItem(product.id, quantity);
      setAdded(true);
      const option = [selectedSize, selectedColor].filter(Boolean).join(" · ");
      showToast(`${product.name}${option ? ` (${option})` : ""} added to cart ✓`);
      resetTimerRef.current = setTimeout(() => {
        addingRef.current = false;
        setAdding(false);
      }, reduced ? 150 : 500);
    } catch {
      addingRef.current = false;
      setAdding(false);
      setAdded(false);
      setError("Could not add this product. Please try again.");
    }
  };

  return (
    <motion.div
      className={styles.modalBackdrop}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drop-quick-view-title"
        initial={reduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? undefined : { opacity: 0, y: 12, scale: 0.99 }}
        transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          className={styles.modalClose}
          onClick={onClose}
          aria-label="Close quick view"
        >
          ×
        </button>
        <div className={styles.modalMedia}>
          <DropProductImage
            key={product.id}
            sources={imageSources}
            alt={`${product.name} — ${product.category}`}
            className={styles.modalImage}
            sizes="(max-width: 760px) 90vw, 45vw"
            priority
          />
        </div>
        <div className={styles.modalContent}>
          <div className={styles.modalMeta}>
            <span>{product.category}</span>
            {product.tag ? <span className={styles.badge}>{product.tag}</span> : null}
            {discount !== null ? (
              <span className={styles.discountBadge}>−{discount}%</span>
            ) : null}
          </div>
          <h3 id="drop-quick-view-title" className={styles.modalTitle}>
            {product.name}
          </h3>
          <p className={styles.modalPrice}>
            {formatPrice(product.price)}
            {product.oldPrice && discount !== null ? (
              <s>{formatPrice(product.oldPrice)}</s>
            ) : null}
          </p>
          <p className={inStock ? styles.inStock : styles.outOfStock}>
            {inStock
              ? `In stock · ${product.stock} available`
              : existingQuantity > 0
                ? "All available stock is already in your bag"
                : "Currently unavailable"}
          </p>
          {product.description ? <p className={styles.modalDescription}>{product.description}</p> : null}

          {colorOptions.length > 0 ? (
            <fieldset className={styles.optionGroup}>
              <legend>Colour</legend>
              <div className={styles.colorOptions}>
                {colorOptions.map((color) => (
                  <button
                    key={`${color.name}-${color.hex}`}
                    type="button"
                    className={styles.colorOption}
                    style={{
                      background: color.hex,
                      outline: selectedColor === color.name ? `2px solid ${color.hex}` : undefined,
                    }}
                    aria-label={color.name}
                    aria-pressed={selectedColor === color.name}
                    onClick={() => {
                      setSelectedColor(color.name);
                      resetFeedback();
                    }}
                  />
                ))}
              </div>
              {selectedColor ? <p className={styles.selectedOption}>{selectedColor}</p> : null}
            </fieldset>
          ) : null}

          {sizeOptions.length > 0 ? (
            <fieldset className={styles.optionGroup}>
              <legend>Size <span>Required</span></legend>
              <div className={styles.sizeOptions}>
                {sizeOptions.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${styles.sizeOption} ${selectedSize === size ? styles.sizeOptionSelected : ""}`}
                    aria-pressed={selectedSize === size}
                    onClick={() => {
                      setSelectedSize(size);
                      resetFeedback();
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          <form onSubmit={handleAdd} className={styles.purchaseForm}>
            <div className={styles.quantityRow}>
              <span id="drop-quantity-label">Quantity</span>
              <div className={styles.quantityControl} role="group" aria-labelledby="drop-quantity-label">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={adding || quantity <= 1}
                  onClick={() => {
                    setQuantity((current) => Math.max(1, current - 1));
                    resetFeedback();
                  }}
                >
                  −
                </button>
                <output aria-live="polite">{quantity}</output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={adding || quantity >= remainingStock}
                  onClick={() => {
                    setQuantity((current) => Math.min(remainingStock, current + 1));
                    resetFeedback();
                  }}
                >
                  +
                </button>
              </div>
            </div>
            {error ? <p className={styles.purchaseError} role="alert">{error}</p> : null}
            <AnimatePresence initial={false}>
              {added ? (
                <motion.p
                  className={styles.purchaseSuccess}
                  role="status"
                  initial={reduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  Added to your bag. Cart count updated.
                </motion.p>
              ) : null}
            </AnimatePresence>
            <div className={styles.modalActions}>
              <button type="submit" className={styles.primaryButton} disabled={adding || !inStock}>
                {adding ? "ADDING…" : added ? "ADDED TO BAG ✓" : inStock ? "ADD TO BAG" : "UNAVAILABLE"}
              </button>
              <Link href={productPath(product)} className={styles.fullProductLink} onClick={onClose}>
                View full product <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
