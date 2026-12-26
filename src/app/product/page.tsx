import { notFound, permanentRedirect } from "next/navigation";
import { fetchProductByIdServer } from "@/lib/server-store";
import { productPath } from "@/lib/site-config";

// HTTP crawlers are redirected with a real 308 in proxy.ts (see [id]/page.tsx).
export const instant = false;

/**
 * Legacy /product?id={id} URLs permanently redirect to the canonical
 * keyword product URL /{category}/{slug}.
 */
export default async function LegacyProductQueryPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { id } = await searchParams;
  const productId = Array.isArray(id) ? id[0] : id;
  if (!productId) notFound();
  const product = await fetchProductByIdServer(decodeURIComponent(productId));
  if (!product) notFound();
  permanentRedirect(productPath(product));
}
