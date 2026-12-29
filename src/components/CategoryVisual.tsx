"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandMark } from "@/components/BrandLogo";
import { getGradientStyle } from "@/data/catalog";
import styles from "@/components/CategoryVisual.module.css";

interface CategoryVisualProps {
  src?: string;
  alt: string;
  gradientIndex: number;
  priority?: boolean;
}

/** Uses administrator-selected category photography, never substitute stock. */
export function CategoryVisual({ src, alt, gradientIndex, priority = false }: CategoryVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!src?.trim() || failed) {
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
      src={src}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes="(max-width: 760px) 84vw, 70vw"
      className={styles.visual}
      onError={() => setFailed(true)}
    />
  );
}
