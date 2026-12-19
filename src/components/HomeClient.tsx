"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PageSeoSync } from "@/components/PageSeoSync";
import { SportLookbook, StoreScrollProgress } from "@/components/SportLookbook";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

export function HomeClient() {
  const { products, categories, siteContent } = useStore();

  const [sport, setSport] = useState("");
  const reduced = useReducedMotion();
  const sports = categories.filter((category) => category.active);
  const featured = products.filter((product) => !sport || product.category === sport).slice(0, 8);

  return (
    <main className="editorial-home">
      <PageSeoSync pageKey="home" />
      <StoreScrollProgress />
      <section className="editorial-hero" aria-labelledby="home-title">
        <div className="editorial-intro">
          <p className="editorial-kicker">YOZA PERFORMANCE / 001</p>
          <h1 id="home-title">{siteContent.heroTitleLine1} <em>{siteContent.heroTitleLine2}</em></h1>
          <p className="editorial-subtitle">{siteContent.heroSubtitle}</p>
          <div className="editorial-actions">
            <Link className="editorial-cta" href="/shop">Shop performance <span aria-hidden>↗</span></Link>
            <a href="#shop-by-sport">Explore sports <span aria-hidden>↓</span></a>
          </div>
        </div>
        <div className="editorial-hero-image">
          <Image src="/editorial-sport.jpg" alt="Sprinter launching on a cobalt indoor track" fill preload sizes="(max-width: 760px) 100vw, 60vw" />
          <span aria-hidden className="editorial-caption">01 / THE PERFORMANCE EDIT</span>
        </div>
      </section>

      <div className="sport-index" aria-label="Browse sports">
        {sports.map((category) => (
          <Link key={category.id} href={`/shop?cat=${encodeURIComponent(category.name)}`}>{category.name} <span aria-hidden>↗</span></Link>
        ))}
      </div>
      <div id="shop-by-sport"><SportLookbook categories={sports} /></div>

      <section className="editorial-section" aria-labelledby="featured-title">
        <header className="editorial-heading">
          <div><p className="editorial-kicker">The gear edit</p><h2 id="featured-title">Featured products</h2></div>
          <Link href="/shop">Shop all gear ↗</Link>
        </header>
        <div className="gear-filters" role="group" aria-label="Filter featured gear by sport">
          <button type="button" aria-pressed={!sport} onClick={() => setSport("")}>All gear</button>
          {sports.map((category) => <button key={category.id} type="button" aria-pressed={sport === category.name} onClick={() => setSport(category.name)}>{category.name}</button>)}
        </div>
        <p className="gear-count" role="status">Showing {featured.length} {featured.length === 1 ? "product" : "products"}</p>
        {featured.length ? <motion.div key={sport} className="pgrid editorial-products"
          initial={reduced ? false : { opacity: 0.4, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.24 }}>
          {featured.map((product) => <ProductCard key={product.id} product={product} />)}
        </motion.div> : <p>No featured gear in this category. <Link href="/shop">Browse the shop ↗</Link></p>}
      </section>
      <aside className="editorial-service" aria-label="Customer service">
        <Link href="/shipping-returns">Shipping &amp; returns ↗</Link>
        <Link href="/faq">Frequently asked questions ↗</Link>
        <Link href="/contact">Get in touch ↗</Link>
      </aside>
    </main>
  );
}
