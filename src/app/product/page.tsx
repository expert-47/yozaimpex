"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductDetailClient } from "@/components/ProductDetailClient";

function ProductQueryResolver() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "1";
  return <ProductDetailClient productId={id} />;
}

export default function ProductFallbackPage() {
  return (
    <Suspense fallback={<main className="ph">Loading product...</main>}>
      <ProductQueryResolver />
    </Suspense>
  );
}
