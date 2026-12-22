"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { SiteContentManager } from "@/components/admin/SiteContentManager";
import { useStore } from "@/context/StoreContext";

export default function AdminSeoPage() {
  const { siteContent } = useStore();
  const { loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.seo.subtitle}
      </p>
      <section className="adm-stage">
        <SiteContentManager
          key={siteContent.updatedAt || "default"}
          content={siteContent}
          onRefresh={loadAdminData}
        />
      </section>
    </>
  );
}
