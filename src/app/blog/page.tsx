"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Reveal, SmartImage } from "@/components/MotionPrimitives";
import { PageSeoSync } from "@/components/PageSeoSync";
import { fetchBlogs } from "@/lib/store-service";
import type { BlogPostDoc } from "@/types/store";

export default function BlogIndexPage() {
  const [posts, setPosts] = useState<BlogPostDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogs(true)
      .then((list) => {
        if (active) setPosts(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <PageSeoSync pageKey="blog" />
      <PageHeader
        kicker="JOURNAL & TRAINING"
        title="Blog"
        description="Gear breakdowns, match prep, and stories from the Yozaimpex squad."
      />

      <div className="wrap">
        {loading ? (
          <div className="box">Loading stories...</div>
        ) : posts.length === 0 ? (
          <div className="box">
            <h2 className="type-card-title">No stories published yet</h2>
            <p className="mut">
              Check back for gear guides, training tips, and stories from Yoza Impex.
            </p>
            <Link href="/shop" className="btn">
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="tiles" style={{ padding: 0 }}>
            {posts.map((post, idx) => (
              <Reveal key={post.id} delay={Math.min(idx * 0.05, 0.4)}>
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  className="tl"
                  style={{ display: "flex" }}
                >
                  <SmartImage
                    src={post.coverImageUrl}
                    imageIndexOrId={idx + 1}
                    alt={post.title}
                    width={900}
                  />
                  <span style={{ fontSize: 13, opacity: 0.85 }}>
                    {new Date(post.createdAt).toLocaleDateString()} ·{" "}
                    {post.authorName || "Yozaimpex"}
                  </span>
                  <span className="type-section-title case-normal">
                    {post.title}
                  </span>
                  {post.excerpt ? (
                    <p
                      style={{
                        margin: "8px 0 0",
                        fontSize: 14,
                        opacity: 0.9,
                        lineHeight: 1.5,
                      }}
                    >
                      {post.excerpt}
                    </p>
                  ) : null}
                  <b style={{ color: "#D6FF3F", marginTop: 10 }}>Read article →</b>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
