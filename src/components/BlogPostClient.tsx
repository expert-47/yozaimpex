"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SmartImage } from "@/components/MotionPrimitives";
import { PageSeoSync } from "@/components/PageSeoSync";
import { fetchBlogBySlug } from "@/lib/store-service";
import type { BlogPostDoc } from "@/types/store";

export function BlogPostClient({ slug }: { slug: string }) {
  const [post, setPost] = useState<BlogPostDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchBlogBySlug(slug)
      .then((found) => {
        if (active) setPost(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (slug && loading) {
    return (
      <main>
        <div className="ph">Loading article...</div>
      </main>
    );
  }

  if (!post || !post.published) {
    return (
      <main>
        <div style={{ textAlign: "center", padding: "180px 5vw 60px" }}>
          <h1 className="d" style={{ fontSize: 64 }}>
            Article not found
          </h1>
          <Link href="/blog" className="btn">
            Back to stories
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <PageSeoSync
        pageKey="blog"
        customTitle={post.seoTitle || `${post.title} — Yozaimpex`}
        customDescription={post.seoDescription || post.excerpt}
      />

      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          {new Date(post.createdAt).toLocaleDateString()} ·{" "}
          {post.authorName || "Yozaimpex"}
        </span>
        <h1 className="d">{post.title}</h1>
        {post.excerpt ? <p>{post.excerpt}</p> : null}
      </header>

      {post.coverImageUrl ? (
        <div className="wrap" style={{ marginBottom: 40 }}>
          <div className="bi" style={{ minHeight: "clamp(260px, 45vw, 480px)" }}>
            <SmartImage
              src={post.coverImageUrl}
              imageIndexOrId={1}
              alt={post.title}
              width={1200}
              priority
            />
          </div>
        </div>
      ) : null}

      <article
        className="prose blog-content"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />

      <div className="prose" style={{ marginTop: 48 }}>
        <Link href="/blog" className="btn ghost">
          ← All stories
        </Link>
      </div>
    </main>
  );
}
