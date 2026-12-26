import { getUnsplashUrl } from "@/data/catalog";
import { gbpAmount } from "@/lib/money";
import {
  absoluteProductUrl,
  absoluteUrl,
  categoryPath,
  hasRealAddress,
  hasRealEmail,
  hasRealPhone,
  productPath,
  SOCIAL_PROFILES,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";
import { slugify } from "@/lib/text-utils";
import type {
  BlogPostDoc,
  ReviewDoc,
  SiteContentDoc,
  StoreProduct,
} from "@/types/store";

/**
 * JSON-LD builders for Product, Offer, BreadcrumbList, Organisation,
 * WebSite, ItemList, Article and FAQPage schema.
 *
 * Accuracy rules (UK DMCC Act 2024 / Google structured-data policies):
 * - aggregateRating / review entries are emitted ONLY from real reviews.
 * - telephone/address are emitted ONLY when real values are configured.
 */

type JsonObject = Record<string, unknown>;

export function buildOrganization(siteContent?: Pick<SiteContentDoc, "contactEmail" | "contactPhone"> | null): JsonObject {
  const org: JsonObject = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    sameAs: Object.values(SOCIAL_PROFILES),
  };
  const email = siteContent?.contactEmail;
  const phone = siteContent?.contactPhone;
  const contactPoint: JsonObject = {
    "@type": "ContactPoint",
    contactType: "customer service",
    areaServed: "GB",
    availableLanguage: ["en-GB"],
  };
  let hasContactDetail = false;
  if (hasRealEmail(email)) {
    contactPoint.email = email;
    hasContactDetail = true;
  }
  if (hasRealPhone(phone)) {
    contactPoint.telephone = phone;
    hasContactDetail = true;
  }
  if (hasContactDetail) org.contactPoint = contactPoint;
  return org;
}

export function buildWebSite(): JsonObject {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-GB",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumb(items: BreadcrumbItem[]): JsonObject {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productImages(product: StoreProduct): string[] {
  const urls = [
    product.imageUrl,
    ...(product.galleryUrls ?? []),
    product.hoverImageUrl,
  ].filter((u): u is string => Boolean(u && u.trim()));
  if (urls.length > 0) return urls.map((u) => absoluteUrl(u));
  return [getUnsplashUrl(product.imageIndex, 1200)];
}

export function buildProduct(
  product: StoreProduct,
  reviews: readonly ReviewDoc[],
  siteContent?: Pick<SiteContentDoc, "freeShippingThreshold" | "flatShippingFee"> | null,
): JsonObject {
  const url = absoluteProductUrl(product);
  const inStock = (product.stock ?? 0) > 0;
  const freeOver = siteContent?.freeShippingThreshold ?? 75;
  const flatFee = siteContent?.flatShippingFee ?? 6;

  const item: JsonObject = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: product.description,
    image: productImages(product),
    sku: String(product.id),
    mpn: product.slug || String(product.id),
    brand: { "@type": "Brand", name: SITE_NAME },
    category: product.category,
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "GBP",
      price: gbpAmount(product.price),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: gbpAmount(flatFee),
          currency: "GBP",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "GB",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 2,
            maxValue: 5,
            unitCode: "DAY",
          },
        },
        ...(freeOver > 0
          ? {
              freeShippingThreshold: {
                "@type": "MonetaryAmount",
                value: gbpAmount(freeOver),
                currency: "GBP",
              },
            }
          : {}),
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "GB",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 30,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnShippingFeesCustomerPays",
      },
    },
  };

  // Only real, published reviews may contribute ratings data.
  const realReviews = reviews.filter((r) => r.comment.trim().length > 0 && r.rating >= 1 && r.rating <= 5);
  if (realReviews.length > 0) {
    const avg = realReviews.reduce((s, r) => s + r.rating, 0) / realReviews.length;
    item.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg.toFixed(1),
      reviewCount: String(realReviews.length),
      bestRating: "5",
      worstRating: "1",
    };
    item.review = realReviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.userName || "Customer" },
      datePublished: r.createdAt || undefined,
      reviewRating: {
        "@type": "Rating",
        ratingValue: String(r.rating),
        bestRating: "5",
      },
      reviewBody: r.comment,
    }));
  }
  return item;
}

export function buildItemList(
  products: readonly StoreProduct[],
  name: string,
): JsonObject {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: absoluteUrl(productPath(p)),
      name: p.name,
    })),
  };
}

export function buildCollectionPage(input: {
  name: string;
  description: string;
  path: string;
  products: readonly StoreProduct[];
}): JsonObject {
  return {
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(input.path)}#collection`,
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: buildItemList(input.products, input.name),
  };
}

export function buildBlogPosting(post: BlogPostDoc): JsonObject {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt || post.seoDescription || "",
    image: post.coverImageUrl ? [absoluteUrl(post.coverImageUrl)] : undefined,
    author: {
      "@type": "Organization",
      name: post.authorName || SITE_NAME,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
    datePublished: post.createdAt || undefined,
    dateModified: post.updatedAt || post.createdAt || undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "en-GB",
  };
}

export function buildFaqPage(faqs: readonly { question: string; answer: string }[]): JsonObject {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Wrap one or more schema objects in the @graph envelope Google prefers. */
export function buildGraph(items: JsonObject[]): JsonObject {
  return {
    "@context": "https://schema.org",
    "@graph": items.map((item) => {
      const { "@type": type, ...rest } = item as { "@type": string } & JsonObject;
      return { "@type": type, ...rest };
    }),
  };
}

/** Strip undefined values so JSON-LD stays clean (e.g. missing dates). */
export function cleanJsonLd<T>(value: T): T {
  if (Array.isArray(value)) return value.map(cleanJsonLd) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined && v !== null && v !== "") out[k] = cleanJsonLd(v);
    }
    return out as T;
  }
  return value;
}

export { categoryPath, slugify, hasRealAddress };
