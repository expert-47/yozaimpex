"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";

const chapters = [
  { label: "All sports", title: "Gear for every game.", copy: "From the pitch to the court, explore the Yoza Impex sports equipment range.", image: "/hero-all-sports.jpg", matches: [] },
  { label: "Gloves", title: "Own the save.", copy: "Explore goalkeeper and sports gloves.", image: "/hero-gloves.jpg", matches: [/glove|goalkeeper/i] },
  { label: "Cricket", title: "Take your stance.", copy: "Explore cricket bats, balls and pads.", image: "/hero-cricket.jpg", matches: [/cricket/i] },
  { label: "Field hockey", title: "Make your move.", copy: "Discover field hockey sticks.", image: "/hero-hockey.jpg", matches: [/hockey/i] },
  { label: "Team balls", title: "Bring the game.", copy: "Explore equipment for rugby, volleyball, basketball and football.", image: "/hero-team-balls.jpg", matches: [/team balls|sports balls|^balls$/i] },
];

const desktopJourney = "(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

function CampaignFrame({ image, position, current, progress }: {
  image: string;
  position: number;
  current: boolean;
  progress: MotionValue<number>;
}) {
  const pageTurn = useTransform(progress, (value) => Math.max(0, Math.min(1, value * (chapters.length - 1) - position)));
  const edge = useTransform(pageTurn, (value) => `${(1 - value) * 100}%`);
  const shadow = useTransform(pageTurn, [0, 0.16, 0.84, 1], [0, 0.55, 0.55, 0]);
  return (
    <motion.div
      className={`campaign-frame${current ? " is-current" : ""}`}
      style={{ "--page-edge": edge, "--page-shadow": shadow, "--page-stack": chapters.length - position } as MotionStyle}
    >
      <Image src={image} alt="" fill sizes="100vw" preload={position === 0} />
    </motion.div>
  );
}

export function CampaignHero() {
  const { categories } = useStore();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const chapter = chapters[index];
  const matchingCategory = categories.find((category) => category.active && chapter.matches.some((pattern) => pattern.test(category.name)));
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  const pageProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.7 });

  useMotionValueEvent(pageProgress, "change", (value) => {
    if (window.matchMedia(desktopJourney).matches) {
      setIndex(Math.min(chapters.length - 1, Math.max(0, Math.round(value * (chapters.length - 1)))));
    }
  });

  function select(next: number) {
    const section = track.current;
    const pinned = stage.current;
    if (!section || !pinned) return;
    const target = (next + chapters.length) % chapters.length;
    if (window.matchMedia(desktopJourney).matches) {
      const travel = section.offsetHeight - pinned.offsetHeight;
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + travel * target / (chapters.length - 1), behavior: "smooth" });
    } else {
      setIndex(target);
    }
  }

  return (
    <header ref={track} className="campaign-journey" id="hero" aria-labelledby="campaign-title">
      <div ref={stage} className="campaign-stage">
        <div className="campaign-frames" aria-hidden="true"
          onTouchStart={(event) => { const point = event.touches[0]; touchStart.current = { x: point.clientX, y: point.clientY }; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - start.x;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(point.clientY - start.y)) select(index + (dx < 0 ? 1 : -1));
          }}>
          {chapters.map((item, position) => (
            <CampaignFrame key={item.image} image={item.image} position={position} current={position === index} progress={pageProgress} />
          ))}
        </div>
        <div className="campaign-information">
          <div className="campaign-chapter" key={chapter.label}>
            <p className="campaign-eyebrow">YOZA IMPEX / {String(index + 1).padStart(2, "0")} — {chapter.label}</p>
            <h1 id="campaign-title" className="d">{chapter.title}</h1>
            <p>{chapter.copy}</p>
          </div>
          <div className="campaign-links">
            <Link href="/shop" className="campaign-primary">Shop all gear <span aria-hidden="true">↗</span></Link>
            {matchingCategory && <Link href={`/shop?cat=${encodeURIComponent(matchingCategory.name)}`} className="campaign-secondary">Shop {chapter.label.toLowerCase()} ↗</Link>}
          </div>
        </div>
        <div className="campaign-navigation">
          <div role="group" aria-label="Sports showcase chapters" className="campaign-chapters">
            {chapters.map((item, position) => <button key={item.label} type="button" aria-pressed={position === index} onClick={() => select(position)}>{item.label}</button>)}
          </div>
          <a className="campaign-skip" href="#sports">Skip to collections <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </header>
  );
}
