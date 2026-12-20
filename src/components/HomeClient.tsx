"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { CampaignHero } from "@/components/CampaignHero";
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

export function HomeClient() {
  const { products, categories, siteContent } = useStore();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const marqueeX = useTransform(scrollY, (v) => -((v * 0.5) % 1200));

  const [activeTab, setActiveTab] = useState("All");
  const bestSellers = useMemo(() => products.filter((product) => product.tag?.toUpperCase() === "BEST SELLER"), [products]);
  const featured = useMemo(() => products.filter((product) => product.featured), [products]);
  const discoveryProducts = bestSellers.length ? bestSellers : featured.length ? featured : products;
  const discoveryTitle = bestSellers.length ? "Best sellers" : "Featured gear";
  const filterTabs = ["All", ...new Set(discoveryProducts.map((product) => product.category).filter((name) => name && name !== "All"))];
  const selectedTab = filterTabs.includes(activeTab) ? activeTab : "All";
  const filteredBest = discoveryProducts.filter((product) => selectedTab === "All" || product.category === selectedTab).slice(0, 8);
  const spotlightProduct = featured[0] ?? products[0];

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
      <CampaignHero />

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

      <HomeRail id="sports" title="Pick your game" eyebrow="Shop by sport"
        action={<Link href="/collections">All collections <span aria-hidden="true">↗</span></Link>}
        items={activeSports.map((panel) => ({
          key: panel.id,
          content: <Link href={`/shop?cat=${encodeURIComponent(panel.name)}`} className="home-sport-card" style={{ background: getGradientStyle(panel.gradientIndex) }}>
            <SmartImage src={panel.imageUrl} imageIndexOrId={panel.imageIndex} width={900} />
            <h3>{panel.name}</h3><span aria-hidden="true">↗</span>
          </Link>,
        }))} />

      <HomeRail id="drop" title="The drop" eyebrow="Featured gear"
        action={<Link href="/shop">Shop all gear <span aria-hidden="true">↗</span></Link>}
        items={dropProducts.map((product) => ({ key: product.id, content: <ProductCard product={product} /> }))} />

      {discoveryProducts.length > 0 && <section className="sec home-featured" aria-labelledby="home-featured-title">
        <HomeRevealItem className="sh">
          <div><p className="home-section-kicker">Explore the catalog</p><h2 className="d" id="home-featured-title">{discoveryTitle}</h2></div>
          <div className="home-featured-filters" role="group" aria-label="Filter featured gear by sport">
            {filterTabs.map((tab) => (
              <button key={tab} type="button" className={`ch ${selectedTab === tab ? "on" : ""}`} aria-pressed={selectedTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>
            ))}
          </div>
        </HomeRevealItem>
        <HomeRevealItem>
          <motion.div key={selectedTab} className="pgrid" id="bs"
            initial={reduced ? false : { opacity: 0.65, y: 5 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.23, ease: "easeOut" }}>
            {filteredBest.map((product) => <ProductCard key={product.id} product={product} />)}
          </motion.div>
        </HomeRevealItem>
        <div className="home-featured-more"><Link href="/shop" className="btn ghost">View all products</Link></div>
      </section>}

      {spotlightProduct && <section className="sec home-spotlight" aria-labelledby="home-spotlight-title">
        <div className="sp">
          <HomeRevealItem className="bi home-spotlight-image" key={spotlightProduct.id}>
            <SmartImage src={spotlightProduct.imageUrl} imageIndexOrId={spotlightProduct.imageIndex} alt={spotlightProduct.name} width={900} />
          </HomeRevealItem>
          <HomeRevealItem index={1}>
            <p className="home-section-kicker">Product spotlight</p>
            <h2 className="d" id="home-spotlight-title">{spotlightProduct.name}</h2>
            <p className="mut home-spotlight-description">{spotlightProduct.description}</p>
            <p className="home-spotlight-price">${spotlightProduct.price}</p>
            <Link href={`/product/${spotlightProduct.id}`} className="btn">View product</Link>
          </HomeRevealItem>
        </div>
      </section>}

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

      <section className="st home-brand-story" id="st" aria-labelledby="home-story-title">
        <HomeRevealItem>
          <p className="home-section-kicker">The Yoza Impex story</p>
          <h2 id="home-story-title">{STATEMENT_TEXT}</h2>
        </HomeRevealItem>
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
