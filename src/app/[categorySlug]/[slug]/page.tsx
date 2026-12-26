import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { SeoLanding } from "@/components/SeoLanding";
import { buildMetadata } from "@/lib/page-metadata";
import {
  activeSubcategories,
  getCategorySeo,
  getSubcategory,
  productsForSubcategory,
  type SubcategorySeo,
} from "@/lib/seo-taxonomy";
import {
  fetchProductReviewsServer,
  fetchProductsServer,
  fetchSiteContentServer,
} from "@/lib/server-store";
import { categorySlug } from "@/lib/site-config";
import {
  buildBreadcrumb,
  buildGraph,
  buildProduct,
  productImages,
} from "@/lib/structured-data";
import { slugify, truncateDescription } from "@/lib/text-utils";
import type { StoreProduct } from "@/types/store";

type PageProps = { params: Promise<{ categorySlug: string; slug: string }> };

type Resolved =
  | { kind: "subcategory"; sub: SubcategorySeo; products: StoreProduct[] }
  | { kind: "product"; product: StoreProduct };

async function resolveRoute(rawCategory: string, rawSlug: string): Promise<Resolved | null> {
  const catSlug = slugify(rawCategory);
  const slug = slugify(decodeURIComponent(rawSlug));
  const products = await fetchProductsServer();

  // 1) Keyword subcategory landing page — only when we stock matching items.
  const sub = getSubcategory(catSlug, slug);
  if (sub) {
    const subProducts = productsForSubcategory(sub, products);
    if (subProducts.length > 0) {
      return { kind: "subcategory", sub, products: subProducts };
    }
  }

  // 2) Product page under its category: /{category}/{product-slug}.
  const product =
    products.find((p) => p.slug === slug && categorySlug(p.category) === catSlug) ??
    products.find((p) => p.slug === slug);
  if (product) return { kind: "product", product };

  return null;
}

export async function generateStaticParams() {
  const products = await fetchProductsServer();
  const params: { categorySlug: string; slug: string }[] = [];
  for (const product of products) {
    if (product.slug) {
      params.push({ categorySlug: categorySlug(product.category), slug: product.slug });
    }
  }
  for (const sub of activeSubcategories(products)) {
    params.push({ categorySlug: sub.categorySlug, slug: sub.slug });
  }
  return params;
}

export async function generateMetadata({ params }: PageProps) {
  const { categorySlug: rawCategory, slug: rawSlug } = await params;
  const resolved = await resolveRoute(rawCategory, rawSlug);
  if (!resolved) {
    return { title: "Page not found", robots: { index: false, follow: false } };
  }
  if (resolved.kind === "subcategory") {
    const { sub } = resolved;
    return buildMetadata({
      title: sub.title,
      description: sub.description,
      path: `/${sub.categorySlug}/${sub.slug}`,
      images: resolved.products[0] ? productImages(resolved.products[0]) : undefined,
    });
  }
  const { product } = resolved;
  const description = `${truncateDescription(product.description, 120)} ${product.name} in ${product.category} — GBP price with UK delivery over £75 free.`;
  return buildMetadata({
    title: `${product.name} | ${product.category}`,
    description: description.slice(0, 165),
    path: `/${categorySlug(product.category)}/${product.slug}`,
    images: productImages(product),
  });
}

export default async function CategoryChildPage({ params }: PageProps) {
  const { categorySlug: rawCategory, slug: rawSlug } = await params;
  const resolved = await resolveRoute(rawCategory, rawSlug);
  if (!resolved) notFound();

  if (resolved.kind === "subcategory") {
    const { sub, products } = resolved;
    return (
      <SeoLanding
        kicker={`${sub.categoryName.toUpperCase()} · ${sub.primaryKeyword.toUpperCase()}`}
        h1={sub.h1}
        description={sub.description}
        intro={sub.intro}
        products={products}
        path={`/${sub.categorySlug}/${sub.slug}`}
        breadcrumb={[
          { name: "Home", path: "/" },
          { name: sub.categoryName, path: `/${sub.categorySlug}` },
          { name: sub.h1, path: `/${sub.categorySlug}/${sub.slug}` },
        ]}
        faqs={sub.faqs}
        gridHeading={sub.h1}
      />
    );
  }

  const { product } = resolved;
  const catSlug = categorySlug(product.category);
  const parentSeo = getCategorySeo(catSlug, product.category);
  const [reviews, siteContent, allProducts] = await Promise.all([
    fetchProductReviewsServer(product.id),
    fetchSiteContentServer(),
    fetchProductsServer(),
  ]);
  const related = [
    ...allProducts.filter((p) => p.id !== product.id && p.category === product.category),
    ...allProducts.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 4);

  return (
    <main>
      <nav aria-label="Breadcrumb" className="wrap" style={{ paddingTop: 20 }}>
        <ol
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            listStyle: "none",
            margin: 0,
            padding: 0,
            fontSize: 13,
          }}
        >
          <li>
            <Link href="/">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/${catSlug}`}>{parentSeo.name}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <ProductDetailClient
        productId={product.id}
        initialProduct={product}
        initialReviews={reviews}
        relatedProducts={related}
      />

      <JsonLd
        data={buildGraph([
          buildProduct(product, reviews, siteContent),
          buildBreadcrumb([
            { name: "Home", path: "/" },
            { name: parentSeo.name, path: `/${catSlug}` },
            {
              name: product.name,
              path: `/${catSlug}/${product.slug}`,
            },
          ]),
        ])}
      />
    </main>
  );
}
