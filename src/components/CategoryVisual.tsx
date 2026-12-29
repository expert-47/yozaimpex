"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandMark } from "@/components/BrandLogo";
import { getGradientStyle, getUnsplashUrl } from "@/data/catalog";
import styles from "@/components/CategoryVisual.module.css";

interface CategoryVisualProps {
  src?: string;
  alt: string;
  gradientIndex: number;
  imageIndex?: number;
  sizes?: string;
  priority?: boolean;
}

/**
 * Category artwork resolution, in priority order:
 *   1. the administrator-uploaded Supabase `image_url`
 *   2. the catalogue's stock image for this category (`imageIndex`)
 *   3. a branded gradient tile, if the artwork cannot load
 *
 * Step 2 matters because fallback/seeded categories carry `imageIndex` but no
 * `imageUrl` — without it every card renders as an empty gradient panel.
 */
export function CategoryVisual({
  src,
  alt,
  gradientIndex,
  imageIndex = 0,
  sizes = "(max-width: 760px) 84vw, 70vw",
  priority = false,
}: CategoryVisualProps) {
  const adminSrc = src?.trim() ? src : undefined;
  const stockSrc = getUnsplashUrl(imageIndex, 1200);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const candidate = adminSrc && failedSrc !== adminSrc ? adminSrc : stockSrc;

  if (failedSrc === candidate) {
    return (
      <div
        className={styles.fallback}
        style={{ background: getGradientStyle(gradientIndex) }}
        role="img"
        aria-label={`${alt} — category image unavailable`}
      >
        <BrandMark variant="dark" size={58} />
      </div>
    );
  }

  return (
    <Image
      src={candidate}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={styles.visual}
      onError={() => setFailedSrc(candidate)}
    />
  );
}
