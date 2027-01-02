import { PRODUCTS, SPORTS_PANELS } from "@/data/catalog";
import { GUIDE_POSTS } from "@/data/guides";
import type {
  BlogPostDoc,
  CategoryDoc,
  ContactMessageDoc,
  ContactThreadDoc,
  ContactThreadStatus,
  NewsletterSubscriberDoc,
  OrderDoc,
  OrderStatus,
  OrderStatusEvent,
  PromotionDoc,
  ReviewDoc,
  SavedAddress,
  SiteContentDoc,
  StoreProduct,
  UserProfile,
} from "@/types/store";
import {
  mapBlog,
  mapCategory,
  mapContactMessage,
  mapContactThread,
  mapNewsletterSubscriber,
  mapOrder,
  mapProduct,
  mapProfile,
  mapPromotion,
  mapReview,
} from "@/lib/mappers";
import {
  hasReviewValidationErrors,
  validateReviewInput,
} from "@/lib/review-utils";
import { slugify } from "@/lib/text-utils";
import {
  normalizeSubcategories,
  normalizeSubcategoryName,
  subcategorySlug,
} from "@/lib/subcategories";
import { createClient } from "@/utils/supabase/client";

export { slugify };

export const DEFAULT_SITE_CONTENT: SiteContentDoc = {
  siteName: "Yozaimpex",
  tagline: "Performance sportswear and gear for players who never clock out.",
  heroTitleLine1: "Play",
  heroTitleLine2: "Louder.",
  heroSubtitle:
    "Performance sportswear and gear for players who never clock out. Free UK delivery over £75 and 30-day returns.",
  saleBannerEyebrow: "LIMITED TIME",
  saleBannerTitle: "Season sale\nup to 40% off",
  freeShippingThreshold: 75,
  flatShippingFee: 6,
  contactEmail: "contact@yozaimpex.com",
  contactPhone: "07474 209954",
  contactAddress: "167–169 Great Portland Street, 5th Floor, London, W1W 5PF",
  contactHours: "Mon\u2013Sat, 9am\u20137pm",
  seo: {
    home: {
      title: "Cricket, Football, Running & Training Gear UK",
      description:
        "Shop Yozaimpex cricket bats and kit, football gear, running essentials and gym training gear in the UK. Prices in GBP, free UK delivery over \u00a375.",
      keywords:
        "cricket bats UK, football kits, running gear, gym gloves, yozaimpex",
    },
    shop: {
      title: "Shop All Sportswear & Cricket Gear UK",
      description:
        "All Yozaimpex cricket, football, running, training and basketball gear in one place. Filter by sport, size and price in GBP with free UK delivery over \u00a375.",
      keywords: "shop sportswear UK, cricket gear, football gear, yozaimpex shop",
    },
    collections: {
      title: "Sportswear Collections",
      description:
        "Hand-picked Yozaimpex collections for every game and every season \u2014 match day football, summer running, cricket season and winter training.",
      keywords: "sportswear collections, match day, summer run, cricket season",
    },
    blog: {
      title: "Journal: Cricket & Training Guides",
      description:
        "Cricket bat size guides, willow comparisons, knocking-in steps, gym glove advice and running layers \u2014 practical UK guides from Yozaimpex.",
      keywords: "cricket guides, bat size chart, gym glove size guide, yozaimpex journal",
    },
    about: {
      title: "About Yozaimpex",
      description:
        "Made by athletes, for athletes. Learn the Yozaimpex story \u2014 sports gear tested on real pitches, tracks and courts, with fair GBP prices.",
      keywords: "about yozaimpex, sportswear brand UK",
    },
    contact: {
      title: "Contact Yozaimpex",
      description:
        "Questions about an order, a cricket bat size or a team kit quote? Contact the Yozaimpex team \u2014 we reply within one business day.",
      keywords: "contact yozaimpex, support, team kit quote",
    },
  },
};

