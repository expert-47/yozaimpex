import { permanentRedirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { ShopPageContent, type ShopSearchParamsRecord } from "@/components/ShopPageContent";
import { generateSeoMetadata } from "@/lib/page-metadata";
import { fetchCategoriesServer, fetchProductsServer } from "@/lib/server-store";
import { categoryPath } from "@/lib/site-config";
import { slugify } from "@/lib/text-utils";

type PageProps = {
  searchParams: Promise<ShopSearchParamsRecord>;
};

// /shop?cat=... answers HTTP crawlers with a real 308 in proxy.ts; the
// redirect below is the backstop for in-app navigations. Product/category
// data is cached (see server-store), so this stays fast.
export const instant = false;

export async function generateMetadata({ searchParams }: PageProps) {
  const params = await searchParams;
  // Filtered/searched shop URLs canonicalise to /shop and are noindex,follow
  // so Google indexes one clean shop page, not thousands of filter combos.
  const hasFilters =
    Object.keys(params).some((key) => key !== "page") ||
    (typeof params.page === "string" && params.page !== "1");
  return generateSeoMetadata(
    "shop",
    "/shop",
    {
      title: "Shop All Sportswear & Cricket Gear UK",
      description:
        "All Yozaimpex cricket, football, running, training and basketball gear in one place. Filter by sport, size and price in GBP with free UK delivery over £75.",
    },
    { noindex: hasFilters },
  );
}

export default async function ShopPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    fetchProductsServer(),
    fetchCategoriesServer(),
  ]);

  // Legacy category URLs (/shop?cat=Cricket) permanently redirect to the
  // keyword category pages (/cricket). A subcategory filter keeps the shop,
  // because /cricket cannot show just one group of products.
  const hasSubcategory =
    typeof params.sub === "string" && params.sub.trim().length > 0;
  const catRaw = typeof params.cat === "string" ? params.cat : undefined;
  if (catRaw && !hasSubcategory) {
    const knownNames = [
      ...categories.map((c) => c.name),
      ...products.map((p) => p.category),
    ];
    const match = knownNames.find(
      (name) =>
        slugify(name) === slugify(catRaw) ||
        name.toLowerCase() === catRaw.toLowerCase(),
    );
    if (match) permanentRedirect(categoryPath(match));
  }

  return (
    <main className="shop-page">
      <PageHeader
        kicker="ALL PRODUCTS"
        title="Shop"
        description="Cricket, football, running, training and basketball gear — prices in GBP, free UK delivery over £75. Use the sport links for buying guides and size help."
      />
      <ShopPageContent
        initialProducts={products}
        initialCategories={categories}
        searchParamsRecord={params}
      />
    </main>
  );
}
