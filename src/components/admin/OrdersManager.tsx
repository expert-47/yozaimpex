"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  AdminSearchField,
  AdminSegmentedControl,
  AdminStat,
  AdminStatGrid,
  AdminToolbar,
} from "@/components/admin/AdminToolbar";
import { formatPrice } from "@/lib/money";
import { updateOrderStatus } from "@/lib/store-service";
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_META,
  type OrderDoc,
  type OrderStatus,
} from "@/types/store";

type OrderFilter = "all" | "active" | "completed" | "cancelled";

export function OrdersManager({
  orders,
  onRefresh,
}: {
  orders: OrderDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { profile } = useAuth();
  const { showToast } = useStore();
  const [filter, setFilter] = useState<OrderFilter>("active");
  const [search, setSearch] = useState("");
  const [draftStatus, setDraftStatus] = useState<Record<string, OrderStatus>>({});
  const [draftNote, setDraftNote] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter === "active") {
        if (["delivered", "completed", "cancelled"].includes(order.status)) {
          return false;
        }
      } else if (filter === "completed") {
        if (!["delivered", "completed"].includes(order.status)) {
          return false;
        }
      } else if (filter === "cancelled") {
        if (order.status !== "cancelled") return false;
      }

      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  const counts = useMemo(() => {
    let active = 0;
    let completed = 0;
    let cancelled = 0;
    let revenue = 0;
    for (const o of orders) {
      if (o.status === "cancelled") cancelled++;
      else if (["delivered", "completed"].includes(o.status)) completed++;
      else active++;
      if (o.status !== "cancelled") revenue += o.total;
    }
    return { all: orders.length, active, completed, cancelled, revenue };
  }, [orders]);

  const handleUpdate = async (order: OrderDoc) => {
    const nextStatus = draftStatus[order.id] ?? order.status;
    const note = draftNote[order.id] || "";
    setSavingId(order.id);
    try {
      await updateOrderStatus(order.id, nextStatus, note, profile?.email);
      setDraftNote((prev) => ({ ...prev, [order.id]: "" }));
      await onRefresh();
      showToast(
        `Order ${order.orderNumber} updated to ${ORDER_STATUS_META[nextStatus].label} ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update order.");
    } finally {
      setSavingId(null);
    }
  };

  const filterOptions: { id: OrderFilter; label: string }[] = [
    { id: "all", label: `All (${counts.all})` },
    { id: "active", label: `Active (${counts.active})` },
    { id: "completed", label: `Done (${counts.completed})` },
    { id: "cancelled", label: `Cancelled (${counts.cancelled})` },
  ];

  return (
    <div className="adm-mail-manager">
      <AdminStatGrid label="Order summary">
        <AdminStat title="Active" value={counts.active} />
        <AdminStat title="Revenue" value={formatPrice(counts.revenue)} />
        <AdminStat title="Total orders" value={counts.all} />
      </AdminStatGrid>

      <AdminToolbar>
        <AdminSegmentedControl
          ariaLabel="Filter orders"
          options={filterOptions}
          value={filter}
          onChange={setFilter}
        />
        <AdminSearchField
          id="adm-order-search"
          placeholder="Search order #, name or email…"
          value={search}
          onChange={setSearch}
        />
      </AdminToolbar>

      <p className="adm-mail-hint" aria-live="polite">
        Showing {filteredOrders.length} order
        {filteredOrders.length === 1 ? "" : "s"} in this view
      </p>

      {filteredOrders.length === 0 ? (
        <p className="adm-review-empty mut" style={{ margin: 0 }}>
          No orders match the current filter.
        </p>
      ) : (
        <div className="adm-entity-list">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const selectedStatus = draftStatus[order.id] ?? order.status;

            return (
              <article key={order.id} className="adm-entity-card">
                <div className="adm-entity-head">
                  <div>
                    <span className="adm-entity-kicker">
                      {order.orderNumber} ·{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                    <h3 className="adm-entity-title">
                      {order.customerName} · {formatPrice(order.total)}
                    </h3>
                    <p className="adm-entity-meta">
                      <a href={`mailto:${order.customerEmail}`}>
                        {order.customerEmail}
                      </a>
                      {" · "}
                      {order.shippingAddress.address}, {order.shippingAddress.city}{" "}
                      {order.shippingAddress.postalCode} ·{" "}
                      {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <span
                    className="pill-badge"
                    style={{ background: meta.bg, color: meta.color }}
                  >
                    {meta.label}
                  </span>
                </div>

                <div className="adm-entity-lines">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="adm-entity-line"
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <b>{formatPrice(item.price * item.quantity)}</b>
                    </div>
                  ))}
                </div>

                <div className="admin-order-controls">
                  <select
                    className="fi"
                    style={{ minHeight: 44 }}
                    value={selectedStatus}
                    onChange={(e) =>
                      setDraftStatus((prev) => ({
                        ...prev,
                        [order.id]: e.target.value as OrderStatus,
                      }))
                    }
                    aria-label={`Status for ${order.orderNumber}`}
                  >
                    {ALL_ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>

                  <input
                    className="fi"
                    style={{ minHeight: 44 }}
                    type="text"
                    placeholder="Optional tracking / status note…"
                    value={draftNote[order.id] ?? ""}
                    onChange={(e) =>
                      setDraftNote((prev) => ({
                        ...prev,
                        [order.id]: e.target.value,
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="btn"
                    style={{ border: 0, minHeight: 44 }}
                    disabled={savingId === order.id}
                    onClick={() => handleUpdate(order)}
                  >
                    {savingId === order.id ? "Updating…" : "Update status"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}