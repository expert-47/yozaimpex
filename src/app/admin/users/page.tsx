"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { UsersManager } from "@/components/admin/UsersManager";

export default function AdminUsersPage() {
  const { users, orders, loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.users.subtitle}
      </p>
      <section className="adm-stage">
        <UsersManager users={users} orders={orders} onRefresh={loadAdminData} />
      </section>
    </>
  );
}
