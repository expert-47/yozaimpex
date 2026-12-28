"use client";

import Image from "next/image";
import { useState } from "react";
import { blogFallbackImage } from "@/lib/blog-utils";
import type { BlogPostDoc } from "@/types/store";
import styles from "./BlogArticle.module.css";

export function BlogArticleMedia({ post, hero = false, featured = false }: { post: BlogPostDoc; hero?: boolean; featured?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const fallback = blogFallbackImage(post, featured);
  const source = post.coverImageUrl?.trim() || fallback;
  const resolved = failedSource === source ? fallback : source;

  return (
    <Image
      src={resolved}
      alt={hero && post.coverImageUrl?.trim() ? post.title : ""}
      fill
      unoptimized
      preload={hero}
      sizes={hero ? "(max-width: 760px) 100vw, (max-width: 1200px) 94vw, 1200px" : "(max-width: 620px) 100vw, (max-width: 900px) 50vw, 400px"}
      className={styles.image}
      onError={() => { if (source !== fallback) setFailedSource(source); }}
    />
  );
}
