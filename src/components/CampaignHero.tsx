"use client";

import Link from "next/link";
import { useState } from "react";
import { HeroRally } from "@/components/hero/HeroRally";

const opening = "From the pitch to the court.";

function AnimatedLetters({ text, offset = 0 }: { text: string; offset?: number }) {
  let order = offset;
  return <span aria-hidden="true">{text.split(" ").map((word, wordIndex) => (
    <span key={`${wordIndex}-${word}`}>
      {wordIndex > 0 && " "}
      <span className="campaign-word">{Array.from(word, (letter, index) => (
        <span key={index} className="campaign-letter" style={{ animationDelay: `${order++ * 22}ms` }}>{letter}</span>
      ))}</span>
    </span>
  ))}</span>;
}

export function CampaignHero({ ready = true }: { ready?: boolean }) {
  const [line, setLine] = useState(opening);

  return (
    <header className={`campaign-journey${ready ? "" : " is-intro-pending"}`} id="hero" aria-labelledby="campaign-title">
      <div className="campaign-stage">
        <div className="campaign-visual" aria-hidden="true">
          <HeroRally ready={ready} onCaption={setLine} />
        </div>
        <div className="campaign-information">
          <h1 id="campaign-title" className="d" aria-label="Gear for every game.">
            <AnimatedLetters text="Gear for" /><br /><AnimatedLetters text="every game." offset={7} />
          </h1>
          <div className="campaign-intro">
            <p key={line}><span className="campaign-readable">{line}</span><AnimatedLetters text={line} /></p>
          </div>
          <Link href="/shop" className="campaign-primary">Shop all gear <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </header>
  );
}
