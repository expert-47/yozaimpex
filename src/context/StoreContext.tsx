"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_SITE_CONTENT,
  fallbackCategories,
  fallbackProducts,
  fetchCategories,
  fetchProducts,
  fetchHomePromotions,
  fetchSiteContent,
} from "@/lib/store-service";
import type {
  CategoryDoc,
  PromotionDoc,
  SiteContentDoc,
  StoreProduct,
} from "@/types/store";

interface StoreContextValue {
  products: StoreProduct[];
  categories: CategoryDoc[];
  siteContent: SiteContentDoc;
  homePromotions: PromotionDoc[];
  refreshStoreData: () => Promise<void>;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<StoreProduct[]>(() => fallbackProducts());
  const [categories, setCategories] = useState<CategoryDoc[]>(() => fallbackCategories());
  const [siteContent, setSiteContent] = useState<SiteContentDoc>(DEFAULT_SITE_CONTENT);
  const [homePromotions, setHomePromotions] = useState<PromotionDoc[]>([]);

  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastOpen, setToastOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshStoreData = useCallback(async () => {
    const [prods, cats, content, promotions] = await Promise.all([
      fetchProducts(),
      fetchCategories(),
      fetchSiteContent(),
      fetchHomePromotions(),
    ]);
    setProducts(prods);
    setCategories(cats);
    setSiteContent(content);
    setHomePromotions(promotions);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchProducts(),
      fetchCategories(),
      fetchSiteContent(),
      fetchHomePromotions(),
    ]).then(([prods, cats, content, promotions]) => {
      if (!active) return;
      setProducts(prods);
      setCategories(cats);
      setSiteContent(content);
      setHomePromotions(promotions);
    });
    return () => {
      active = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastOpen(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToastOpen(false), 2400);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      siteContent,
      homePromotions,
      refreshStoreData,
      showToast,
    }),
    [
      products,
      categories,
      siteContent,
      homePromotions,
      refreshStoreData,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div id="toast" role="status" aria-live="polite" className={toastOpen ? "on" : ""}>
        {toastMessage}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
