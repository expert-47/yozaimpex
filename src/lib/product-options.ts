import type { ProductColor } from "@/types/store";

/** Colour swatches only when the product has at least one valid name + hex. */
export function getValidProductColors(
  colors: ProductColor[] | undefined | null
): ProductColor[] {
  if (!colors?.length) return [];
  return colors.filter(
    (c) => Boolean(c.name?.trim()) && Boolean(c.hex?.trim())
  );
}

/** Size chips only when the product has at least one non-empty size. */
export function getValidProductSizes(
  sizes: string[] | undefined | null
): string[] {
  if (!sizes?.length) return [];
  return sizes.map((s) => s.trim()).filter(Boolean);
}