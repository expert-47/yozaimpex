export type UserRole = "user" | "admin";

export interface SavedAddress {
  address: string;
  city: string;
  postalCode: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider?: "password" | "google";
  photoURL?: string;
  disabled?: boolean;
  savedAddress?: SavedAddress;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDoc {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  imageIndex: number;
  gradientIndex: number;
  order: number;
  active: boolean;
  subcategories: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

/** One row of a product specification table (e.g. { label: "Willow", value: "Kashmir" }). */
export interface ProductSpec {
  label: string;
  value: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  subcategory?: string;
  price: number;
  oldPrice?: number;
  imageUrl?: string;
  hoverImageUrl?: string;
  galleryUrls?: string[];
  imageIndex: number;
  tag?: "NEW" | "BEST SELLER" | "HOT" | string;
  description: string;
  rating: number;
  reviewCount: number;
  colors: ProductColor[];
  sizes: string[];
  specs?: ProductSpec[];
  stock: number;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewDoc {
  id: string;
  productId: string;
  uid: string;
  userEmail: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "dispatched"
  | "delivered"
  | "completed"
  | "cancelled";

export const ORDER_STATUS_FLOW: readonly OrderStatus[] = [
  "pending",
  "confirmed",
  "in_progress",
  "dispatched",
  "delivered",
  "completed",
];

export const ALL_ORDER_STATUSES: readonly OrderStatus[] = [
  ...ORDER_STATUS_FLOW,
  "cancelled",
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; color: string; bg: string }
> = {
  pending: {
    label: "Pending",
    description: "Order placed and awaiting confirmation.",
    color: "#7B4E00",
    bg: "#FFF3D6",
  },
  confirmed: {
    label: "Confirmed",
    description: "Order verified and accepted by Yozaimpex.",
    color: "#1B3FD8",
    bg: "#E6ECFF",
  },
  in_progress: {
    label: "In Progress",
    description: "Gear is being picked, packed, and quality-checked.",
    color: "#5B21B6",
    bg: "#EFE7FF",
  },
  dispatched: {
    label: "Dispatched",
    description: "Handed over to courier and on the way.",
    color: "#0E7A5F",
    bg: "#DFF7EE",
  },
  delivered: {
    label: "Delivered",
    description: "Package delivered to your address.",
    color: "#065F46",
    bg: "#D1FAE5",
  },
  completed: {
    label: "Completed",
    description: "Order fulfilled and closed.",
    color: "#0E1116",
    bg: "#D6FF3F",
  },
  cancelled: {
    label: "Cancelled",
    description: "Order was cancelled.",
    color: "#991B1B",
    bg: "#FEE2E2",
  },
};

export interface OrderItem {
  productId: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  imageIndex: number;
  size?: string;
  color?: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  note?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface OrderDoc {
  id: string;
  orderNumber: string;
  uid?: string | null;
  customerEmail: string;
  customerName: string;
  shippingAddress: SavedAddress;
  paymentMethod: "cod" | "card";
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDoc {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImageUrl?: string;
  authorName: string;
  tags: string[];
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageSeoConfig {
  title: string;
  description: string;
  keywords: string;
  ogImage?: string;
}

export interface PromotionDoc {
  id: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  endsAt: string;
  isActive: boolean;
  showOnHome: boolean;
  sortOrder: number;
  imageUrl?: string;
  discountCode?: string;
  isNewsletterWelcome: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ContactThreadStatus = "new" | "replied" | "archived";
export type ContactThreadSource = "web_form" | "imap";

export interface ContactThreadDoc {
  id: string;
  visitorName: string;
  visitorEmail: string;
  subject: string;
  status: ContactThreadStatus;
  source: ContactThreadSource;
  externalMessageId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageDoc {
  id: string;
  threadId: string;
  direction: "inbound" | "outbound";
  fromEmail: string;
  toEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
  messageId?: string;
  adminEmail?: string;
  createdAt: string;
}

export interface NewsletterSubscriberDoc {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
  unsubscribedAt?: string;
  welcomeSentAt?: string;
}

export interface SiteContentDoc {
  siteName: string;
  tagline: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  saleBannerEyebrow: string;
  saleBannerTitle: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  seo: Record<string, PageSeoConfig>;
  updatedAt?: string;
}
