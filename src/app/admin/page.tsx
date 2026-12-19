"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { BlogsManager } from "@/components/admin/BlogsManager";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { SiteContentManager } from "@/components/admin/SiteContentManager";
import { UsersManager } from "@/components/admin/UsersManager";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  fetchAllOrders,
  fetchAllUsers,
  fetchBlogs,
  seedInitialCatalogAndContent,
} from "@/lib/store-service";
import type { BlogPostDoc, OrderDoc, UserProfile } from "@/types/store";

type AdminTab =
  | "orders"
  | "users"
  | "products"
  | "categories"
  | "blogs"
  | "seo";

const TAB_META: Record<
  AdminTab,
  { label: string; heading: string; subtitle: string }
> = {
  orders: {
    label: "Orders",
    heading: "Orders & Fulfillment",
    subtitle:
      "Review new and completed orders, inspect items, and advance delivery statuses.",
  },
  users: {
    label: "Users",
    heading: "Registered Accounts",
    subtitle:
      "Monitor customer signups, linked order totals, admin roles, and account access.",
  },
  products: {
    label: "Products",
    heading: "Product Catalog",
    subtitle:
      "Create, edit, price, and upload photography for every item in the store.",
  },
  categories: {
    label: "Categories",
    heading: "Sport Categories",
    subtitle:
      "Manage category cards, storefront visibility, accent themes, and ordering.",
  },
  blogs: {
    label: "Blogs",
    heading: "Journal & Stories",
    subtitle:
      "Compose rich-text articles, cover images, and per-post SEO descriptions.",
  },
  seo: {
    label: "Site & SEO",
    heading: "Site Content & SEO",
    subtitle:
      "Control global hero copy, shipping fees, contact details, and page meta tags.",
  },
};

function TabIcon({ tab }: { tab: AdminTab }) {
  switch (tab) {
    case "orders":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 7h12l1 12H5L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 19a6 6 0 0 1 12 0" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M16 19h5a4 4 0 0 0-4-4" />
        </svg>
      );
    case "products":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </svg>
      );
    case "categories":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="8" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
          <rect x="13" y="13" width="8" height="8" rx="2" />
        </svg>
      );
    case "blogs":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v14H4z" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "seo":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
  }
}

