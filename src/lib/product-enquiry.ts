import { formatPrice } from "./money.ts";

/**
 * Product enquiry links send shoppers to the contact form with the product
 * (and any selected colour, size and quantity) pre-filled, so every order is
 * handled directly by our team rather than through an online cart.
 */
export interface ProductEnquiryInput {
  name: string;
  price?: number;
  colour?: string;
  size?: string;
  quantity?: number;
}

export interface ProductEnquiryDetails {
  product?: string;
  colour?: string;
  size?: string;
  qty?: number;
  price?: number;
}

const MAX_TEXT_LENGTH = 120;

function cleanText(value: string | null | undefined): string {
  return (value || "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_LENGTH);
}

function cleanNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function buildEnquiryHref(input: ProductEnquiryInput): string {
  const params = new URLSearchParams();
  const product = cleanText(input.name);
  if (product) params.set("product", product);

  const colour = cleanText(input.colour);
  const size = cleanText(input.size);
  if (colour) params.set("colour", colour);
  if (size) params.set("size", size);

  const qty = Math.min(99, Math.floor(cleanNumber(input.quantity) ?? 1));
  if (qty > 1) params.set("qty", String(qty));

  const price = cleanNumber(input.price);
  if (price) params.set("price", String(price));

  const query = params.toString();
  return query ? `/contact?${query}` : "/contact";
}

export function parseEnquiryDetails(
  params: URLSearchParams
): ProductEnquiryDetails {
  const product = cleanText(params.get("product"));
  if (!product) return {};

  const qtyRaw = cleanNumber(params.get("qty"));
  const priceRaw = cleanNumber(params.get("price"));

  return {
    product,
    colour: cleanText(params.get("colour")) || undefined,
    size: cleanText(params.get("size")) || undefined,
    qty: qtyRaw ? Math.min(99, Math.floor(qtyRaw)) : undefined,
    price: priceRaw ?? undefined,
  };
}

/** Pre-fills the contact form message with the exact item the customer wants to order. */
export function buildEnquiryMessage(details: ProductEnquiryDetails): string {
  if (!details.product) return "";

  const parts: string[] = [];
  const variant = [details.colour, details.size].filter(Boolean).join(" / ");
  if (variant) parts.push(variant);
  if (details.qty && details.qty > 1) parts.push(`Qty ${details.qty}`);
  if (details.price) parts.push(formatPrice(details.price));

  const item = parts.length
    ? `${details.product} (${parts.join(", ")})`
    : details.product;

  return `Hello, I would like to enquire about ordering ${item}. Please confirm availability and let me know how to place the order.`;
}
