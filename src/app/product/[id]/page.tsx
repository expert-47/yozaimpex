import { notFound, permanentRedirect } from "next/navigation";
import { fetchProductByIdServer } from "@/lib/server-store";
import { productPath } from "@/lib/site-config";

// HTTP crawlers are redirected with a real 308 in proxy.ts; this page is
// the backstop for in-app navigations.
export const instant = false;

/**
 * Legacy /product/{id} URLs permanently redirect (308, the permanent
 * equivalent of 301) to the canonical keyword URL /{category}/{slug}.
 */
export default async function LegacyProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductByIdServer(decodeURIComponent(id));
  if (!product) notFound();
  permanentRedirect(productPath(product));
}
