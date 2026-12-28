import type { StoreProduct } from "@/types/store";

/** The Drop uses the catalogue's existing featured flag and server order. */
export function getFeaturedProducts(products: StoreProduct[]): StoreProduct[] {
  return products.filter((product) => product.featured);
}

/**
 * Use the administrator-selected primary image first, then any existing
 * gallery or hover image. No substitute product photography is introduced.
 */
export function getProductImageUrls(product: StoreProduct): string[] {
  const candidates = [
    product.imageUrl,
    ...(product.galleryUrls ?? []),
    product.hoverImageUrl,
  ];
  return [...new Set(
    candidates
      .filter((url): url is string => Boolean(url?.trim()))
      .map((url) => url.trim()),
  )];
}

/** Discount is derived only when the stored original price is actually higher. */
export function getDiscountPercentage(product: StoreProduct): number | null {
  const { price, oldPrice } = product;
  if (
    !Number.isFinite(price) ||
    !Number.isFinite(oldPrice) ||
    price <= 0 ||
    oldPrice! <= price
  ) {
    return null;
  }
  return Math.round(((oldPrice! - price) / oldPrice!) * 100);
}

export function validateDropSelection(
  product: StoreProduct | null,
  selectedSize: string,
  quantity: number,
  alreadyInCart = 0,
): string | null {
  if (!product) return "This product is no longer available.";
  if (!Number.isFinite(product.stock) || product.stock <= 0) {
    return "This product is currently unavailable.";
  }
  const remainingStock = Math.max(0, product.stock - alreadyInCart);
  if (remainingStock === 0) {
    return alreadyInCart > 0
      ? "All available stock is already in your cart."
      : "This product is currently unavailable.";
  }
  const sizes = product.sizes.map((size) => size.trim()).filter(Boolean);
  if (sizes.length > 0 && !sizes.includes(selectedSize)) {
    return "Please select a size.";
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return "Please choose a valid quantity.";
  }
  if (quantity > remainingStock) {
    return alreadyInCart > 0
      ? `Only ${remainingStock} more available.`
      : `Only ${remainingStock} available.`;
  }
  return null;
}
