"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { BrandLogo } from "@/components/BrandLogo";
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
import type { StoreProduct } from "@/types/store";

let hasPlayedIntro = false;

function TiltDropCard({
  product,
  isDraggingRef,
}: {
  product: StoreProduct;
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [6, -6]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 240,
    damping: 22,
  });

  const handlePointerMove = (e: MouseEvent<HTMLAnchorElement>) => {
    if (reduced || isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      style={
        reduced
          ? undefined
          : {
              transformPerspective: 700,
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }
      }
      className="cd"
    >
      <Link
        href={`/product/${product.id}`}
        style={{ display: "block" }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={(e) => {
          if (isDraggingRef.current) {
            e.preventDefault();
          }
        }}
      >
        <div
          className="im"
          style={{ background: getGradientStyle(product.imageIndex) }}
        >
          <SmartImage
            src={product.imageUrl}
            imageIndexOrId={product.imageIndex}
            alt={product.name}
            width={900}
          />
        </div>
        <b>{product.name}</b>
        <span>
          {product.category} · ${product.price}
        </span>
      </Link>
    </motion.div>
  );
}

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

export function HomeClient() {
  const { products, categories, siteContent } = useStore();
  const reduced = useReducedMotion();
  const [showLoader, setShowLoader] = useState(() => !hasPlayedIntro && !reduced);
  const [loaderCount, setLoaderCount] = useState(0);
  const [heroReady, setHeroReady] = useState(() => hasPlayedIntro || Boolean(reduced));

  // Loader counter + wipe
  const activeLoader = showLoader && !reduced;
  const isHeroReady = heroReady || Boolean(reduced);

  useEffect(() => {
    if (reduced || hasPlayedIntro) {
      hasPlayedIntro = true;
      return;
    }
    const controls = animate(0, 100, {
      duration: 1.0,
      ease: "easeOut",
      onUpdate: (val) => setLoaderCount(Math.round(val)),
      onComplete: () => {
        hasPlayedIntro = true;
        setTimeout(() => {
          setShowLoader(false);
          setHeroReady(true);
        }, 200);
      },
    });
    return () => controls.stop();
  }, [reduced]);

  // Global scroll parallax & marquee
  const { scrollY } = useScroll();
  const orbY = useTransform(scrollY, [0, 800], [0, 200]);
  const orbScale = useTransform(scrollY, [0, 800], [1, 1.32]);
  const h1Y = useTransform(scrollY, [0, 800], [0, -64]);
  const hpY = useTransform(scrollY, [0, 800], [0, 96]);
  const hpRotate = useTransform(scrollY, [0, 800], [0, 6.67]);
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
        sportsTrackRef.current.scrollWidth - window.innerWidth
      );
      setSportsTravel(travel);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const sportsX = useTransform(
    sportsProgress,
    [0, 1],
    ["0px", `-${sportsTravel}px`]
  );

  // Product carousel ("The drop")
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: trackRef });
  const barWidth = useTransform(scrollXProgress, [0, 1], ["20%", "100%"]);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const isDraggingRef = useRef(false);

  const handleTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !trackRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
    isDraggingRef.current = false;
    trackRef.current.style.scrollSnapType = "none";
  };

  useEffect(() => {
    const onPointerMove = (e: globalThis.PointerEvent) => {
      if (!dragState.current.active || !trackRef.current) return;
      const dx = e.clientX - dragState.current.startX;
      if (Math.abs(dx) > 4) {
        dragState.current.moved = true;
        isDraggingRef.current = true;
      }
      trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
    };
    const onPointerUp = () => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      if (trackRef.current) trackRef.current.style.scrollSnapType = "";
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 50);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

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
      <AnimatePresence>
        {activeLoader ? (
          <motion.div
            id="ld"
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <BrandLogo variant="dark" size="sm" />
            <b className="d" id="lc">
              {loaderCount}
            </b>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <header className="hero" id="hero">
        <motion.div
          className="orb"
          id="orb"
          aria-hidden="true"
          style={reduced ? undefined : { y: orbY, scale: orbScale }}
        />
        <motion.div
          className="hp"
          style={reduced ? undefined : { y: hpY, rotate: hpRotate }}
        >
          <SmartImage
            imageIndexOrId="photo-1461896836934-ffe607ba8211"
            alt="Athlete sprinting"
            width={900}
            priority
          />
        </motion.div>

        <motion.h1
          className="d"
          id="h1"
          style={reduced ? undefined : { y: h1Y }}
        >
          {[siteContent.heroTitleLine1, siteContent.heroTitleLine2].map((line, i) => (
            <span key={`${line}-${i}`} className="ln">
              <motion.span
                initial={reduced ? { y: 0 } : { y: "110%" }}
                animate={isHeroReady ? { y: 0 } : { y: "110%" }}
                transition={{
                  duration: 1.1,
                  ease: [0.16, 1, 0.3, 1],
                  delay: i * 0.12,
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        <div className="hero-bot">
          <p className="mut">{siteContent.heroSubtitle}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <MagneticLink href="#drop" className="btn">
              Shop the drop
            </MagneticLink>
            <MagneticLink href="#sports" className="btn ghost">
              Explore sports
            </MagneticLink>
          </div>
        </div>

        <svg className="badge" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path
              id="badgeCircle"
              d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"
            />
          </defs>
          <text
            fontSize="11"
            fontWeight="700"
            fill="#0E1116"
            letterSpacing="3"
          >
            <textPath href="#badgeCircle">
              NEW SEASON • NEW SEASON • NEW SEASON •
            </textPath>
          </text>
        </svg>
      </header>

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

      <Reveal className="trust">
        <div>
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
          <span>Free delivery over $75</span>
        </div>
        <div>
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
        </div>
        <div>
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
        </div>
        <div>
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
        </div>
      </Reveal>

      <section className="hs" id="sports" ref={sportsRef}>
        <div className="hs-s">
          <Reveal className="pad">
            <span className="mut">SHOP BY SPORT</span>
            <h2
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

      <section id="drop" style={{ padding: "12vh 0" }}>
        <Reveal
          className="pad"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 32,
          }}
        >
          <h2 className="d" style={{ fontSize: "clamp(48px,8vw,120px)" }}>
            The drop
          </h2>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              className="ar"
              id="pv"
              aria-label="Previous"
              onClick={() =>
                trackRef.current?.scrollBy({ left: -360, behavior: "smooth" })
              }
            >
              ←
            </button>
            <button
              type="button"
              className="ar"
              id="nx"
              aria-label="Next"
              onClick={() =>
                trackRef.current?.scrollBy({ left: 360, behavior: "smooth" })
              }
            >
              →
            </button>
          </div>
        </Reveal>

        <div
          className="trk"
          id="tk"
          ref={trackRef}
          onPointerDown={handleTrackPointerDown}
        >
          {dropProducts.map((product) => (
            <TiltDropCard
              key={product.id}
              product={product}
              isDraggingRef={isDraggingRef}
            />
          ))}
        </div>
        <div className="bar">
          <motion.i id="pb" style={{ width: barWidth }} />
        </div>
      </section>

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
