"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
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
  const [filter, setFilter] = useState<OrderFilter>("all");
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
    for (const o of orders) {
      if (o.status === "cancelled") cancelled++;
      else if (["delivered", "completed"].includes(o.status)) completed++;
      else active++;
    }
    return { all: orders.length, active, completed, cancelled };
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

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`ch ${filter === "all" ? "on" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            className={`ch ${filter === "active" ? "on" : ""}`}
            onClick={() => setFilter("active")}
          >
            New &amp; Active ({counts.active})
          </button>
          <button
            type="button"
            className={`ch ${filter === "completed" ? "on" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Delivered / Completed ({counts.completed})
          </button>
          <button
            type="button"
            className={`ch ${filter === "cancelled" ? "on" : ""}`}
            onClick={() => setFilter("cancelled")}
          >
            Cancelled ({counts.cancelled})
          </button>
        </div>

        <input
          className="fi"
          style={{ width: "min(100%, 280px)", minHeight: 44 }}
          type="search"
          placeholder="Search order # or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredOrders.length === 0 ? (
        <div className="box">
          <p className="mut" style={{ margin: 0 }}>
            No orders match the current filter.
          </p>
        </div>
      ) : (
        filteredOrders.map((order) => {
          const meta = ORDER_STATUS_META[order.status];
          const selectedStatus = draftStatus[order.id] ?? order.status;

          return (
            <div key={order.id} className="box">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span className="mut" style={{ fontSize: 13 }}>
                    {order.orderNumber} ·{" "}
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                  <h3 className="d" style={{ fontSize: 30, marginTop: 4 }}>
                    {order.customerName} · {formatPrice(order.total)}
                  </h3>
                  <p className="mut" style={{ margin: "4px 0 0", fontSize: 14 }}>
                    {order.customerEmail} · {order.shippingAddress.address},{" "}
                    {order.shippingAddress.city}{" "}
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

              <div
                style={{
                  marginTop: 14,
                  padding: "12px 0",
                  borderTop: "1px solid #e3dfd3",
                  borderBottom: "1px solid #e3dfd3",
                  display: "grid",
                  gap: 6,
                }}
              >
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 14,
                    }}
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
                  placeholder="Optional tracking / status note..."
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
                  disabled={savingId === order.id}
                  onClick={() => handleUpdate(order)}
                  style={{ minHeight: 44 }}
                >
                  {savingId === order.id ? "Updating..." : "Update status"}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
