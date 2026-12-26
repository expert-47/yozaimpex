"use client";

import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PageSeoSync } from "@/components/PageSeoSync";
import { ShopPageContent } from "@/components/ShopPageContent";

export default function ShopPage() {
  return (
    <main className="shop-page">
      <PageSeoSync pageKey="shop" />
      <PageHeader title="Shop" />
      <Suspense
        fallback={<div className="pad mut shop-loading">Loading products…</div>}
      >
        <ShopPageContent />
      </Suspense>
    </main>
  );
}