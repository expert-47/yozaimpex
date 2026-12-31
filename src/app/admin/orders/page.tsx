"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { OrdersManager } from "@/components/admin/OrdersManager";

export default function AdminOrdersPage() {
  const { orders, loadAdminData } = useAdminData();

  return (
    <>
      <p className="adm-page-lead">{ADMIN_SECTIONS.orders.subtitle}</p>
      <section className="adm-stage">
        <OrdersManager orders={orders} onRefresh={loadAdminData} />
      </section>
    </>
  );
}