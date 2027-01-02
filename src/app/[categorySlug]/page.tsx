import { notFound } from "next/navigation";
import { SeoLanding, type GuideLink } from "@/components/SeoLanding";
import { buildMetadata } from "@/lib/page-metadata";
import {
  activeSubcategoriesForCategory,
  CATEGORY_SEO,
  getCategorySeo,
  productsForSubcategory,
} from "@/lib/seo-taxonomy";
import {
  categorySubcategories,
  productsForSubcategory as productsForAdminSubcategory,
  subcategoryShopHref,
  subcategorySlug,
} from "@/lib/subcategories";
import { fetchCategoriesServer, fetchProductsServer } from "@/lib/server-store";
import { categorySlug } from "@/lib/site-config";
import { slugify } from "@/lib/text-utils";

type PageProps = { params: Promise<{ categorySlug: string }> };

const GUIDES_BY_CATEGORY: Record<string, GuideLink[]> = {
  cricket: [
    { title: "What size cricket bat do I need?", path: "/blog/what-size-cricket-bat-do-i-need" },
    { title: "How to knock in a cricket bat", path: "/blog/how-to-knock-in-a-cricket-bat" },
    { title: "Cricket kit list for beginners", path: "/blog/cricket-kit-list-for-beginners" },
    { title: "Kashmir vs English willow explained", path: "/blog/kashmir-vs-english-willow" },
  ],
  training: [
    { title: "Are gym gloves worth it?", path: "/blog/are-gym-gloves-worth-it" },
    { title: "Gym glove size guide", path: "/blog/gym-glove-size-guide" },
  ],
  running: [
    { title: "What to wear running in cold weather", path: "/blog/what-to-wear-running-in-cold-weather" },
  ],
};

async function resolveCategory(rawSlug: string) {
  const slug = slugify(rawSlug);
  const [categories, products] = await Promise.all([
    fetchCategoriesServer(),
    fetchProductsServer(),
  ]);
  const catDoc = categories.find(
    (c) => slugify(c.slug) === slug || slugify(c.name) === slug,
  );
  if (catDoc && !catDoc.active) return null;
  const productCategory = products.find(
    (p) => categorySlug(p.category) === slug,
  )?.category;
  const name = catDoc?.name || productCategory || CATEGORY_SEO[slug]?.name;
  if (!name) return null;
  return { slug, name, catDoc, products };
}

export async function generateStaticParams() {
  const [categories, products] = await Promise.all([
    fetchCategoriesServer(),
    fetchProductsServer(),
  ]);
  const slugs = new Set<string>([
    ...Object.keys(CATEGORY_SEO),
    ...categories.filter((c) => c.active).map((c) => slugify(c.slug)),
    ...products.map((p) => categorySlug(p.category)),
  ]);
  return [...slugs].map((categorySlugValue) => ({
    categorySlug: categorySlugValue,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { categorySlug: raw } = await params;
  const resolved = await resolveCategory(raw);
  if (!resolved) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }
  const seo = getCategorySeo(resolved.slug, resolved.name);
  return buildMetadata({
    title: seo.title,
    description: resolved.catDoc?.description?.trim()
      ? seo.description.length >= 50
        ? seo.description
        : resolved.catDoc.description
      : seo.description,
    path: `/${resolved.slug}`,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { categorySlug: raw } = await params;
  const resolved = await resolveCategory(raw);
  if (!resolved) notFound();

  const { slug, name, products } = resolved;
  const seo = getCategorySeo(slug, name);
  const categoryProducts = products.filter(
    (p) => categorySlug(p.category) === slug,
  );
  // Admin-managed subcategories come first (they are the shop's own groups),
  // then any keyword landing pages that still have matching stock. Tiles with
  // no products are hidden so customers never land on an empty page.
  const adminSubcategories = categorySubcategories(resolved.catDoc)
    .map((subName) => ({
      slug: subcategorySlug(subName),
      categorySlug: slug,
      title: subName,
      count: productsForAdminSubcategory(products, name, subName).length,
      href: subcategoryShopHref(name, subName),
    }))
    .filter((sub) => sub.slug && sub.count > 0);
  const subcategories = [
    ...adminSubcategories,
    ...activeSubcategoriesForCategory(slug, products)
      .filter(
        (sub) =>
          !adminSubcategories.some((adminSub) => adminSub.slug === sub.slug),
      )
      .map((sub) => ({
        slug: sub.slug,
        categorySlug: sub.categorySlug,
        title: sub.title,
        primaryKeyword: sub.primaryKeyword,
        count: productsForSubcategory(sub, products).length,
      })),
  ];

  return (
    <SeoLanding
      kicker={`${name.toUpperCase()} · UK`}
      h1={seo.h1}
      description={seo.description}
      intro={seo.intro}
      products={categoryProducts}
      path={`/${slug}`}
      breadcrumb={[
        { name: "Home", path: "/" },
        { name: name, path: `/${slug}` },
      ]}
      subcategories={subcategories}
      guides={GUIDES_BY_CATEGORY[slug]}
      faqs={seo.faqs}
      gridHeading={`Shop ${name} gear`}
    />
  );
}
