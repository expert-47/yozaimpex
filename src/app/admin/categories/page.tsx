"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { useStore } from "@/context/StoreContext";

export default function AdminCategoriesPage() {
  const { categories } = useStore();
  const { loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.categories.subtitle}
      </p>
      <section className="adm-stage">
        <CategoriesManager categories={categories} onRefresh={loadAdminData} />
      </section>
    </>
  );
}
