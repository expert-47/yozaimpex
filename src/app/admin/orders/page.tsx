"use client";

import { useMemo } from "react";
import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";

export default function AdminOrdersPage() {
  const { orders, users, blogs, loadAdminData } = useAdminData();
  const { products, categories } = useStore();

  const metrics = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => !["delivered", "completed", "cancelled"].includes(o.status)
    ).length;
    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0);
    const publishedBlogs = blogs.filter((b) => b.published).length;
    return { activeOrders, revenue, publishedBlogs };
  }, [orders, blogs]);

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.orders.subtitle}
      </p>

      <div className="adm-kpis">
        <div className="adm-kpi-card">
          <span>ACTIVE ORDERS</span>
          <b>{metrics.activeOrders}</b>
          <small>Awaiting fulfillment</small>
        </div>
        <div className="adm-kpi-card">
          <span>TOTAL REVENUE</span>
          <b>{formatPrice(metrics.revenue)}</b>
          <small>Non-cancelled orders</small>
        </div>
        <div className="adm-kpi-card">
          <span>REGISTERED USERS</span>
          <b>{users.length}</b>
          <small>Customer &amp; admin accounts</small>
        </div>
        <div className="adm-kpi-card">
          <span>CATALOG ITEMS</span>
          <b>{products.length}</b>
          <small>{categories.length} sport categories</small>
        </div>
        <div className="adm-kpi-card">
          <span>PUBLISHED BLOGS</span>
          <b>{metrics.publishedBlogs}</b>
          <small>{blogs.length} total posts</small>
        </div>
      </div>

      <section className="adm-stage">
        <OrdersManager orders={orders} onRefresh={loadAdminData} />
      </section>
    </>
  );
}
