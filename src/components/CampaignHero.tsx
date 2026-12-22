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

export function CampaignHero({ ready = true }: { ready?: boolean }) {
  const film = useRef<HTMLVideoElement>(null);
  const [filmFailed, setFilmFailed] = useState(false);
  const [filmStarted, setFilmStarted] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [line, setLine] = useState(opening);

  function syncCaption(time: number) {
    setLine(cues.reduce((text, cue) => time >= cue.at ? cue.text : text, opening));
  }

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 699px)");
    video.muted = true;

    const sourceFor = () =>
      phone.matches ? "/yoza-multisport-film-mobile.mp4" : "/yoza-multisport-film.mp4";

    // Fetch and start the film as soon as the hero mounts: the intro counter
    // and the rising curtain cover its opening, so the film is already
    // playing when the reveal happens — never a static poster first. The
    // collage poster only shows until the first frame is decoded (or as the
    // fallback for reduced motion, autoplay block, or a load error).
    const syncMedia = () => {
      if (preference.matches) {
        video.pause();
        setFilmStarted(false);
        setHasFrame(false);
        setLine(opening);
        return;
      }
      const source = sourceFor();
      if (video.getAttribute("src") !== source) {
        setFilmStarted(false);
        setHasFrame(false);
        setLine(opening);
        video.src = source;
        video.load();
      }
      // A preference toggle back to motion must restore visibility without
      // waiting for loadeddata, which does not refire for an unchanged src.
      if (video.readyState >= video.HAVE_CURRENT_DATA) setHasFrame(true);
      void video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };

    syncMedia();
    preference.addEventListener("change", syncMedia);
    phone.addEventListener("change", syncMedia);
    return () => {
      preference.removeEventListener("change", syncMedia);
      phone.removeEventListener("change", syncMedia);
    };
  }, []);

  return (
    <header className={`campaign-journey${ready ? "" : " is-intro-pending"}`} id="hero" aria-labelledby="campaign-title">
      <div className="campaign-stage">
        <div className="campaign-visual" aria-hidden="true">
          <Image className="campaign-cover campaign-cover-wide" src="/hero-all-sports.jpg" alt="" fill sizes="100vw" />
          <Image className="campaign-cover campaign-cover-phone" src="/yoza-campaign-mobile-poster.jpg" alt="" fill sizes="100vw" />
          {!filmFailed && <video
            ref={film}
            className={`campaign-film${hasFrame ? " has-frame" : ""}`}
            muted loop playsInline preload="auto"
            onLoadedData={() => setHasFrame(true)}
            onPlaying={(event) => { setFilmStarted(true); syncCaption(event.currentTarget.currentTime); }}
            onTimeUpdate={(event) => { if (filmStarted) syncCaption(event.currentTarget.currentTime); }}
            onError={() => { setFilmFailed(true); setLine(opening); }}
          />}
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
