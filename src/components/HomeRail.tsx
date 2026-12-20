"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const ease = [0.2, 0.65, 0.3, 1] as const;

export function HomeRevealItem({ children, index = 0, className }: { children: ReactNode; index?: number; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className}
    initial={reduced ? false : { opacity: 0.76, y: 9 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.22 }}
    transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : (index % 4) * 0.065, ease }}>
    {children}
  </motion.div>;
}

export function HomeRail({ id, title, eyebrow, items, action }: {
  id: string; title: string; eyebrow: string; items: { key: string; content: ReactNode }[]; action: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ previous: false, next: false });
  const reduced = useReducedMotion();
  const trackId = `${id}-track`;

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      const previous = element.scrollLeft > 2;
      const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 2;
      setBounds((value) => value.previous === previous && value.next === next ? value : { previous, next });
    };
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => { observer.disconnect(); element.removeEventListener("scroll", measure); };
  }, [items.length]);

  function move(direction: number) {
    const element = track.current;
    const card = element?.firstElementChild;
    if (!element || !card) return;
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: (card.getBoundingClientRect().width + gap) * direction, behavior: reduced ? "instant" : "smooth" });
  }

  if (!items.length) return null;
  return <section id={id} className={`home-rail home-rail-${id}`} aria-labelledby={`${id}-title`}>
    <div className="home-rail-head">
      <div><p>{eyebrow}</p><h2 id={`${id}-title`} className="d">{title}</h2></div>
      <div className="home-rail-actions">
        {action}
        <div className="home-rail-arrows">
          <button type="button" aria-controls={trackId} aria-label={`Previous ${id === "sports" ? "sport" : "product"}`} disabled={!bounds.previous} onClick={() => move(-1)}>←</button>
          <button type="button" aria-controls={trackId} aria-label={`Next ${id === "sports" ? "sport" : "product"}`} disabled={!bounds.next} onClick={() => move(1)}>→</button>
        </div>
      </div>
    </div>
    <div ref={track} id={trackId} className="home-rail-track">
      {items.map(({ key, content }, index) => <HomeRevealItem key={key} index={index} className="home-rail-item">{content}</HomeRevealItem>)}
    </div>
  </section>;
}
