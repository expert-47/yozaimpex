import { ProductDetailClient } from "@/components/ProductDetailClient";
import { PRODUCTS } from "@/data/catalog";
import { fallbackProducts } from "@/lib/store-service";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: String(p.id) }));
}

export default async function ProductByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fallback = fallbackProducts().find((item) => item.id === id);
  return <ProductDetailClient productId={id} initialProduct={fallback} />;
}
