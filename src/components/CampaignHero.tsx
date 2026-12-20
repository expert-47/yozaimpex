"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
// Cues follow both cuts of scripts/campaign-storyboard.md.
const opening = "From the pitch to the court.";
const cues = [
  { at: 0.65, text: "Quality is in the details." },
  { at: 8.35, text: "Gloves for the game." },
  { at: 11.35, text: "Ready for the crease." },
  { at: 14.35, text: "Take the field." },
  { at: 17.35, text: "Bring the team together." },
  { at: 20.5, text: "One brand. More ways to play." },
];

export function CampaignHero() {
  const film = useRef<HTMLVideoElement>(null);
  const [filmFailed, setFilmFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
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
      else void video.play().catch(() => setPlaying(false));
    };
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  function toggleFilm() {
    const video = film.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => { setPlaying(false); setFilmFailed(true); });
    else video.pause();
  }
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
          onPlay={(event) => { setPlaying(true); syncCaption(event.currentTarget.currentTime); }}
          onTimeUpdate={(event) => syncCaption(event.currentTarget.currentTime)}
          onSeeked={(event) => syncCaption(event.currentTarget.currentTime)}
          onPause={() => setPlaying(false)}
          onError={() => { setPlaying(false); setFilmFailed(true); setLine(opening); }}
        >
          <source src="/yoza-multisport-film-mobile.mp4" type="video/mp4" media="(max-width: 699px)" />
          <source src="/yoza-multisport-film.mp4" type="video/mp4" />
        </video>}
        <div className="campaign-information">
          <p className="campaign-eyebrow">YOZA IMPEX / MULTISPORT EQUIPMENT</p>
          <h1 id="campaign-title" className="d">Gear for<br />every game.</h1>
          <div className="campaign-intro">
            <p key={line} className={line === opening ? undefined : "campaign-cue"}>{line}</p>
          </div>
          <Link href="/shop" className="campaign-primary">Shop all gear <span aria-hidden="true">↗</span></Link>
        </div>
        {filmFailed ? <a className="campaign-film-control" href="/yoza-multisport-film.mp4">Open campaign film ↗</a> : <button className="campaign-film-control" type="button" onClick={toggleFilm}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span> {playing ? "Pause film" : "Play campaign film"}
        </button>}
      </div>
    </header>
  );
}
