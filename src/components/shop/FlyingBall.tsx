"use client";

import { motion } from "framer-motion";
import { SportBall } from "./SportBall";
import styles from "./ShopMotion.module.css";

export type Flight = { key: number; sport: string; from: DOMRect };

/** The product's ball arcs from the button to the top-right, where the bag is. */
export function FlyingBall({ flight, onLand }: { flight: Flight | null; onLand: () => void }) {
  if (!flight) return null;
  const startX = flight.from.left + flight.from.width / 2 - 28;
  const startY = flight.from.top + flight.from.height / 2 - 28;
  const endX = window.innerWidth - 110;
  return (
    <motion.div
      key={flight.key}
      className={styles.flying}
      initial={{ x: startX, y: startY, scale: 1, rotate: 0 }}
      animate={{ x: endX, y: [startY, Math.min(startY, 200) - 140, 18], scale: [1, 1.4, 0.5], rotate: 720 }}
      transition={{ duration: 0.75, ease: "easeInOut" }}
      onAnimationComplete={onLand}
    >
      <SportBall sport={flight.sport} />
    </motion.div>
  );
}
