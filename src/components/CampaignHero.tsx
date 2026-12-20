"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Cues follow both cuts of scripts/campaign-storyboard.md.
const opening = "From the pitch to the court.";
const cues = [
  { at: 0.65, text: "Quality is in the details." },
  { at: 8.35, text: "Own the save." },
  { at: 11.35, text: "Rule the crease." },
  { at: 14.35, text: "Make your move." },
  { at: 17.35, text: "Bring the game." },
  { at: 20.5, text: "One brand. More ways to play." },
];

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

export function CampaignHero() {
  const film = useRef<HTMLVideoElement>(null);
  const [filmFailed, setFilmFailed] = useState(false);
  const [line, setLine] = useState(opening);

  function syncCaption(time: number) {
    setLine(cues.reduce((text, cue) => time >= cue.at ? cue.text : text, opening));
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const video = film.current;
    if (!video) return;
    video.muted = true;
    const syncPreference = () => {
      if (preference.matches) video.pause();
      else void video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  return (
    <header className="campaign-journey" id="hero" aria-labelledby="campaign-title">
      <div className="campaign-stage">
        <Image className="campaign-cover" src="/hero-all-sports.jpg" alt="" fill sizes="100vw" preload />
        {!filmFailed && <video
          ref={film}
          className="campaign-film"
          poster="/hero-all-sports.jpg"
          muted loop playsInline preload="none"
          aria-hidden="true"
          onPlay={(event) => syncCaption(event.currentTarget.currentTime)}
          onTimeUpdate={(event) => syncCaption(event.currentTarget.currentTime)}
          onSeeked={(event) => syncCaption(event.currentTarget.currentTime)}
          onError={() => { setFilmFailed(true); setLine(opening); }}
        >
          <source src="/yoza-multisport-film-mobile.mp4" type="video/mp4" media="(max-width: 699px)" />
          <source src="/yoza-multisport-film.mp4" type="video/mp4" />
        </video>}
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
