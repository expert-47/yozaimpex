"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";

const sports = [
  { label: "Gloves", detail: "Goalkeeper & sports gloves", image: "/hero-gloves.jpg", match: /glove|goalkeeper/i },
  { label: "Cricket", detail: "Bats, balls & pads", image: "/hero-cricket.jpg", match: /cricket/i },
  { label: "Field Hockey", detail: "Field hockey sticks", image: "/hero-hockey.jpg", match: /hockey/i },
  { label: "Team Balls", detail: "Rugby, volleyball & basketball", image: "/hero-team-balls.jpg", match: /team balls|sports balls|^balls$/i },
];

export function CampaignHero() {
  const { categories } = useStore();
  const gallery = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [filmFailed, setFilmFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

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
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const element = gallery.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRevealed(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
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
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setPlaying(false); setFilmFailed(true); }}
        >
          <source src="/yoza-multisport-film-mobile.mp4" type="video/mp4" media="(max-width: 699px)" />
          <source src="/yoza-multisport-film.mp4" type="video/mp4" />
        </video>}
        <div className="campaign-information">
          <p className="campaign-eyebrow">YOZA IMPEX / MULTISPORT EQUIPMENT</p>
          <h1 id="campaign-title" className="d">Gear for<br />every game.</h1>
          <p className="campaign-intro">From the pitch to the court, find equipment for the sport you play.</p>
          <Link href="/shop" className="campaign-primary">Shop all gear <span aria-hidden="true">↗</span></Link>
        </div>
        {filmFailed ? <a className="campaign-film-control" href="/yoza-multisport-film.mp4">Open campaign film ↗</a> : <button className="campaign-film-control" type="button" onClick={toggleFilm}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span> {playing ? "Pause film" : "Play campaign film"}
        </button>}
      </div>
      <section className="campaign-gallery" aria-labelledby="campaign-gallery-title">
        <div className="campaign-gallery-heading">
          <h2 id="campaign-gallery-title">Explore the range</h2>
          <a href="#sports">All collections <span aria-hidden="true">↓</span></a>
        </div>
        <div ref={gallery} className={`campaign-tiles${revealed ? " is-revealed" : ""}`}>
          {sports.map(({ label, detail, image, match }) => {
            const category = categories.find((item) => item.active && match.test(item.name));
            const content = <>
              <div className="campaign-tile-image"><Image src={image} alt="" fill sizes="(max-width: 699px) 50vw, 25vw" /></div>
              <div className="campaign-tile-copy"><h3>{label}{category && <span aria-hidden="true">↗</span>}</h3><p>{detail}</p></div>
            </>;
            return category ? <Link key={label} className="campaign-tile" href={`/shop?cat=${encodeURIComponent(category.name)}`}>{content}</Link>
              : <article key={label} className="campaign-tile">{content}</article>;
          })}
        </div>
      </section>
    </header>
  );
}
