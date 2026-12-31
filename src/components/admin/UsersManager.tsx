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

  const filterOptions: { id: UserFilter; label: string }[] = [
    { id: "all", label: `All (${counts.all})` },
    { id: "customers", label: `Customers (${counts.customers})` },
    { id: "admins", label: `Admins (${counts.admins})` },
    { id: "suspended", label: `Suspended (${counts.suspended})` },
  ];

  return (
    <div className="adm-mail-manager">
      <AdminStatGrid label="Account summary">
        <AdminStat title="Customers" value={counts.customers} />
        <AdminStat title="Admins" value={counts.admins} />
        <AdminStat title="Suspended" value={counts.suspended} />
      </AdminStatGrid>

      <AdminToolbar>
        <AdminSegmentedControl
          ariaLabel="Filter accounts"
          options={filterOptions}
          value={filter}
          onChange={setFilter}
        />
        <AdminSearchField
          id="adm-user-search"
          placeholder="Search name or email…"
          value={search}
          onChange={setSearch}
        />
      </AdminToolbar>

      <p className="adm-mail-hint" aria-live="polite">
        Showing {filteredUsers.length} account
        {filteredUsers.length === 1 ? "" : "s"}
      </p>

      {filteredUsers.length === 0 ? (
        <p className="adm-review-empty mut" style={{ margin: 0 }}>
          No registered accounts match this filter.
        </p>
      ) : (
        <div className="adm-entity-list">
          {filteredUsers.map((u) => {
            const userOrders = ordersByUser.get(u.uid) ?? [];
            const totalSpent = userOrders
              .filter((o) => o.status !== "cancelled")
              .reduce((sum, o) => sum + o.total, 0);
            const isSelf = u.uid === currentUser?.uid;
            const expanded = expandedUid === u.uid;

            return (
              <article key={u.uid} className="adm-entity-card">
                <div className="adm-entity-head">
                  <div style={{ minWidth: 0 }}>
                    <div className="adm-badge-row">
                      <h3 className="adm-entity-title" style={{ margin: 0 }}>
                        {u.displayName}
                      </h3>
                      <span
                        className="pill-badge"
                        style={{
                          background: u.role === "admin" ? "#2D4BFF" : "#EFF1F5",
                          color: u.role === "admin" ? "#fff" : "#0E1116",
                        }}
                      >
                        {u.role === "admin" ? "Admin" : "Customer"}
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
                    <p className="adm-entity-meta">
                      <a href={`mailto:${u.email}`}>{u.email}</a>
                      {" · Joined "}
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : "—"}
                      {" · "}
                      <b>{userOrders.length}</b> order
                      {userOrders.length === 1 ? "" : "s"} (
                      {formatPrice(totalSpent)} spent)
                    </p>
                    {u.savedAddress?.address ? (
                      <p className="adm-entity-meta" style={{ marginTop: 4 }}>
                        Saved address: {u.savedAddress.address},{" "}
                        {u.savedAddress.city} {u.savedAddress.postalCode}
                      </p>
                    ) : null}
                  </div>
                  <div className="adm-mail-detail-actions">
                    <button
                      type="button"
                      className="ch"
                      onClick={() => setExpandedUid(expanded ? null : u.uid)}
                    >
                      {expanded
                        ? "Hide orders"
                        : `Orders (${userOrders.length})`}
                    </button>
                    {!isSelf ? (
                      <>
                        <button
                          type="button"
                          className="ch"
                          disabled={busyUid === u.uid}
                          onClick={() => void handleToggleRole(u)}
                        >
                          {u.role === "admin"
                            ? "Make customer"
                            : "Make admin"}
                        </button>
                        <button
                          type="button"
                          className="ch"
                          disabled={busyUid === u.uid}
                          onClick={() => void handleToggleDisabled(u)}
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
                  <>
                    <div className="adm-entity-divider" />
                    <div className="adm-entity-inset">
                      {userOrders.length === 0 ? (
                        <p className="mut" style={{ margin: 0, fontSize: 14 }}>
                          No orders linked to {u.email} yet.
                        </p>
                      ) : (
                        userOrders.map((order) => {
                          const meta = ORDER_STATUS_META[order.status];
                          return (
                            <div key={order.id} className="adm-entity-inset-row">
                              <div>
                                <b>{order.orderNumber}</b> ·{" "}
                                {formatPrice(order.total)} · {order.items.length}{" "}
                                item
                                {order.items.length === 1 ? "" : "s"}
                                <div className="mut" style={{ fontSize: 12 }}>
                                  {new Date(order.createdAt).toLocaleString(
                                    "en-GB"
                                  )}
                                </div>
                              </div>
                              <span
                                className="pill-badge"
                                style={{
                                  background: meta.bg,
                                  color: meta.color,
                                }}
                              >
                                {meta.label}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}