import type {
  BlogPostDoc,
  CategoryDoc,
  ContactMessageDoc,
  ContactThreadDoc,
  NewsletterSubscriberDoc,
  OrderDoc,
  OrderStatus,
  OrderStatusEvent,
  ProductSpec,
  PromotionDoc,
  ReviewDoc,
  SavedAddress,
  StoreProduct,
  UserProfile,
} from "@/types/store";
import {
  normalizeSubcategories,
  normalizeSubcategoryName,
} from "@/lib/subcategories";

/**
 * Pure Supabase row (Postgres snake_case) <-> TS model mappers.
 * Kept free of browser/server specifics so both the client store service
 * and the server-side catalog fetcher can share them.
 */

function toSpecs(value: unknown): ProductSpec[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (s): s is ProductSpec =>
        Boolean(s) &&
        typeof (s as ProductSpec).label === "string" &&
        typeof (s as ProductSpec).value === "string",
    )
    .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
    .filter((s) => s.label.length > 0 && s.value.length > 0);
}

export function mapProfile(row: Record<string, unknown>): UserProfile {
  return {
    uid: String(row.id),
    email: String(row.email || ""),
    displayName: String(row.display_name || "Player"),
    role: row.role === "admin" ? "admin" : "user",
    authProvider: row.auth_provider === "google" ? "google" : "password",
    photoURL: row.photo_url ? String(row.photo_url) : undefined,
    disabled: Boolean(row.disabled),
    savedAddress: (row.saved_address as SavedAddress | undefined) ?? undefined,
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function mapCategory(row: Record<string, unknown>): CategoryDoc {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description || ""),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    imageIndex: Number(row.image_index || 0),
    gradientIndex: Number(row.gradient_index || 0),
    order: Number(row.sort_order || 1),
    active: Boolean(row.active),
    subcategories: normalizeSubcategories(row.subcategories),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapProduct(row: Record<string, unknown>): StoreProduct {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: String(row.category),
    subcategory: normalizeSubcategoryName(row.subcategory) || undefined,
    price: Number(row.price),
    oldPrice:
      row.old_price !== null && row.old_price !== undefined
        ? Number(row.old_price)
        : undefined,
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    hoverImageUrl: row.hover_image_url ? String(row.hover_image_url) : undefined,
    galleryUrls: Array.isArray(row.gallery_urls)
      ? (row.gallery_urls as string[])
      : undefined,
    imageIndex: Number(row.image_index || 0),
    tag: row.tag ? String(row.tag) : undefined,
    description: String(row.description || ""),
    // Ratings must come from real reviews only. Never default to a seeded
    // value (the previous 4.9 default created fake ratings site-wide).
    rating: Number(row.rating ?? 0) || 0,
    reviewCount: Number(row.review_count ?? 0) || 0,
    colors: Array.isArray(row.colors)
      ? (row.colors as StoreProduct["colors"])
      : [],
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : [],
    specs: toSpecs(row.specs),
    stock: Number(row.stock ?? 25),
    featured: Boolean(row.featured ?? true),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapReview(row: Record<string, unknown>): ReviewDoc {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    uid: String(row.user_id),
    userEmail: String(row.user_email),
    userName: String(row.user_name),
    rating: Number(row.rating),
    comment: String(row.comment),
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function mapOrder(row: Record<string, unknown>): OrderDoc {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    uid: row.user_id ? String(row.user_id) : null,
    customerEmail: String(row.customer_email),
    customerName: String(row.customer_name),
    shippingAddress: row.shipping_address as SavedAddress,
    paymentMethod: row.payment_method === "card" ? "card" : "cod",
    items: (row.items as OrderDoc["items"]) || [],
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    status: row.status as OrderStatus,
    statusHistory: (row.status_history as OrderStatusEvent[]) || [],
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function mapPromotion(row: Record<string, unknown>): PromotionDoc {
  return {
    id: String(row.id),
    eyebrow: String(row.eyebrow || "LIMITED TIME"),
    title: String(row.title || ""),
    ctaLabel: String(row.cta_label || "Shop the sale"),
    ctaHref: String(row.cta_href || "/shop"),
    endsAt: String(row.ends_at || ""),
    isActive: Boolean(row.is_active),
    showOnHome: Boolean(row.show_on_home),
    sortOrder: Number(row.sort_order) || 0,
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    discountCode: row.discount_code ? String(row.discount_code) : undefined,
    isNewsletterWelcome: Boolean(row.is_newsletter_welcome),
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function mapContactThread(row: Record<string, unknown>): ContactThreadDoc {
  return {
    id: String(row.id),
    visitorName: String(row.visitor_name || ""),
    visitorEmail: String(row.visitor_email || ""),
    subject: String(row.subject || ""),
    status:
      row.status === "replied" || row.status === "archived"
        ? row.status
        : "new",
    source: row.source === "imap" ? "imap" : "web_form",
    externalMessageId: row.external_message_id
      ? String(row.external_message_id)
      : undefined,
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function mapContactMessage(row: Record<string, unknown>): ContactMessageDoc {
  return {
    id: String(row.id),
    threadId: String(row.thread_id),
    direction: row.direction === "outbound" ? "outbound" : "inbound",
    fromEmail: String(row.from_email || ""),
    toEmail: String(row.to_email || ""),
    subject: String(row.subject || ""),
    bodyText: String(row.body_text || ""),
    bodyHtml: row.body_html ? String(row.body_html) : undefined,
    messageId: row.message_id ? String(row.message_id) : undefined,
    adminEmail: row.admin_email ? String(row.admin_email) : undefined,
    createdAt: String(row.created_at || ""),
  };
}

export function mapNewsletterSubscriber(
  row: Record<string, unknown>
): NewsletterSubscriberDoc {
  return {
    id: String(row.id),
    email: String(row.email || ""),
    source: String(row.source || "footer"),
    subscribedAt: String(row.subscribed_at || ""),
    unsubscribedAt: row.unsubscribed_at
      ? String(row.unsubscribed_at)
      : undefined,
    welcomeSentAt: row.welcome_sent_at ? String(row.welcome_sent_at) : undefined,
  };
}

export function mapBlog(row: Record<string, unknown>): BlogPostDoc {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    excerpt: String(row.excerpt || ""),
    contentHtml: String(row.content_html || ""),
    coverImageUrl: row.cover_image_url ? String(row.cover_image_url) : undefined,
    authorName: String(row.author_name || "Yozaimpex Editorial"),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    published: Boolean(row.published),
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}