export default function AdminDashboardPage() {
  const { user, profile, isAdmin, loading, logout } = useAuth();
  const { products, categories, siteContent, refreshStoreData, showToast } =
    useStore();
  const router = useRouter();

  const [tab, setTab] = useState<AdminTab>("orders");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [blogs, setBlogs] = useState<BlogPostDoc[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [allOrders, allUsers, allBlogs] = await Promise.all([
        fetchAllOrders().catch(() => [] as OrderDoc[]),
        fetchAllUsers().catch(() => [] as UserProfile[]),
        fetchBlogs(false).catch(() => [] as BlogPostDoc[]),
      ]);
      setOrders(allOrders);
      setUsers(allUsers);
      setBlogs(allBlogs);
      await refreshStoreData();
    } finally {
      setRefreshing(false);
    }
  }, [refreshStoreData]);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace("/adminlogin");
    }
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    Promise.all([
      fetchAllOrders().catch(() => [] as OrderDoc[]),
      fetchAllUsers().catch(() => [] as UserProfile[]),
      fetchBlogs(false).catch(() => [] as BlogPostDoc[]),
    ]).then(([allOrders, allUsers, allBlogs]) => {
      if (!active) return;
      setOrders(allOrders);
      setUsers(allUsers);
      setBlogs(allBlogs);
    });
    return () => {
      active = false;
    };
  }, [user, isAdmin]);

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

  const counts: Record<AdminTab, number | null> = {
    orders: orders.length,
    users: users.length,
    products: products.length,
    categories: categories.length,
    blogs: blogs.length,
    seo: null,
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialCatalogAndContent();
      await loadAdminData();
      showToast(
        `Seeded ${res.productsSeeded} products & ${res.categoriesSeeded} categories ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed failed.");
    } finally {
      setSeeding(false);
    }
  };

  if (loading || !user || !isAdmin) {
    return (
      <div className="adm-loading">
        <BrandLogo variant="adaptive" size="md" />
        <p className="mut">Verifying administrator session...</p>
      </div>
    );
  }

  const activeMeta = TAB_META[tab];

  return (
    <div className="adm-shell">
      {sidebarOpen ? (
        <div
          className="adm-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside className={`adm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="adm-sidebar-top">
          <div className="adm-sidebar-brand">
            <BrandLogo variant="dark" size="sm" />
            <span className="adm-role-tag">ADMIN</span>
          </div>
          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav className="adm-nav" aria-label="Admin sections">
          {(Object.keys(TAB_META) as AdminTab[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`adm-nav-item ${tab === key ? "on" : ""}`}
              onClick={() => {
                setTab(key);
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <TabIcon tab={key} />
                <span>{TAB_META[key].label}</span>
              </span>
              {counts[key] !== null ? (
                <span className="adm-nav-count">{counts[key]}</span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-profile-chip">
            <div className="adm-avatar">
              {(profile?.displayName || "A").slice(0, 1).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <b style={{ display: "block", fontSize: 13 }}>
                {profile?.displayName || "Admin"}
              </b>
              <span
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#A3A099",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {profile?.email}
              </span>
            </div>
          </div>

          <div className="adm-foot-actions">
            <Link href="/" target="_blank" className="adm-ghost-btn">
              View Storefront ↗
            </Link>
            <button
              type="button"
              className="adm-ghost-btn danger"
              onClick={async () => {
                await logout();
                router.push("/adminlogin");
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="adm-workspace">
        <header className="adm-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button
              type="button"
              className="adm-mobile-menu"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <div>
              <span className="adm-eyebrow-dark">YOZAIMPEX CONTROL ROOM</span>
              <h1 className="d adm-page-title">{activeMeta.heading}</h1>
            </div>
          </div>

          <div className="adm-topbar-actions">
            <button
              type="button"
              className="ch"
              disabled={refreshing}
              onClick={() => void loadAdminData()}
            >
              {refreshing ? "Refreshing..." : "Refresh data"}
            </button>
            <button
              type="button"
              className="ch on"
              disabled={seeding}
              onClick={handleSeed}
            >
              {seeding ? "Seeding..." : "Seed starter catalog"}
            </button>
          </div>
        </header>

        <div className="adm-content">
          <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
            {activeMeta.subtitle}
          </p>

          <div className="adm-kpis">
            <div className="adm-kpi-card accent-blue">
              <span>ACTIVE ORDERS</span>
              <b className="d">{metrics.activeOrders}</b>
              <small>Awaiting fulfillment</small>
            </div>
            <div className="adm-kpi-card accent-volt">
              <span>TOTAL REVENUE</span>
              <b className="d">${metrics.revenue}</b>
              <small>Non-cancelled orders</small>
            </div>
            <div className="adm-kpi-card accent-ink">
              <span>REGISTERED USERS</span>
              <b className="d">{users.length}</b>
              <small>Customer &amp; admin accounts</small>
            </div>
            <div className="adm-kpi-card accent-emerald">
              <span>CATALOG ITEMS</span>
              <b className="d">{products.length}</b>
              <small>{categories.length} sport categories</small>
            </div>
            <div className="adm-kpi-card accent-coral">
              <span>PUBLISHED BLOGS</span>
              <b className="d">{metrics.publishedBlogs}</b>
              <small>{blogs.length} total posts</small>
            </div>
          </div>

          <section className="adm-stage">
            {tab === "orders" ? (
              <OrdersManager orders={orders} onRefresh={loadAdminData} />
            ) : null}

            {tab === "users" ? (
              <UsersManager
                users={users}
                orders={orders}
                onRefresh={loadAdminData}
              />
            ) : null}

            {tab === "products" ? (
              <ProductsManager
                products={products}
                categories={categories}
                onRefresh={loadAdminData}
              />
            ) : null}

            {tab === "categories" ? (
              <CategoriesManager
                categories={categories}
                onRefresh={loadAdminData}
              />
            ) : null}

            {tab === "blogs" ? (
              <BlogsManager blogs={blogs} onRefresh={loadAdminData} />
            ) : null}

            {tab === "seo" ? (
              <SiteContentManager
                key={siteContent.updatedAt || "default"}
                content={siteContent}
                onRefresh={loadAdminData}
              />
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
