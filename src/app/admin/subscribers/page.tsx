"use client";

import { SubscribersManager } from "@/components/admin/SubscribersManager";
import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";

export default function AdminSubscribersPage() {
  const { newsletterSubscribers, loadAdminData } = useAdminData();
  return (
    <>
      <p className="adm-page-lead">
        {ADMIN_SECTIONS.subscribers.subtitle}
      </p>
      <section className="adm-stage">
        <SubscribersManager
          subscribers={newsletterSubscribers}
          onRefresh={loadAdminData}
        />
      </section>
    </>
  );
}