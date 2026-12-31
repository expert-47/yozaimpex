"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  fetchAllOrders,
  fetchAllReviews,
  fetchAllUsers,
  fetchAllContactThreads,
  fetchAllNewsletterSubscribers,
  fetchAllPromotions,
  fetchBlogs,
  removeReview,
  seedInitialCatalogAndContent,
} from "@/lib/store-service";
import type {
  BlogPostDoc,
  ContactThreadDoc,
  NewsletterSubscriberDoc,
  OrderDoc,
  PromotionDoc,
  ReviewDoc,
  UserProfile,
} from "@/types/store";
import {
  ADMIN_SECTIONS,
  ADMIN_SECTION_ORDER,
  sectionFromPathname,
  type AdminSection,
} from "./nav";

export interface AdminDataValue {
  orders: OrderDoc[];
  users: UserProfile[];
  blogs: BlogPostDoc[];
  promotions: PromotionDoc[];
  reviews: ReviewDoc[];
  contactThreads: ContactThreadDoc[];
  newsletterSubscribers: NewsletterSubscriberDoc[];
  reviewsError: string;
  refreshing: boolean;
  seeding: boolean;
  loadAdminData: () => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  seedStarter: () => Promise<void>;
}

const AdminDataContext = createContext<AdminDataValue | null>(null);

/** Section pages read the shared admin dataset from here. */
export function useAdminData(): AdminDataValue {
  const value = useContext(AdminDataContext);
  if (!value) {
    throw new Error("useAdminData must be used within AdminShell");
  }
  return value;
}

function TabIcon({ section }: { section: AdminSection }) {
  switch (section) {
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
    case "reviews":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3z" />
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
    case "promotions":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 10v4M20 10v4" />
          <path d="M4 12h16" />
          <path d="M8 8v8M16 8v8" />
        </svg>
      );
    case "inbox":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16v12H4z" />
          <path d="M4 7l8 6 8-6" />
        </svg>
      );
    case "subscribers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 19V5h16v14H4z" />
          <path d="M8 10h8M8 14h5" />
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

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, loading, logout } = useAuth();
  const { products, categories, refreshStoreData, showToast } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [blogs, setBlogs] = useState<BlogPostDoc[]>([]);
  const [promotions, setPromotions] = useState<PromotionDoc[]>([]);
  const [contactThreads, setContactThreads] = useState<ContactThreadDoc[]>([]);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<
    NewsletterSubscriberDoc[]
  >([]);
  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [reviewsError, setReviewsError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminData = useCallback(async () => {
    setRefreshing(true);
    let reviewError = "";
    try {
      const [
        allOrders,
        allUsers,
        allBlogs,
        allPromotions,
        allReviews,
        allThreads,
        allSubs,
      ] = await Promise.all([
        fetchAllOrders().catch(() => [] as OrderDoc[]),
        fetchAllUsers().catch(() => [] as UserProfile[]),
        fetchBlogs(false).catch(() => [] as BlogPostDoc[]),
        fetchAllPromotions().catch(() => [] as PromotionDoc[]),
        fetchAllReviews().catch((err) => {
          reviewError =
            err instanceof Error ? err.message : "Could not load reviews.";
          return [] as ReviewDoc[];
        }),
        fetchAllContactThreads().catch(() => [] as ContactThreadDoc[]),
        fetchAllNewsletterSubscribers().catch(
          () => [] as NewsletterSubscriberDoc[]
        ),
      ]);
      setOrders(allOrders);
      setUsers(allUsers);
      setBlogs(allBlogs);
      setPromotions(allPromotions);
      setReviews(allReviews);
      setContactThreads(allThreads);
      setNewsletterSubscribers(allSubs);
      setReviewsError(reviewError);
      await refreshStoreData();
    } catch (err) {
      setReviewsError(
        err instanceof Error ? err.message : "Could not refresh admin data."
      );
    } finally {
      setRefreshing(false);
    }
  }, [refreshStoreData]);

  const deleteReview = useCallback(async (reviewId: string) => {
    await removeReview(reviewId);
    setReviews((current) => current.filter((review) => review.id !== reviewId));
    setReviewsError("");
  }, []);

  const seedStarter = useCallback(async () => {
    setSeeding(true);
    try {
      const res = await seedInitialCatalogAndContent();
      await loadAdminData();
      showToast(
        `Seeded ${res.productsSeeded} products, ${res.categoriesSeeded} categories & ${res.promotionsSeeded} promotion(s) ✓`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed failed.");
    } finally {
      setSeeding(false);
    }
  }, [loadAdminData, showToast]);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace("/adminlogin");
    }
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadAdminData();
    });
    return () => {
      active = false;
    };
  }, [user, isAdmin, loadAdminData]);

  const section = sectionFromPathname(pathname);
  const activeMeta = ADMIN_SECTIONS[section];

  const counts: Record<AdminSection, number | null> = {
    orders: orders.length,
    users: users.length,
    products: products.length,
    reviews: reviews.length,
    categories: categories.length,
    blogs: blogs.length,
    promotions: promotions.length,
    inbox: contactThreads.filter((t) => t.status === "new").length,
    subscribers: newsletterSubscribers.filter((s) => !s.unsubscribedAt).length,
    seo: null,
  };

  const contextValue = useMemo<AdminDataValue>(
    () => ({
      orders,
      users,
      blogs,
      promotions,
      reviews,
      contactThreads,
      newsletterSubscribers,
      reviewsError,
      refreshing,
      seeding,
      loadAdminData,
      deleteReview,
      seedStarter,
    }),
    [
      orders,
      users,
      blogs,
      promotions,
      reviews,
      contactThreads,
      newsletterSubscribers,
      reviewsError,
      refreshing,
      seeding,
      loadAdminData,
      deleteReview,
      seedStarter,
    ]
  );

  if (loading || !user || !isAdmin) {
    return (
      <div className="adm-loading">
        <BrandLogo variant="adaptive" size="md" />
        <p className="mut">Verifying administrator session...</p>
      </div>
    );
  }

  return (
    <AdminDataContext.Provider value={contextValue}>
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
            {ADMIN_SECTION_ORDER.map((key) => {
              const meta = ADMIN_SECTIONS[key];
              const on = section === key;
              return (
                <Link
                  key={key}
                  href={meta.href}
                  className={`adm-nav-item ${on ? "on" : ""}`}
                  aria-current={on ? "page" : undefined}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="adm-nav-left">
                    <TabIcon section={key} />
                    <span>{meta.label}</span>
                  </span>
                  {counts[key] !== null ? (
                    <span className="adm-nav-count">{counts[key]}</span>
                  ) : null}
                </Link>
              );
            })}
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
                <span className="adm-eyebrow-dark">Store administration</span>
                <h1 className="adm-page-title">{activeMeta.heading}</h1>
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
                onClick={() => void seedStarter()}
              >
                {seeding ? "Seeding..." : "Seed starter catalog"}
              </button>
            </div>
          </header>

          <div className="adm-content">{children}</div>
        </div>
      </div>
    </AdminDataContext.Provider>
  );
}
