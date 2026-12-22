"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Link from "next/link";
import { CampaignHero } from "@/components/CampaignHero";
import { BrandLogo } from "@/components/BrandLogo";
import { HomeRail, HomeRevealItem } from "@/components/HomeRail";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MagneticLink,
  Reveal,
  SmartImage,
} from "@/components/MotionPrimitives";
import { PageSeoSync } from "@/components/PageSeoSync";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import {
  STATEMENT_TEXT,
  TESTIMONIALS,
  getGradientStyle,
} from "@/data/catalog";
function StatementWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const isHighlight = /harder|squad/.test(word);
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(progress, [start, end], [0.15, 1]);

  return (
    <>
      <motion.span
        className={isHighlight ? "hl" : undefined}
        style={{ opacity: reduced ? 1 : opacity, display: "inline-block" }}
      >
        {word}
      </motion.span>{" "}
    </>
  );
}

function StatCounter({
  end,
  decimal = false,
  suffix,
  label,
}: {
  end: number;
  decimal?: boolean;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, end, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(decimal ? (latest / 10).toFixed(1) : String(Math.round(latest)));
      },
    });
    return () => controls.stop();
  }, [inView, end, decimal, reduced]);

  const shown = reduced ? (decimal ? (end / 10).toFixed(1) : String(end)) : display;

  return (
    <div ref={ref}>
      <b className="d">
        <span>{shown}</span>
        {suffix}
      </b>
      <p className="mut">{label}</p>
    </div>
  );
}

const BEST_TABS = ["All", "Football", "Running", "Training", "Cricket"] as const;
const SPOTLIGHT_COLORS = [
  { name: "Blue", hex: "#2D4BFF" },
  { name: "Black", hex: "#0E1116" },
  { name: "Volt", hex: "#D6FF3F" },
] as const;

let introPlayed = false;

