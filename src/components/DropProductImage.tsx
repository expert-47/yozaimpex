"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandMark } from "@/components/BrandLogo";
import styles from "@/components/HomeFeaturedDrop.module.css";

interface DropProductImageProps {
  sources: string[];
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}

/**
 * Tries every real catalogue image in priority order, then uses the existing
 * brand mark rather than unrelated stock photography.
 */
export function DropProductImage({
  sources,
  alt,
  className,
  sizes,
  priority = false,
}: DropProductImageProps) {
  const signature = sources.join("\0");
  const [failure, setFailure] = useState({ signature, index: 0 });
  const sourceIndex = failure.signature === signature ? failure.index : 0;
  const src = sources[sourceIndex];
  if (!src) {
    return (
      <div className={styles.imageFallback} role="img" aria-label={`${alt} — image unavailable`}>
        <BrandMark size={44} />
        <span>IMAGE UNAVAILABLE</span>
      </div>
    );
  }

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setFailure({ signature, index: sourceIndex + 1 })}
    />
  );
}
