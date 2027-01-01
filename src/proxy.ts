import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PRODUCTS } from "@/data/catalog";
import { slugify } from "@/lib/text-utils";

type LegacyLookup =
  | { type: "found"; path: string }
  | { type: "missing" }
  | null;

/** Resolve a legacy product id to its canonical /{category}/{slug} path. */
async function lookupLegacyProduct(id: string): Promise<LegacyLookup> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && supabaseKey) {
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/products?select=slug,category&id=eq.${encodeURIComponent(id)}`,
        { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } },
      );
      if (res.ok) {
        const rows = (await res.json()) as { slug?: string; category?: string }[];
        const row = rows[0];
        if (row?.category) {
          return {
            type: "found",
            path: `/${slugify(row.category)}/${row.slug || slugify(id)}`,
          };
        }
        // Database has no such product — fall through to the local catalog
        // check below before declaring it missing.
      }
    } catch {
      // Network hiccup: fall through to the local catalog / page handling.
    }
  }
  const local = PRODUCTS.find((product) => String(product.id) === id);
  if (local) {
    return {
      type: "found",
      path: `/${slugify(local.category)}/${slugify(local.name)}`,
    };
  }
  // Without a database connection the local catalog is authoritative.
  if (!supabaseUrl || !supabaseKey) return { type: "missing" };
  return null;
}

/**
 * Permanent (308) redirects for legacy SEO URLs, handled here so crawlers
 * receive a real redirect status instead of a streamed 200 shell:
 *   /product/{id}        -> /{category}/{slug}
 *   /product?id={id}     -> /{category}/{slug}
 *   /shop?cat={Sport}    -> /{sport}  (kept when a subcategory is filtered)
 * In-app (RSC) navigations are left to the page-level permanentRedirect
 * backstops in app/product/** and app/shop/page.tsx.
 */
async function legacySeoRedirect(request: NextRequest): Promise<NextResponse | null> {
  const url = request.nextUrl;
  if (request.headers.get("rsc") === "1" || url.searchParams.has("_rsc")) {
    return null;
  }

  if (url.pathname === "/shop") {
    // A subcategory filter stays inside the shop: the category landing page
    // cannot show one group of products, so /shop?cat=…&sub=… is the real
    // browsing URL for admin subcategories.
    if (url.searchParams.get("sub")) return null;
    const cat = url.searchParams.get("cat");
    if (cat && cat.trim().toLowerCase() !== "all") {
      const slug = slugify(cat);
      if (slug) {
        return NextResponse.redirect(new URL(`/${slug}`, request.url), 308);
      }
    }
    return null;
  }

  let legacyId: string | null = null;
  const match = url.pathname.match(/^\/product\/([^/]+)$/);
  if (match) {
    legacyId = decodeURIComponent(match[1]);
  } else if (url.pathname === "/product") {
    legacyId = url.searchParams.get("id");
  }
  if (!legacyId) return null;

  const found = await lookupLegacyProduct(legacyId);
  if (found?.type === "found") {
    return NextResponse.redirect(new URL(found.path, request.url), 308);
  }
  if (found?.type === "missing") {
    // Real 404 (rewrite to an unmatched path renders the not-found page).
    return NextResponse.rewrite(new URL("/__yoza-not-found", request.url));
  }
  return null;
}

export async function proxy(request: NextRequest) {
  const seoRedirect = await legacySeoRedirect(request);
  if (seoRedirect) return seoRedirect;

  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh session if expired so Server Components and Route Handlers stay synced
  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
