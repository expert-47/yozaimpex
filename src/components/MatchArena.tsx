"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";
import { categoryPath, productPath } from "@/lib/site-config";
import styles from "./MatchArena.module.css";

const SCENES = [
  { sport: "Cricket", photo: "/hero-cricket.jpg", accent: "#ffb547", line: "Own the crease.", ball: "cricket",
    pitch: "M330 40h140v320H330zM300 90h200M300 310h200M385 90V66M400 90V66M415 90V66M385 334v-24M400 334v-24M415 334v-24" },
  { sport: "Football", photo: "/hero-gloves.jpg", accent: "#b6ff3c", line: "Keep it clean.", ball: "football",
    pitch: "M60 40h680v320H60zM400 40v320M400 140a60 60 0 1 0 .1 0M60 110h110v180H60M740 110H630v180h110" },
  { sport: "Hockey", photo: "/hero-hockey.jpg", accent: "#35c8ff", line: "Strike first.", ball: "hockey",
    pitch: "M60 40h680v320H60zM400 40v320M230 40v320M570 40v320M60 90a110 110 0 0 1 0 220M740 90a110 110 0 0 0 0 220" },
  { sport: "Basketball", photo: "/hero-team-balls.jpg", accent: "#ff7a2f", line: "Rise above.", ball: "basketball",
    pitch: "M60 40h680v320H60zM400 40v320M400 145a55 55 0 1 0 .1 0M60 80h60a130 120 0 0 1 0 240H60M740 80h-60a130 120 0 0 0 0 240h60" },
  { sport: "Running", photo: "/journal-running.jpg", accent: "#d6ff3f", line: "Outrun yesterday.", ball: "runner",
    pitch: "M180 60h440a140 140 0 0 1 0 280H180a140 140 0 0 1 0-280zM180 100h440a100 100 0 0 1 0 200H180a100 100 0 0 1 0-200z" },
  { sport: "Training", photo: "/journal-training.jpg", accent: "#ff4d6d", line: "One more rep.", ball: "plate",
    pitch: "M400 40a160 160 0 1 0 .1 0M400 90a110 110 0 1 0 .1 0M400 170a30 30 0 1 0 .1 0" },
] as const;

type Scene = (typeof SCENES)[number];

