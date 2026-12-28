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
import { HomeBestSellers } from "@/components/HomeBestSellers";
import { HomeFeaturedDrop } from "@/components/HomeFeaturedDrop";
import { HomeRevealItem } from "@/components/HomeRail";
import { ProductRail } from "@/components/ProductRail";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Reveal, SmartImage } from "@/components/MotionPrimitives";
import { HomePromotionCarousel } from "@/components/HomePromotionCarousel";
import { useStore } from "@/context/StoreContext";
import { HomeProductSpotlight } from "@/components/HomeProductSpotlight";
import { HomeReviewsSlider } from "@/components/HomeReviewsSlider";
import { STATEMENT_TEXT, getGradientStyle } from "@/data/catalog";
import { formatPrice } from "@/lib/money";
import { categoryPath } from "@/lib/site-config";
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

let introPlayed = false;

export function HomeClient() {
  const { products, categories, siteContent, homePromotions } = useStore();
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

  // Statement scroll progress
  const statementRef = useRef<HTMLElement>(null);
  const statementWords = useMemo(() => STATEMENT_TEXT.split(" "), []);
  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.85", "end 0.7"],
  });

  const dropProducts = products.slice(0, 8);
  const activeSports = categories.filter((c) => c.active);

  return (
    <>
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
          <span>Free UK delivery over {formatPrice(siteContent.freeShippingThreshold)}</span>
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

      <ProductRail />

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
                href={categoryPath(panel.name)}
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

      <HomeFeaturedDrop products={dropProducts} />

      <HomeBestSellers products={products} />

      <HomeProductSpotlight />

      {homePromotions.length > 0 ? (
        <Reveal>
          <HomePromotionCarousel promotions={homePromotions} />
        </Reveal>
      ) : null}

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

      <section className="sec player-reviews-sec" id="reviews">
        <Reveal className="sh">
          <h2 className="d">Loved by players</h2>
        </Reveal>
        <Reveal>
          <HomeReviewsSlider />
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
