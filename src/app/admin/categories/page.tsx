"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { useStore } from "@/context/StoreContext";

export default function AdminCategoriesPage() {
  const { categories, products } = useStore();
  const { loadAdminData } = useAdminData();

  return (
    <>
      <p className="adm-page-lead">
        {ADMIN_SECTIONS.categories.subtitle}
      </p>
      <section className="adm-stage">
        <CategoriesManager
          categories={categories}
          products={products}
          onRefresh={loadAdminData}
        />
      </section>
    </>
  );
}
