"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { PromotionsManager } from "@/components/admin/PromotionsManager";

export default function AdminPromotionsPage() {
  const { promotions, loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.promotions.subtitle}
      </p>
      <section className="adm-stage">
        <PromotionsManager promotions={promotions} onRefresh={loadAdminData} />
      </section>
    </>
  );
}