"use client";

import Image from "next/image";
import Link from "next/link";
import { PageSeoSync } from "@/components/PageSeoSync";
import { SmartImage } from "@/components/MotionPrimitives";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

export function HomeClient() {
  const { products, categories, siteContent } = useStore();

  return (
    <main className="editorial-home">
      <PageSeoSync pageKey="home" />
      <section className="editorial-hero" aria-labelledby="home-title">
        <div className="editorial-intro">
          <p className="editorial-kicker">Yoza Impex / Performance essentials</p>
          <h1 id="home-title">{siteContent.heroTitleLine1} <em>{siteContent.heroTitleLine2}</em></h1>
          <p className="editorial-subtitle">{siteContent.heroSubtitle}</p>
          <div className="editorial-actions">
            <Link className="editorial-cta" href="/shop">Shop the collection <span aria-hidden>↗</span></Link>
            <a href="#shop-by-sport">Explore sports <span aria-hidden>↓</span></a>
          </div>
        </div>
        <div className="editorial-hero-image">
          <Image src="/editorial-sport.jpg" alt="Runner sprinting on a sunlit track" fill preload sizes="(max-width: 760px) 92vw, 54vw" />
          <span aria-hidden className="editorial-caption">01 / THE PERFORMANCE EDIT</span>
        </div>
      </section>

      <section id="shop-by-sport" className="editorial-section" aria-labelledby="sports-title">
        <header className="editorial-heading">
          <div><p className="editorial-kicker">Find your game</p><h2 id="sports-title">Shop by sport</h2></div>
          <Link href="/collections">All collections ↗</Link>
        </header>
        <div className="editorial-categories">
          {categories.filter((category) => category.active).slice(0, 3).map((category) => (
            <Link key={category.id} href={`/shop?cat=${encodeURIComponent(category.name)}`} className="editorial-category">
              <div className="editorial-category-image">
                <SmartImage key={category.imageUrl} src={category.imageUrl} imageIndexOrId={category.imageIndex} width={640} />
              </div>
              <span>{category.name}<span aria-hidden>↗</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="featured-title">
        <header className="editorial-heading">
          <div><p className="editorial-kicker">The gear edit</p><h2 id="featured-title">Featured products</h2></div>
          <Link href="/shop">Shop all gear ↗</Link>
        </header>
        <div className="pgrid editorial-products">
          {products.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
      <aside className="editorial-service" aria-label="Customer service">
        <Link href="/shipping-returns">Shipping &amp; returns ↗</Link>
        <Link href="/faq">Frequently asked questions ↗</Link>
        <Link href="/contact">Get in touch ↗</Link>
      </aside>
    </main>
  );
}
