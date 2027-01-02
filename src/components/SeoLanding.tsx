import Link from "next/link";
import { FeaturedDropCard } from "@/components/FeaturedDropCard";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/MotionPrimitives";
import type { FaqItem } from "@/lib/seo-taxonomy";
import {
  buildBreadcrumb,
  buildCollectionPage,
  buildFaqPage,
  buildGraph,
  type BreadcrumbItem,
} from "@/lib/structured-data";
import type { StoreProduct } from "@/types/store";

export interface SubcategoryLink {
  slug: string;
  categorySlug: string;
  title: string;
  primaryKeyword?: string;
  count: number;
  /** Custom destination (admin subcategories point at the filtered shop). */
  href?: string;
}

export interface GuideLink {
  title: string;
  path: string;
}

/**
 * Shared server-rendered landing layout for category and subcategory pages:
 * one H1 matching the primary keyword, buying intro, subcategory links,
 * product grid, guides, FAQs and CollectionPage/Breadcrumb/FAQ schema.
 */
export function SeoLanding({
  kicker,
  h1,
  description,
  intro,
  products,
  path,
  breadcrumb,
  subcategories,
  guides,
  faqs,
  gridHeading,
}: {
  kicker: string;
  h1: string;
  description: string;
  intro: string[];
  products: StoreProduct[];
  path: string;
  breadcrumb: BreadcrumbItem[];
  subcategories?: SubcategoryLink[];
  guides?: GuideLink[];
  faqs: FaqItem[];
  gridHeading: string;
}) {
  return (
    <main>
      <header className="ph">
        <span className="page-kicker mut">{kicker}</span>
        <h1 className="d">{h1}</h1>
        {intro[0] ? <p>{intro[0]}</p> : null}
      </header>

      {subcategories && subcategories.length > 0 ? (
        <section className="sec" aria-labelledby="subcategories-heading">
          <div className="sh">
            <h2 id="subcategories-heading" className="type-section-title">
              Shop by subcategory
            </h2>
          </div>
          <div className="tiles" style={{ padding: 0 }}>
            {subcategories.map((sub) => (
              <Link
                key={`${sub.categorySlug}-${sub.slug}`}
                href={sub.href ?? `/${sub.categorySlug}/${sub.slug}`}
                className="tl"
                style={{ display: "flex" }}
              >
                <span style={{ fontSize: 13, opacity: 0.85 }}>
                  {sub.count} product{sub.count === 1 ? "" : "s"}
                </span>
                <span className="type-section-title case-normal">{sub.title}</span>
                <b style={{ color: "#D6FF3F", marginTop: 10 }}>
                  {sub.primaryKeyword ? `${sub.primaryKeyword} →` : "Browse →"}
                </b>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="sec" aria-labelledby="products-heading">
        <div className="sh">
          <h2 id="products-heading" className="type-section-title">
            {gridHeading}
          </h2>
          <span className="mut">
            {products.length} product{products.length === 1 ? "" : "s"} ·
            Prices in GBP
          </span>
        </div>
        {products.length > 0 ? (
          <div className="pgrid">
            {products.map((product, idx) => (
              <Reveal key={product.id} delay={Math.min(idx * 0.05, 0.35)}>
                <FeaturedDropCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="box">
            <p className="mut" style={{ margin: 0 }}>
              No products are available in this category right now — check
              back soon or browse the full shop.
            </p>
          </div>
        )}
      </section>

      {intro.slice(1).length > 0 ? (
        <div className="prose">
          {intro.slice(1).map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
      ) : null}

      {guides && guides.length > 0 ? (
        <section className="sec" aria-labelledby="guides-heading">
          <div className="sh">
            <h2 id="guides-heading" className="type-section-title">
              Guides &amp; help
            </h2>
          </div>
          <ul style={{ lineHeight: 2 }}>
            {guides.map((guide) => (
              <li key={guide.path}>
                <Link href={guide.path} style={{ textDecoration: "underline" }}>
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="sec" aria-labelledby="faq-heading">
          <div className="sh">
            <h2 id="faq-heading" className="type-section-title">
              Questions answered
            </h2>
          </div>
          <div className="wrap">
            {faqs.map((faq) => (
              <details key={faq.question} className="acc">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <JsonLd
        data={buildGraph([
          buildCollectionPage({
            name: h1,
            description,
            path,
            products,
          }),
          buildBreadcrumb(breadcrumb),
          ...(faqs.length > 0 ? [buildFaqPage(faqs)] : []),
        ])}
      />
    </main>
  );
}
