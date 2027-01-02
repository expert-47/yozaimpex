"use client";

import { useEffect, useRef, useState } from "react";
import type { Rally } from "./rally";
import styles from "./HeroRally.module.css";

/**
 * Decorative hero animation. It waits for `ready` (the intro curtain), pauses
 * when scrolled out of view, and shows a still frame for reduced motion.
 */
export function HeroRally({ ready, onCaption }: { ready: boolean; onCaption: (text: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [rally, setRally] = useState<Rally | null>(null);

  // The moves differ on phones, so rebuild when crossing that width.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 699px)");
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let cancelled = false;
    let created: Rally | undefined;
    // GSAP is loaded on demand so it does not weigh down the first paint.
    void import("./rally")
      .then(({ createRally }) => createRally(node, styles, onCaption))
      .then((next) => {
        if (cancelled) return next.destroy();
        created = next;
        setRally(next);
      });
    return () => {
      cancelled = true;
      created?.destroy();
      setRally(null);
    };
  }, [onCaption, phone]);

  useEffect(() => {
    const node = root.current;
    if (!rally || !node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const sync = () => {
      if (reduced.matches) rally.still();
      else if (ready && visible) rally.play();
      else rally.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      rally.pause();
    };
  }, [rally, ready]);

  return <div ref={root} className={styles.root} aria-hidden="true" />;
}
