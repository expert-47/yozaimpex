"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { useStore } from "@/context/StoreContext";

export default function AdminProductsPage() {
  const { products, categories } = useStore();
  const { loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.products.subtitle}
      </p>
      <section className="adm-stage">
        <ProductsManager
          products={products}
          categories={categories}
          onRefresh={loadAdminData}
        />
      </section>
    </>
  );
}