export function fallbackProducts(): StoreProduct[] {
  return PRODUCTS.map((p) => ({
    id: String(p.id),
    name: p.name,
    slug: slugify(p.name),
    category: p.category,
    price: p.price,
    oldPrice: p.oldPrice,
    imageIndex: p.imageIndex,
    tag: p.tag,
    description: p.description,
    rating: p.rating,
    reviewCount: p.reviewCount,
    colors: p.colors.map((c) => ({ ...c })),
    sizes: [...p.sizes],
    specs: p.specs ? p.specs.map((sp) => ({ ...sp })) : [],
    stock: 25,
    featured: true,
  }));
}

export function fallbackCategories(): CategoryDoc[] {
  return SPORTS_PANELS.map((panel, index) => ({
    id: slugify(panel.name),
    name: panel.name,
    slug: slugify(panel.name),
    description: `${panel.name} footwear, apparel, and match equipment.`,
    imageIndex: panel.imageIndex,
    gradientIndex: panel.gradientIndex,
    order: index + 1,
    active: true,
    subcategories: [],
  }));
}

// ---------- Storage Upload ----------
export async function uploadMediaFile(
  file: File,
  folder: "products" | "categories" | "blogs" | "seo" | "promotions"
): Promise<string> {
  const supabase = createClient();
  const safeName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const path = `${folder}/${safeName}`;
  const { error } = await supabase.storage.from("media").upload(path, file, {
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Store a customer's cropped profile photo under avatars/<uid>/ so storage
 * policies can scope writes to the signed-in user's own folder.
 */
export async function uploadAvatarFile(uid: string, file: File): Promise<string> {
  const supabase = createClient();
  const extension = file.type === "image/png" ? "png" : "jpg";
  const path = `avatars/${uid}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("media").upload(path, file, {
    upsert: true,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

/** Best-effort cleanup of a previously uploaded avatar file. */
export async function removeStoredAvatar(url: string): Promise<void> {
  const marker = "/media/";
  const idx = url.indexOf(marker);
  if (idx === -1 || url.startsWith("data:")) return;
  const path = decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
  if (!path.startsWith("avatars/")) return;
  try {
    const supabase = createClient();
    await supabase.storage.from("media").remove([path]);
  } catch {
    // Orphaned files are harmless; ignore cleanup failures.
  }
}

// ---------- Users ----------
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", uid)
    .maybeSingle();
  if (error || !data) return null;
  return mapProfile(data);
}

export async function ensureUserProfile(input: {
  uid: string;
  email: string;
  displayName?: string;
  authProvider?: "password" | "google";
  photoURL?: string;
}): Promise<UserProfile> {
  const supabase = createClient();
  const existing = await getUserProfile(input.uid);
  if (existing) return existing;

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: input.uid,
        email: input.email.trim().toLowerCase(),
        display_name:
          input.displayName?.trim() || input.email.split("@")[0] || "Player",
        role: "user",
        auth_provider: input.authProvider || "password",
        photo_url: input.photoURL || null,
        disabled: false,
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Could not load user profile.");
  }
  return mapProfile(data);
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map(mapProfile);
}

export async function updateUserRole(
  uid: string,
  role: "user" | "admin"
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", uid);
  if (error) throw new Error(error.message);
}

export async function setUserDisabled(
  uid: string,
  disabled: boolean
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ disabled, updated_at: new Date().toISOString() })
    .eq("id", uid);
  if (error) throw new Error(error.message);
}

export async function updateUserProfileInfo(
  uid: string,
  updates: {
    displayName?: string;
    savedAddress?: SavedAddress;
    photoURL?: string | null;
  }
): Promise<void> {
  const supabase = createClient();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.displayName !== undefined) {
    payload.display_name = updates.displayName;
  }
  if (updates.savedAddress !== undefined) {
    payload.saved_address = updates.savedAddress;
  }
  if (updates.photoURL !== undefined) {
    payload.photo_url = updates.photoURL;
  }
  const { error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", uid);
  if (error) throw new Error(error.message);
}

/** The Google avatar (if any) so "Remove photo" can fall back to it. */
export async function getGoogleAvatarUrl(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const url = data.user?.user_metadata?.avatar_url;
    return typeof url === "string" && url.trim() ? url : null;
  } catch {
    return null;
  }
}

// ---------- Products ----------
export async function fetchProducts(): Promise<StoreProduct[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from("products").select("*");
    if (error || !data || data.length === 0) return fallbackProducts();
    const list = data.map(mapProduct);
    return list.sort((a, b) => {
      const na = Number(a.id);
      const nb = Number(b.id);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });
  } catch {
    return fallbackProducts();
  }
}

export async function fetchProductById(id: string): Promise<StoreProduct | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!error && data) return mapProduct(data);
  } catch {
    // Fallback below
  }
  return fallbackProducts().find((p) => p.id === id) ?? null;
}

const SUBCATEGORY_MIGRATION_HINT =
  "Subcategories are not enabled in the database yet. Run supabase/subcategories-migration.sql in the Supabase SQL Editor, then try again.";

/**
 * When an admin renames a subcategory, keep the products that were in it.
 * Matching is positional: row 2 of the old list is row 2 of the new list, which
 * is how the editors present the list. Errors are ignored so a rename in one
 * group never blocks saving the category.
 */
async function propagateSubcategoryRenames(
  supabase: ReturnType<typeof createClient>,
  categoryName: string,
  previous: string[],
  next: string[]
): Promise<void> {
  const pairs = Math.min(previous.length, next.length);
  for (let index = 0; index < pairs; index++) {
    const from = previous[index];
    const to = next[index];
    if (subcategorySlug(from) === subcategorySlug(to)) continue;
    try {
      await supabase
        .from("products")
        .update({ subcategory: to })
        .eq("category", categoryName)
        .eq("subcategory", from);
    } catch {
      // Best effort only — the admin can re-assign the group per product.
    }
  }
}

export async function saveProduct(
  product: Omit<StoreProduct, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<string> {
  if (!product.imageUrl?.trim()) throw new Error("A primary product image is required.");
  const subcategory = normalizeSubcategoryName(product.subcategory ?? "");
  if (!subcategory) throw new Error("Choose a subcategory for this product.");
  const supabase = createClient();
  const id = existingId || crypto.randomUUID();
  const now = new Date().toISOString();
  const row: Record<string, unknown> = {
    id,
    name: product.name,
    slug: product.slug || slugify(product.name),
    category: product.category,
    subcategory,
    price: product.price,
    old_price: product.oldPrice ?? null,
    image_url: product.imageUrl ?? null,
    hover_image_url: product.hoverImageUrl ?? null,
    gallery_urls: product.galleryUrls ?? [],
    image_index: product.imageIndex,
    tag: product.tag ?? null,
    description: product.description,
    rating: product.rating,
    review_count: product.reviewCount,
    colors: product.colors,
    sizes: product.sizes,
    specs: product.specs ?? [],
    stock: product.stock,
    featured: product.featured,
    updated_at: now,
  };
  let { error } = await supabase.from("products").upsert(row, { onConflict: "id" });
  if (error && /subcategor/i.test(error.message)) {
    // A subcategory is required now, so never save the product without one.
    throw new Error(SUBCATEGORY_MIGRATION_HINT);
  }
  if (error && /specs/i.test(error.message)) {
    // Database not migrated yet (see supabase/seo-migration.sql): retry
    // without the specs column so product saving never breaks.
    const rowWithoutSpecs: Record<string, unknown> = { ...row };
    delete rowWithoutSpecs.specs;
    ({ error } = await supabase
      .from("products")
      .upsert(rowWithoutSpecs, { onConflict: "id" }));
  }
  if (error) throw new Error(error.message);
  return id;
}

export async function removeProduct(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Categories ----------
export async function fetchCategories(): Promise<CategoryDoc[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallbackCategories();
    return data.map(mapCategory);
  } catch {
    return fallbackCategories();
  }
}

export async function saveCategory(
  category: Omit<CategoryDoc, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<string> {
  if (!category.imageUrl?.trim()) throw new Error("A category image is required.");
  if (!category.name.trim() || !category.description.trim() || !Number.isInteger(category.order) || category.order < 1 || typeof category.active !== "boolean") {
    throw new Error("Complete all category fields before saving.");
  }
  const subcategories = normalizeSubcategories(category.subcategories);
  if (subcategories.length === 0) {
    throw new Error("Add at least one subcategory to this category.");
  }
  const supabase = createClient();
  const slug = category.slug || slugify(category.name);
  const id = existingId || slug;
  // Theme accents are no longer picked by admins; keep the stored value valid
  // so older rows and the home panel styling keep working.
  const accentIndex = [0, 1, 2, 3, 4].includes(Number(category.gradientIndex))
    ? Number(category.gradientIndex)
    : 0;
  const row: Record<string, unknown> = {
    id,
    name: category.name,
    slug,
    description: category.description,
    image_url: category.imageUrl ?? null,
    image_index: accentIndex,
    gradient_index: accentIndex,
    sort_order: category.order,
    active: category.active,
    subcategories,
    updated_at: new Date().toISOString(),
  };
  const previous = existingId
    ? await fetchCategorySubcategories(supabase, existingId)
    : null;
  const { error } = await supabase
    .from("categories")
    .upsert(row, { onConflict: "id" });
  if (error) {
    if (/subcategor/i.test(error.message)) throw new Error(SUBCATEGORY_MIGRATION_HINT);
    throw new Error(error.message);
  }
  if (previous && previous.name === category.name) {
    await propagateSubcategoryRenames(
      supabase,
      category.name,
      previous.subcategories,
      subcategories
    );
  }
  return id;
}

/** Read one category's stored name + subcategory list (null when unavailable). */
async function fetchCategorySubcategories(
  supabase: ReturnType<typeof createClient>,
  categoryId: string
): Promise<{ name: string; subcategories: string[] } | null> {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("name,subcategories")
      .eq("id", categoryId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      name: String(data.name ?? ""),
      subcategories: normalizeSubcategories(data.subcategories),
    };
  } catch {
    return null;
  }
}

/**
 * Save only a category's subcategories. Used by the standalone subcategory
 * manager so admins can group products without opening the category editor.
 */
export async function saveSubcategories(
  categoryId: string,
  subcategories: string[]
): Promise<string[]> {
  const names = normalizeSubcategories(subcategories);
  if (names.length === 0) {
    throw new Error("Add at least one subcategory to this category.");
  }
  const supabase = createClient();
  const previous = await fetchCategorySubcategories(supabase, categoryId);
  if (!previous) {
    throw new Error(
      "This category is not stored in the database yet. Save the category first, then manage its subcategories."
    );
  }
  const { data, error } = await supabase
    .from("categories")
    .update({
      subcategories: names,
      updated_at: new Date().toISOString(),
    })
    .eq("id", categoryId)
    .select("id");
  if (error) {
    if (/subcategor/i.test(error.message)) throw new Error(SUBCATEGORY_MIGRATION_HINT);
    throw new Error(error.message);
  }
  if (!data || data.length === 0) {
    throw new Error("That category could not be updated. Refresh and try again.");
  }
  await propagateSubcategoryRenames(
    supabase,
    previous.name,
    previous.subcategories,
    names
  );
  return names;
}

export async function removeCategory(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Reviews (1 per user per product) ----------
export async function fetchAllReviews(): Promise<ReviewDoc[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapReview);
}

export async function fetchHomeReviews(limit = 20): Promise<ReviewDoc[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data
      .map(mapReview)
      .filter((r) => r.comment.trim().length > 0);
  } catch {
    return [];
  }
}

export async function fetchProductReviews(
  productId: string
): Promise<ReviewDoc[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map(mapReview);
  } catch {
    return [];
  }
}

export async function fetchUserProductReview(
  productId: string,
  uid: string
): Promise<ReviewDoc | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .eq("user_id", uid)
      .maybeSingle();
    if (error || !data) return null;
    return mapReview(data);
  } catch {
    return null;
  }
}

export async function submitSingleProductReview(input: {
  productId: string;
  uid: string;
  userEmail: string;
  userName: string;
  rating: number;
  comment: string;
}): Promise<ReviewDoc> {
  const validation = validateReviewInput({
    rating: input.rating,
    comment: input.comment,
  });
  if (hasReviewValidationErrors(validation)) {
    throw new Error(
      validation.rating || validation.comment || "Invalid review details."
    );
  }
  if (!input.productId.trim() || !input.uid.trim()) {
    throw new Error("A product and signed-in user are required.");
  }

  const supabase = createClient();
  const reviewId = crypto.randomUUID();
  const existing = await fetchUserProductReview(input.productId, input.uid);
  if (existing) {
    throw new Error("You have already submitted a review for this product.");
  }

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      id: reviewId,
      product_id: input.productId,
      user_id: input.uid,
      user_email: input.userEmail.trim().toLowerCase(),
      user_name: input.userName.trim() || input.userEmail.split("@")[0],
      rating: input.rating,
      comment: input.comment.trim(),
    })
    .select()
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      throw new Error("You have already submitted a review for this product.");
    }
    throw new Error(error?.message || "Could not publish review.");
  }

  return mapReview(data);
}

export async function removeReview(reviewId: string): Promise<void> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) {
    throw new Error("Review not found or you do not have permission to delete it.");
  }
}

// ---------- Orders ----------
// Online order placement is retired; orders are created from customer enquiries.
export async function fetchUserOrders(
  uid: string,
  email?: string
): Promise<OrderDoc[]> {
  try {
    const supabase = createClient();
    const cleanEmail = email?.trim().toLowerCase();
    const filter = cleanEmail
      ? `user_id.eq.${uid},customer_email.eq.${cleanEmail}`
      : `user_id.eq.${uid}`;
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .or(filter)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map(mapOrder);
  } catch {
    return [];
  }
}

export async function fetchAllOrders(): Promise<OrderDoc[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map(mapOrder);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  note?: string,
  updatedBy?: string
): Promise<void> {
  const supabase = createClient();
  const { data: current, error: fetchErr } = await supabase
    .from("orders")
    .select("status_history")
    .eq("id", orderId)
    .single();
  if (fetchErr || !current) throw new Error("Order not found.");

  const history = Array.isArray(current.status_history)
    ? (current.status_history as OrderStatusEvent[])
    : [];
  const nextEvent: OrderStatusEvent = {
    status,
    note: note?.trim() || undefined,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };

  const { error } = await supabase
    .from("orders")
    .update({
      status,
      status_history: [...history, nextEvent],
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) throw new Error(error.message);
}

// ---------- Blogs ----------
export async function fetchBlogs(onlyPublished = false): Promise<BlogPostDoc[]> {
  try {
    const supabase = createClient();
    let q = supabase
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });
    if (onlyPublished) {
      q = q.eq("published", true);
    }
    const { data, error } = await q;
    if (!error && data && data.length > 0) return data.map(mapBlog);
  } catch {
    // Fall through to the built-in guides below.
  }
  // No database posts yet: serve the built-in editorial guides so the
  // journal is never empty.
  return GUIDE_POSTS.filter((post) => (onlyPublished ? post.published : true));
}

export async function fetchBlogBySlug(slug: string): Promise<BlogPostDoc | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (!error && data) return mapBlog(data);
  } catch {
    // Fall through to the built-in guides below.
  }
  return GUIDE_POSTS.find((post) => post.slug === slug) ?? null;
}

export async function saveBlogPost(
  post: Omit<BlogPostDoc, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<string> {
  const supabase = createClient();
  const payload = {
    title: post.title,
    slug: post.slug || slugify(post.title),
    excerpt: post.excerpt,
    content_html: post.contentHtml,
    cover_image_url: post.coverImageUrl ?? null,
    author_name: post.authorName,
    tags: post.tags,
    published: post.published,
    seo_title: post.seoTitle ?? null,
    seo_description: post.seoDescription ?? null,
    updated_at: new Date().toISOString(),
  };

  if (existingId) {
    const { error } = await supabase
      .from("blogs")
      .update(payload)
      .eq("id", existingId);
    if (error) throw new Error(error.message);
    return existingId;
  }

  const { data, error } = await supabase
    .from("blogs")
    .insert(payload)
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message || "Could not save blog.");
  return String(data.id);
}

export async function removeBlogPost(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("blogs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Home promotions ----------
export async function fetchHomePromotions(): Promise<PromotionDoc[]> {
  try {
    const supabase = createClient();
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("promotions")
      .select("*")
      .eq("is_active", true)
      .eq("show_on_home", true)
      .gt("ends_at", now)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error || !data) return [];
    return data.map(mapPromotion);
  } catch {
    return [];
  }
}

export async function fetchAllPromotions(): Promise<PromotionDoc[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("promotions")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map(mapPromotion);
  } catch {
    return [];
  }
}

export async function savePromotion(
  input: Omit<PromotionDoc, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<string> {
  const supabase = createClient();
  const now = new Date().toISOString();
  const payload = {
    eyebrow: input.eyebrow.trim() || "LIMITED TIME",
    title: input.title.trim(),
    cta_label: input.ctaLabel.trim() || "Shop the sale",
    cta_href: input.ctaHref.trim() || "/shop",
    ends_at: input.endsAt,
    is_active: input.isActive,
    show_on_home: input.showOnHome,
    sort_order: input.sortOrder,
    image_url: input.imageUrl?.trim() || null,
    discount_code: input.discountCode?.trim() || null,
    is_newsletter_welcome: input.isNewsletterWelcome,
    updated_at: now,
  };

  if (input.isNewsletterWelcome) {
    await supabase
      .from("promotions")
      .update({ is_newsletter_welcome: false })
      .neq("id", existingId || "00000000-0000-0000-0000-000000000000");
  }

  if (existingId) {
    const { error } = await supabase
      .from("promotions")
      .update(payload)
      .eq("id", existingId);
    if (error) throw new Error(error.message);
    return existingId;
  }

  const { data, error } = await supabase
    .from("promotions")
    .insert(payload)
    .select("id")
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Could not save promotion.");
  }
  return String(data.id);
}

export async function removePromotion(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("promotions").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

async function seedDefaultPromotion(supabase: ReturnType<typeof createClient>): Promise<void> {
  const { count, error: countErr } = await supabase
    .from("promotions")
    .select("id", { count: "exact", head: true });
  if (countErr) return;
  if (count && count > 0) return;

  const endsAt = new Date(Date.now() + 7 * 864e5).toISOString();
  const now = new Date().toISOString();
  await supabase.from("promotions").insert({
    eyebrow: "LIMITED TIME",
    title: "Season sale\nup to 40% off",
    cta_label: "Shop the sale",
    cta_href: "/shop",
    ends_at: endsAt,
    is_active: true,
    show_on_home: true,
    sort_order: 0,
    image_url: null,
    created_at: now,
    updated_at: now,
  });
}

// ---------- Site Content & SEO ----------
export async function fetchSiteContent(): Promise<SiteContentDoc> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("data, updated_at")
      .eq("id", "global")
      .maybeSingle();
    if (error || !data?.data) return DEFAULT_SITE_CONTENT;
    const saved = data.data as Partial<SiteContentDoc>;
    return {
      ...DEFAULT_SITE_CONTENT,
      ...saved,
      seo: {
        ...DEFAULT_SITE_CONTENT.seo,
        ...(saved.seo || {}),
      },
      updatedAt: data.updated_at ? String(data.updated_at) : undefined,
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteContent(content: SiteContentDoc): Promise<void> {
  const supabase = createClient();
  const now = new Date().toISOString();
  const { error } = await supabase.from("site_content").upsert(
    {
      id: "global",
      data: { ...content, updatedAt: now },
      updated_at: now,
    },
    { onConflict: "id" }
  );
  if (error) throw new Error(error.message);
}

// ---------- Seed Initial Data ----------
export async function seedInitialCatalogAndContent(): Promise<{
  productsSeeded: number;
  categoriesSeeded: number;
  promotionsSeeded: number;
}> {
  const supabase = createClient();
  const now = new Date().toISOString();

  const categories = fallbackCategories();
  const catRows = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image_url: c.imageUrl ?? null,
    image_index: c.imageIndex,
    gradient_index: c.gradientIndex,
    sort_order: c.order,
    active: c.active,
    updated_at: now,
  }));
  const { error: catErr } = await supabase
    .from("categories")
    .upsert(catRows, { onConflict: "id" });
  if (catErr) throw new Error(catErr.message);

  const products = fallbackProducts();
  const prodRows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    price: p.price,
    old_price: p.oldPrice ?? null,
    image_url: p.imageUrl ?? null,
    hover_image_url: p.hoverImageUrl ?? null,
    gallery_urls: p.galleryUrls ?? [],
    image_index: p.imageIndex,
    tag: p.tag ?? null,
    description: p.description,
    rating: p.rating,
    review_count: p.reviewCount,
    colors: p.colors,
    sizes: p.sizes,
    specs: p.specs ?? [],
    stock: p.stock,
    featured: p.featured,
    updated_at: now,
  }));
  let { error: prodErr } = await supabase
    .from("products")
    .upsert(prodRows, { onConflict: "id" });
  if (prodErr && /specs/i.test(prodErr.message)) {
    const rowsWithoutSpecs = prodRows.map((row) => {
      const rest: Record<string, unknown> = { ...row };
      delete rest.specs;
      return rest;
    });
    ({ error: prodErr } = await supabase
      .from("products")
      .upsert(rowsWithoutSpecs, { onConflict: "id" }));
  }
  if (prodErr) throw new Error(prodErr.message);

  await saveSiteContent(DEFAULT_SITE_CONTENT);

  await seedDefaultPromotion(supabase);
  const { count: promoCount } = await supabase
    .from("promotions")
    .select("id", { count: "exact", head: true });

  return {
    productsSeeded: products.length,
    categoriesSeeded: categories.length,
    promotionsSeeded: promoCount ?? 0,
  };
}

// ---------- Contact inbox & newsletter ----------
export async function fetchAllContactThreads(): Promise<ContactThreadDoc[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("contact_threads")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error || !data) return [];
  return data.map(mapContactThread);
}

export async function fetchContactMessages(
  threadId: string
): Promise<ContactMessageDoc[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data.map(mapContactMessage);
}

export async function updateContactThreadStatus(
  threadId: string,
  status: ContactThreadStatus
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("contact_threads")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", threadId);
  if (error) throw new Error(error.message);
}

export async function fetchAllNewsletterSubscribers(): Promise<
  NewsletterSubscriberDoc[]
> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("subscribed_at", { ascending: false });
  if (error || !data) return [];
  return data.map(mapNewsletterSubscriber);
}

export async function unsubscribeNewsletter(email: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("email", email.trim().toLowerCase());
  if (error) throw new Error(error.message);
}

export async function removeNewsletterSubscriber(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
}