function Ball({ kind }: { kind: Scene["ball"] }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {kind === "cricket" && (<><circle cx="50" cy="50" r="46" fill="#a3121a" /><path d="M20 15q45 30 60 70M14 22q45 30 60 70" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" /></>)}
      {kind === "football" && (<><circle cx="50" cy="50" r="46" fill="#fff" /><path d="M50 32l18 13-7 21H39l-7-21zM50 4v28M94 37l-26 8M78 87L61 66M22 87l17-21M6 37l26 8" fill="#101318" stroke="#101318" strokeWidth="4" /></>)}
      {kind === "hockey" && (<><circle cx="50" cy="50" r="46" fill="#f4f6f8" />{[30, 50, 70].flatMap((x) => [30, 50, 70].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#c5ccd6" />))}</>)}
      {kind === "basketball" && (<><circle cx="50" cy="50" r="46" fill="#e2701d" /><path d="M4 50h92M50 4v92M18 18q30 32 0 64M82 18q-30 32 0 64" fill="none" stroke="#1b1008" strokeWidth="3" /></>)}
      {kind === "runner" && (<><circle cx="50" cy="54" r="42" fill="#101318" stroke="#d6ff3f" strokeWidth="6" /><path d="M50 54V28M50 54l18 10M38 6h24" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></>)}
      {kind === "plate" && (<><circle cx="50" cy="50" r="46" fill="#22262d" stroke="#ff4d6d" strokeWidth="5" /><circle cx="50" cy="50" r="12" fill="#cfd4dc" /><path d="M50 14v14M50 72v14M14 50h14M72 50h14" stroke="#cfd4dc" strokeWidth="6" /></>)}
    </svg>
  );
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 16}deg`);
}

function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
}

export function MatchArena() {
  const { products, categories, addItem, showToast } = useStore();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const scene = SCENES[index];
  const gear = products.filter((p) => p.category === scene.sport).slice(0, 3);

  // A sport with no category or products has no page yet, so link to the shop instead.
  const hasPage = gear.length > 0 || categories.some((c) => c.active && c.name === scene.sport);

  const next = useCallback(() => setIndex((i) => (i + 1) % SCENES.length), []);
  const playing = auto && inView && !reduced;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(next, 6000);
    return () => clearTimeout(timer);
  }, [playing, index, next]);

  const pick = (i: number) => {
    setAuto(false);
    setIndex(i);
  };

  const wipe = { duration: reduced ? 0 : 0.9, ease: [0.7, 0, 0.2, 1] } as const;

  return (
    <section
      ref={ref}
      className={styles.arena}
      style={{ "--accent": scene.accent } as React.CSSProperties}
      aria-labelledby="arena-title"
      onPointerDown={() => setAuto(false)}
      onFocus={() => setAuto(false)}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={scene.sport}
          className={styles.scene}
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          exit={{ opacity: 0.99 }}
          transition={wipe}
        >
          <motion.div
            className={styles.photo}
            style={{ backgroundImage: `url(${scene.photo})` }}
            initial={{ scale: reduced ? 1 : 1.18 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduced ? 0 : 7, ease: "easeOut" }}
          />
          <svg className={styles.pitch} viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <motion.path
              d={scene.pitch}
              initial={{ pathLength: reduced ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduced ? 0 : 2.2, delay: 0.3 }}
            />
          </svg>
        </motion.div>
      </AnimatePresence>

      {!reduced && (
        <motion.div
          key={`ball-${scene.sport}`}
          className={styles.ball}
          initial={{ left: "-12%", top: "62%", rotate: 0 }}
          animate={{ left: "112%", top: ["62%", "22%", "48%"], rotate: 900 }}
          transition={wipe}
        >
          <Ball kind={scene.ball} />
        </motion.div>
      )}

      <div className={styles.content}>
        <div>
          <span className={styles.eyebrow}>Match arena</span>
          <h2 id="arena-title" className="d">
            <motion.span key={scene.sport} initial={{ y: reduced ? 0 : "105%" }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: reduced ? 0 : 0.35 }}>
              {scene.sport}
            </motion.span>
          </h2>
          <p>{scene.line}</p>
          <Link className={styles.cta} href={hasPage ? categoryPath(scene.sport) : "/shop"}>
            {hasPage ? `Shop all ${scene.sport.toLowerCase()}` : "Browse all gear"} →
          </Link>
        </div>

        <ul className={styles.gear}>
          {gear.map((p, i) => (
            <motion.li
              key={p.id}
              initial={reduced ? false : { opacity: 0, y: 120, rotate: 8 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.55 + i * 0.12 }}
            >
              <div className={styles.card} onPointerMove={reduced ? undefined : tilt} onPointerLeave={untilt}>
                <Link href={productPath(p)}>
                  <span className={styles.shot}>
                    <SmartImage src={p.imageUrl} imageIndexOrId={p.imageIndex} alt="" width={500} />
                  </span>
                  <b>{p.name}</b>
                </Link>
                <span className={styles.buy}>
                  <strong>{formatPrice(p.price)}</strong>
                  <button
                    type="button"
                    aria-label={`Add ${p.name} to bag`}
                    onClick={() => {
                      addItem(p.id);
                      showToast(`${p.name} added to your bag`);
                    }}
                  >
                    +
                  </button>
                </span>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className={styles.tabs} role="group" aria-label="Choose a sport">
        {SCENES.map((s, i) => (
          <button key={s.sport} type="button" aria-pressed={i === index} onClick={() => pick(i)}>
            <i>{i === index && <em key={`${index}-${playing}`} className={playing ? styles.filling : undefined} />}</i>
            <span className={styles.icon}><Ball kind={s.ball} /></span>
            {s.sport}
          </button>
        ))}
      </div>
    </section>
  );
}
