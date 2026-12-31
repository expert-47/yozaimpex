"use client";

import { InboxManager } from "@/components/admin/InboxManager";
import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";

export default function AdminInboxPage() {
  const { contactThreads, loadAdminData } = useAdminData();
  return (
    <>
      <p className="adm-page-lead">
        {ADMIN_SECTIONS.inbox.subtitle}
      </p>
      <section className="adm-stage">
        <InboxManager threads={contactThreads} onRefresh={loadAdminData} />
      </section>
    </>
  );
}