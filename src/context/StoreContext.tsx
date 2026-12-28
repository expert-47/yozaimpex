"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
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

type CartMap = Record<string, number>;

export interface CartLine {
  product: StoreProduct;
  quantity: number;
}

interface StoreContextValue {
  products: StoreProduct[];
  categories: CategoryDoc[];
  siteContent: SiteContentDoc;
  homePromotions: PromotionDoc[];
  refreshStoreData: () => Promise<void>;
  catalogLoading: boolean;
  catalogError: boolean;
  lines: CartLine[];
  count: number;
  total: number;
  addItem: (id: string | number, quantity?: number) => void;
  removeItem: (id: string | number) => void;
  clearCart: () => void;
  showToast: (message: string) => void;
}

const STORAGE_KEY = "yz";
const EMPTY_CART: CartMap = {};
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: CartMap = EMPTY_CART;

function parseCartRaw(raw: string | null): CartMap {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: CartMap = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === "number" && Number.isFinite(val) && val > 0) {
        clean[key] = Math.floor(val);
      }
    }
    return clean;
  } catch {
    return EMPTY_CART;
  }
}

function getCartSnapshot(): CartMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSnapshot = parseCartRaw(raw);
    }
    return cachedSnapshot;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartMap {
  return EMPTY_CART;
}

function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeCartStorage(map: CartMap): void {
  const raw = JSON.stringify(map);
  cachedRaw = raw;
  cachedSnapshot = map;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage quota/privacy mode errors
  }
  listeners.forEach((listener) => listener());
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const cartMap = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const [products, setProducts] = useState<StoreProduct[]>(() => fallbackProducts());
  const [categories, setCategories] = useState<CategoryDoc[]>(() => fallbackCategories());
  const [siteContent, setSiteContent] = useState<SiteContentDoc>(DEFAULT_SITE_CONTENT);
  const [homePromotions, setHomePromotions] = useState<PromotionDoc[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);

  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastOpen, setToastOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshStoreData = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(false);
    try {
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
    } catch (error) {
      setCatalogError(true);
      if (process.env.NODE_ENV !== "production") {
        console.error("[store] Could not refresh the catalogue", error);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchProducts(),
      fetchCategories(),
      fetchSiteContent(),
      fetchHomePromotions(),
    ])
      .then(([prods, cats, content, promotions]) => {
        if (!active) return;
        setProducts(prods);
        setCategories(cats);
        setSiteContent(content);
        setHomePromotions(promotions);
      })
      .catch((error) => {
        if (!active) return;
        setCatalogError(true);
        if (process.env.NODE_ENV !== "production") {
          console.error("[store] Could not load the catalogue", error);
        }
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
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

  const addItem = useCallback((id: string | number, quantity = 1) => {
    const current = getCartSnapshot();
    const key = String(id);
    const nextQty = (current[key] || 0) + quantity;
    const copy = { ...current };
    if (nextQty <= 0) {
      delete copy[key];
    } else {
      copy[key] = nextQty;
    }
    writeCartStorage(copy);
  }, []);

  const removeItem = useCallback((id: string | number) => {
    const current = getCartSnapshot();
    const copy = { ...current };
    delete copy[String(id)];
    writeCartStorage(copy);
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage({});
  }, []);

  const lines = useMemo<CartLine[]>(() => {
    return Object.entries(cartMap)
      .map(([key, quantity]) => {
        const product = products.find((item) => item.id === key);
        return product ? { product, quantity } : null;
      })
      .filter((entry): entry is CartLine => entry !== null);
  }, [cartMap, products]);

  const count = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );

  const total = useMemo(
    () => lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
    [lines]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      siteContent,
      homePromotions,
      refreshStoreData,
      catalogLoading,
      catalogError,
      lines,
      count,
      total,
      addItem,
      removeItem,
      clearCart,
      showToast,
    }),
    [
      products,
      categories,
      siteContent,
      homePromotions,
      refreshStoreData,
      catalogLoading,
      catalogError,
      lines,
      count,
      total,
      addItem,
      removeItem,
      clearCart,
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