export function HomeClient() {
  const { products, categories, siteContent } = useStore();
  const reduced = useReducedMotion();
  const [showIntro, setShowIntro] = useState(() => !introPlayed);
  const [introReady, setIntroReady] = useState(() => introPlayed);
  const [introCount, setIntroCount] = useState(0);

  useEffect(() => {
    if (reduced || introPlayed) return;
    let hold: ReturnType<typeof setTimeout> | undefined;
    const counter = animate(0, 100, {
      duration: 1,
      ease: "easeOut",
      onUpdate: (value) => setIntroCount(Math.round(value)),
      onComplete: () => {
        hold = setTimeout(() => {
          introPlayed = true;
          // Arm the hero film as the curtain starts to rise, so the reveal
          // shows the film already playing instead of a static poster.
          setIntroReady(true);
          setShowIntro(false);
        }, 120);
      },
    });
    return () => { counter.stop(); clearTimeout(hold); };
  }, [reduced]);

  const { scrollY } = useScroll();
  const marqueeX = useTransform(scrollY, (v) => -((v * 0.5) % 1200));

  // Horizontal sports section
  const sportsRef = useRef<HTMLElement>(null);
  const sportsTrackRef = useRef<HTMLDivElement>(null);
  const [sportsTravel, setSportsTravel] = useState(0);
  const { scrollYProgress: sportsProgress } = useScroll({
    target: sportsRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const measure = () => {
      if (!sportsTrackRef.current) return;
      const travel = Math.max(
        0,
        sportsTrackRef.current.scrollWidth - sportsTrackRef.current.clientWidth
      );
      setSportsTravel(travel);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [categories]);

  const sportsX = useTransform(
    sportsProgress,
    [0, 1],
    ["0px", `-${sportsTravel}px`]
  );

  // Best sellers filter tabs
  const [activeTab, setActiveTab] = useState<string>("All");
  const [gridFading, setGridFading] = useState(false);
  const filteredBest = useMemo(
    () =>
      products
        .filter((p) => activeTab === "All" || p.category === activeTab)
        .slice(0, 8),
    [products, activeTab]
  );

  const switchTab = (tab: string) => {
    if (tab === activeTab) return;
    setGridFading(true);
    setTimeout(() => {
      setActiveTab(tab);
      setGridFading(false);
    }, 200);
  };

  // Spotlight color swatch state
  const [spotlightColor, setSpotlightColor] = useState(0);

  // Countdown timer (client-side to avoid hydration mismatch)
  const [countdown, setCountdown] = useState({
    days: "03",
    hrs: "05",
    min: "00",
    sec: "00",
  });

  useEffect(() => {
    const end = Date.now() + 3 * 864e5 + 5 * 36e5;
    const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
    const update = () => {
      const d = Math.max(0, end - Date.now());
      setCountdown({
        days: pad(d / 864e5),
        hrs: pad((d % 864e5) / 36e5),
        min: pad((d % 36e5) / 6e4),
        sec: pad((d % 6e4) / 1e3),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Statement scroll progress
  const statementRef = useRef<HTMLElement>(null);
  const statementWords = useMemo(() => STATEMENT_TEXT.split(" "), []);
  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.85", "end 0.7"],
  });

  // Testimonials slider
  const [reviewIndex, setReviewIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  const dropProducts = products.slice(0, 8);
  const activeSports = categories.filter((c) => c.active);

  return (
    <>
      <PageSeoSync pageKey="home" />
      <AnimatePresence onExitComplete={() => setIntroReady(true)}>
        {showIntro && !reduced && <motion.div id="ld" aria-hidden="true" initial={false}
          exit={{ y: "-100%" }} transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}>
          <BrandLogo variant="dark" size="sm" />
          <b className="d">{introCount}</b>
        </motion.div>}
      </AnimatePresence>
      <CampaignHero ready={introReady || Boolean(reduced)} />

      <div className="mq" aria-hidden="true">
        <motion.div
          className="d"
          id="mq"
          style={reduced ? undefined : { x: marqueeX }}
        >
          Football ✦ Running ✦ Cricket ✦ Training ✦ Basketball ✦ Football ✦
          Running ✦ Cricket ✦ Training ✦ Basketball ✦ Football ✦ Running ✦
          Cricket ✦ Training ✦ Basketball ✦
        </motion.div>
      </div>

      <section className="trust home-trust" aria-label="Shopping benefits">
        <HomeRevealItem index={0}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
            <circle cx="7" cy="18" r="1.6" />
            <circle cx="17" cy="18" r="1.6" />
          </svg>
          <span>Free delivery over ${siteContent.freeShippingThreshold}</span>
        </HomeRevealItem>
        <HomeRevealItem index={1}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" />
          </svg>
          <span>30-day easy returns</span>
        </HomeRevealItem>
        <HomeRevealItem index={2}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>Secure payments</span>
        </HomeRevealItem>
        <HomeRevealItem index={3}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z" />
          </svg>
          <span>24/7 support</span>
        </HomeRevealItem>
      </section>

      <section className={`hs${sportsTravel > 0 ? " hs-scrollable" : ""}`} id="sports" aria-labelledby="sports-title" ref={sportsRef}>
        <div className="hs-s">
          <Reveal className="pad">
            <span className="mut">SHOP BY SPORT</span>
            <h2
              id="sports-title"
              className="d"
              style={{ fontSize: "clamp(40px,6vw,90px)", marginTop: 8 }}
            >
              Pick your game
            </h2>
          </Reveal>
          <motion.div
            className="hs-t"
            id="ht"
            ref={sportsTrackRef}
            style={
              reduced
                ? undefined
                : sportsTravel > 0
                  ? { x: sportsX }
                  : undefined
            }
          >
            {activeSports.map((panel, idx) => (
              <Link
                key={panel.id}
                href={`/shop?cat=${encodeURIComponent(panel.name)}`}
                className="pn"
                style={{ background: getGradientStyle(panel.gradientIndex) }}
              >
                <SmartImage
                  src={panel.imageUrl}
                  imageIndexOrId={panel.imageIndex}
                  alt={panel.name}
                  width={900}
                />
                <i>
                  0{idx + 1} / 0{activeSports.length}
                </i>
                <h3 className="d">{panel.name}</h3>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      <HomeRail id="drop" title="The drop" eyebrow="Featured gear"
        action={<Link href="/shop">Shop all gear <span aria-hidden="true">↗</span></Link>}
        items={dropProducts.map((product) => ({ key: product.id, content: <ProductCard product={product} /> }))} />

      <section className="sec">
        <Reveal className="sh">
          <h2 className="d">Best sellers</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {BEST_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`ch ${activeTab === tab ? "on" : ""}`}
                onClick={() => switchTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div
            className="pgrid"
            id="bs"
            style={{ opacity: gridFading ? 0 : 1 }}
          >
            {filteredBest.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Reveal>

        <div style={{ textAlign: "center", marginTop: 40 }}>
          <MagneticLink href="/shop" className="btn ghost">
            View all products
          </MagneticLink>
        </div>
      </section>

      <section className="sec">
        <div className="sp">
          <Reveal className="bi" id="spi">
            <SmartImage imageIndexOrId={1} alt="AeroStride Runner" width={900} />
          </Reveal>
          <Reveal>
            <span
              className="mut"
              style={{
                fontWeight: 600,
                letterSpacing: ".12em",
                fontSize: 13,
              }}
            >
              PRODUCT SPOTLIGHT
            </span>
            <h2
              className="d"
              style={{
                fontSize: "clamp(48px,7vw,110px)",
                margin: "12px 0 16px",
              }}
            >
              AeroStride Runner
            </h2>
            <p
              style={{ fontSize: 18, lineHeight: 1.7, maxWidth: 480 }}
              className="mut"
            >
              Featherlight cushioning, a carbon-fibre plate and a knit upper that
              moves with you. Built for the last kilometre.
            </p>
            <p style={{ fontSize: 30, fontWeight: 700, margin: "20px 0" }}>
              $149
            </p>
            <div style={{ marginBottom: 24 }}>
              {SPOTLIGHT_COLORS.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  aria-label={color.name}
                  className={`sw ${spotlightColor === idx ? "on" : ""}`}
                  style={{ background: color.hex }}
                  onClick={() => setSpotlightColor(idx)}
                />
              ))}
            </div>
            <MagneticLink href="/product/2" className="btn">
              View product
            </MagneticLink>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <section className="deal" style={{ marginTop: 96 }}>
          <div>
            <span
              style={{
                fontWeight: 700,
                letterSpacing: ".12em",
                fontSize: 13,
              }}
            >
              {siteContent.saleBannerEyebrow}
            </span>
            <h2 className="d" style={{ marginTop: 10 }}>
              {siteContent.saleBannerTitle.split("\n").map((line, i) => (
                <span key={i}>
                  {i > 0 ? <br /> : null}
                  {line}
                </span>
              ))}
            </h2>
            <MagneticLink
              href="/shop"
              className="btn"
              style={{ marginTop: 28 }}
            >
              Shop the sale
            </MagneticLink>
          </div>
          <div className="cdn" id="cd" aria-label="Sale countdown">
            <div>
              <b>{countdown.days}</b>
              <span>DAYS</span>
            </div>
            <div>
              <b>{countdown.hrs}</b>
              <span>HRS</span>
            </div>
            <div>
              <b>{countdown.min}</b>
              <span>MIN</span>
            </div>
            <div>
              <b>{countdown.sec}</b>
              <span>SEC</span>
            </div>
          </div>
        </section>
      </Reveal>

      <section className="st" id="st" ref={statementRef}>
        {statementWords.map((word, index) => (
          <StatementWord
            key={`${word}-${index}`}
            word={word}
            index={index}
            total={statementWords.length}
            progress={statementProgress}
          />
        ))}
      </section>

      <section className="sts" id="sts">
        <StatCounter end={120} suffix="K+" label="Athletes equipped" />
        <StatCounter end={48} suffix="h" label="Average delivery" />
        <StatCounter end={49} decimal suffix="/10" label="Average rating" />
      </section>

      <section className="sec">
        <Reveal className="sh">
          <h2 className="d">Loved by players</h2>
        </Reveal>
        <Reveal className="tq">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={reviewIndex}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 1 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {TESTIMONIALS[reviewIndex].quote}
              <footer
                style={{
                  all: "unset",
                  display: "block",
                  fontSize: 16,
                  marginTop: 20,
                  fontWeight: 400,
                }}
                className="mut"
              >
                {TESTIMONIALS[reviewIndex].author}
              </footer>
            </motion.blockquote>
          </AnimatePresence>

          <div className="dots" id="dt">
            {TESTIMONIALS.map((item, idx) => (
              <button
                key={item.author}
                type="button"
                className={reviewIndex === idx ? "on" : undefined}
                aria-label={`Review ${idx + 1}`}
                onClick={() => setReviewIndex(idx)}
              />
            ))}
          </div>
        </Reveal>
      </section>

      <section className="sec">
        <Reveal className="sh">
          <h2 className="d">@yozaimpex</h2>
          <a
            href="https://instagram.com/yozaimpex"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 600 }}
          >
            Follow us →
          </a>
        </Reveal>
        <Reveal className="igg" id="ig">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <a
              key={i}
              href="https://instagram.com/yozaimpex"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram post ${i + 1}`}
            >
              <SmartImage imageIndexOrId={i + 2} alt={`Instagram post ${i + 1}`} />
            </a>
          ))}
        </Reveal>
      </section>
    </>
  );
}
