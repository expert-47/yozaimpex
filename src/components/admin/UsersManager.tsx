"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/money";
import { setUserDisabled, updateUserRole } from "@/lib/store-service";
import {
  ORDER_STATUS_META,
  type OrderDoc,
  type UserProfile,
} from "@/types/store";

type UserFilter = "all" | "customers" | "admins" | "suspended";

export function UsersManager({
  users,
  orders,
  onRefresh,
}: {
  users: UserProfile[];
  orders: OrderDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { user: currentUser } = useAuth();
  const { showToast } = useStore();
  const [filter, setFilter] = useState<UserFilter>("all");
  const [search, setSearch] = useState("");
  const [expandedUid, setExpandedUid] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const ordersByUser = useMemo(() => {
    const map = new Map<string, OrderDoc[]>();
    for (const u of users) {
      const email = u.email.trim().toLowerCase();
      const matched = orders.filter(
        (o) =>
          o.uid === u.uid || o.customerEmail.trim().toLowerCase() === email
      );
      map.set(u.uid, matched);
    }
    return map;
  }, [users, orders]);

  const counts = useMemo(() => {
    let customers = 0;
    let admins = 0;
    let suspended = 0;
    for (const u of users) {
      if (u.disabled) suspended++;
      if (u.role === "admin") admins++;
      else customers++;
    }
    return { all: users.length, customers, admins, suspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "customers" && u.role !== "user") return false;
      if (filter === "admins" && u.role !== "admin") return false;
      if (filter === "suspended" && !u.disabled) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q)
      );
    });
  }, [users, filter, search]);

  const handleToggleRole = async (target: UserProfile) => {
    if (target.uid === currentUser?.uid) {
      showToast("You cannot change your own admin role.");
      return;
    }
    const nextRole = target.role === "admin" ? "user" : "admin";
    if (
      !window.confirm(
        nextRole === "admin"
          ? `Promote ${target.email} to Admin?`
          : `Demote ${target.email} to Customer?`
      )
    ) {
      return;
    }
    setBusyUid(target.uid);
    try {
      await updateUserRole(target.uid, nextRole);
      await onRefresh();
      showToast(
        `${target.email} is now ${nextRole === "admin" ? "Admin" : "Customer"} ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update role.");
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleDisabled = async (target: UserProfile) => {
    if (target.uid === currentUser?.uid) {
      showToast("You cannot suspend your own account.");
      return;
    }
    const nextDisabled = !target.disabled;
    if (
      !window.confirm(
        nextDisabled
          ? `Suspend ${target.email}? They will be blocked from signing in.`
          : `Reactivate ${target.email}?`
      )
    ) {
      return;
    }
    setBusyUid(target.uid);
    try {
      await setUserDisabled(target.uid, nextDisabled);
      await onRefresh();
      showToast(
        nextDisabled
          ? `${target.email} suspended`
          : `${target.email} reactivated ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setBusyUid(null);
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
            className={`ch ${filter === "customers" ? "on" : ""}`}
            onClick={() => setFilter("customers")}
          >
            Customers ({counts.customers})
          </button>
          <button
            type="button"
            className={`ch ${filter === "admins" ? "on" : ""}`}
            onClick={() => setFilter("admins")}
          >
            Admins ({counts.admins})
          </button>
          <button
            type="button"
            className={`ch ${filter === "suspended" ? "on" : ""}`}
            onClick={() => setFilter("suspended")}
          >
            Suspended ({counts.suspended})
          </button>
        </div>

        <input
          className="fi"
          style={{ width: "min(100%, 280px)", minHeight: 44 }}
          type="search"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredUsers.length === 0 ? (
        <div className="box">
          <p className="mut" style={{ margin: 0 }}>
            No registered user accounts match the current filter.
          </p>
        </div>
      ) : (
        filteredUsers.map((u) => {
          const userOrders = ordersByUser.get(u.uid) ?? [];
          const totalSpent = userOrders
            .filter((o) => o.status !== "cancelled")
            .reduce((sum, o) => sum + o.total, 0);
          const isSelf = u.uid === currentUser?.uid;
          const expanded = expandedUid === u.uid;

          return (
            <div key={u.uid} className="box">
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
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <b style={{ fontSize: 18 }}>{u.displayName}</b>
                    <span
                      className="pill-badge"
                      style={{
                        background: u.role === "admin" ? "#2D4BFF" : "#F4F1EA",
                        color: u.role === "admin" ? "#fff" : "#0E1116",
                      }}
                    >
                      {u.role === "admin" ? "ADMIN" : "CUSTOMER"}
                    </span>
                    <span
                      className="pill-badge"
                      style={{ background: "#E6ECFF", color: "#1B3FD8" }}
                    >
                      {u.authProvider === "google" ? "Google" : "Email"}
                    </span>
                    {u.disabled ? (
                      <span
                        className="pill-badge"
                        style={{ background: "#FEE2E2", color: "#991B1B" }}
                      >
                        Suspended
                      </span>
                    ) : null}
                    {isSelf ? (
                      <span
                        className="pill-badge"
                        style={{ background: "#D6FF3F", color: "#0E1116" }}
                      >
                        You
                      </span>
                    ) : null}
                  </div>

                  <p className="mut" style={{ margin: "6px 0 0", fontSize: 14 }}>
                    {u.email} · Joined{" "}
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString()
                      : "—"}
                    {" · "}
                    <b>{userOrders.length}</b> order
                    {userOrders.length === 1 ? "" : "s"} (${totalSpent} spent)
                  </p>

                  {u.savedAddress?.address ? (
                    <p
                      className="mut"
                      style={{ margin: "4px 0 0", fontSize: 13 }}
                    >
                      Saved address: {u.savedAddress.address},{" "}
                      {u.savedAddress.city} {u.savedAddress.postalCode}
                    </p>
                  ) : null}
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="ch"
                    onClick={() =>
                      setExpandedUid(expanded ? null : u.uid)
                    }
                  >
                    {expanded
                      ? "Hide orders"
                      : `View orders (${userOrders.length})`}
                  </button>

                  {!isSelf ? (
                    <>
                      <button
                        type="button"
                        className="ch"
                        disabled={busyUid === u.uid}
                        onClick={() => handleToggleRole(u)}
                      >
                        {u.role === "admin"
                          ? "Make Customer"
                          : "Promote to Admin"}
                      </button>
                      <button
                        type="button"
                        className="ch"
                        disabled={busyUid === u.uid}
                        onClick={() => handleToggleDisabled(u)}
                        style={{
                          color: u.disabled ? "#065F46" : "#991B1B",
                          borderColor: u.disabled ? "#A7F3D0" : "#FCA5A5",
                        }}
                      >
                        {u.disabled ? "Reactivate" : "Suspend"}
                      </button>
                    </>
                  ) : null}
                </div>
              </div>

              {expanded ? (
                <div
                  style={{
                    marginTop: 16,
                    paddingTop: 14,
                    borderTop: "1px solid #e3dfd3",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  {userOrders.length === 0 ? (
                    <p className="mut" style={{ margin: 0, fontSize: 14 }}>
                      No orders linked to {u.email} yet.
                    </p>
                  ) : (
                    userOrders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <div
                          key={order.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                            flexWrap: "wrap",
                            padding: "10px 12px",
                            borderRadius: 12,
                            background: "#F4F1EA",
                          }}
                        >
                          <div>
                            <b>{order.orderNumber}</b> ·{" "}
                            {formatPrice(order.total)} · {order.items.length} item
                            {order.items.length === 1 ? "" : "s"}
                            <div className="mut" style={{ fontSize: 12 }}>
                              {new Date(order.createdAt).toLocaleString("en-GB")}
                            </div>
                          </div>
                          <span
                            className="pill-badge"
                            style={{ background: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : null}
            </div>
          );
        })
      )}
    </div>
  );
}
