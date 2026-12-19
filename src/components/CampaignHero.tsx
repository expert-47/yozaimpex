"use client";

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

export function CampaignHero() {
  const { categories } = useStore();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const chapter = chapters[index];
  const matchingCategory = categories.find((category) => category.active && chapter.matches.some((pattern) => pattern.test(category.name)));
  function step(direction: number) {
    setIndex((current) => (current + direction + chapters.length) % chapters.length);
  }

  return (
    <header className="campaign-journey" id="hero" aria-labelledby="campaign-title">
      <div className="campaign-stage">
        <div className="campaign-frames" aria-hidden="true"
          onTouchStart={(event) => { const point = event.touches[0]; touchStart.current = { x: point.clientX, y: point.clientY }; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - start.x;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(point.clientY - start.y)) step(dx < 0 ? 1 : -1);
          }}>
          {chapters.map((item, position) => (
            <div className={`campaign-frame${position === index ? " is-current" : ""}`} key={item.image}>
              <Image src={item.image} alt="" fill sizes="100vw" preload={position === 0} />
            </div>
          ))}
        </div>
        <div className="campaign-information">
          <p className="campaign-eyebrow">YOZA IMPEX / MULTISPORT EQUIPMENT</p>
          <h1 id="campaign-title" className="d">Gear for<br />every game.</h1>
          <p className="campaign-intro">From the pitch to the court, find equipment for the sport you play.</p>
          <div className="campaign-links">
            <Link href="/shop" className="campaign-primary">Shop all gear <span aria-hidden="true">↗</span></Link>
            {matchingCategory && <Link href={`/shop?cat=${encodeURIComponent(matchingCategory.name)}`} className="campaign-secondary">Shop {chapter.label.toLowerCase()} ↗</Link>}
          </div>
        </div>
        <div className="campaign-navigation">
          <div className="campaign-caption" aria-live="polite" aria-atomic="true">
            <p><span>{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span> {chapter.label}</p>
            <p>{chapter.copy}</p>
          </div>
          <div role="group" aria-label="Sports showcase chapters" className="campaign-chapters">
            {chapters.map((item, position) => <button key={item.label} type="button" aria-pressed={position === index} onClick={() => setIndex(position)}>{item.label}</button>)}
          </div>
          <a className="campaign-skip" href="#sports">Skip to collections <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </header>
  );
}
