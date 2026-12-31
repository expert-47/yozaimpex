"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ALL_BLOG_CATEGORIES,
  blogCategories,
  blogCategory,
  blogFallbackImage,
  blogReadingTime,
  filterBlogPosts,
  formatBlogDate,
} from "@/lib/blog-utils";
import type { BlogPostDoc } from "@/types/store";
import styles from "./BlogIndex.module.css";

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  );
}

function BlogImage({ post, featured = false }: { post: BlogPostDoc; featured?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const fallback = blogFallbackImage(post, featured);
  const source = post.coverImageUrl?.trim() || fallback;
  const resolved = failedSource === source ? fallback : source;

  return (
    <Image
      src={resolved}
      alt=""
      fill
      unoptimized
      preload={featured}
      sizes={featured ? "(max-width: 760px) 100vw, (max-width: 1200px) 55vw, 650px" : "(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 400px"}
      className={styles.image}
      onError={() => { if (source !== fallback) setFailedSource(source); }}
    />
  );
}

function BlogMeta({ post }: { post: BlogPostDoc }) {
  const date = formatBlogDate(post.createdAt);
  const minutes = blogReadingTime(post.contentHtml);
  return (
    <div className={styles.meta}>
      {date ? <time dateTime={post.createdAt}>{date}</time> : null}
      {date && post.authorName ? <span aria-hidden="true">·</span> : null}
      {post.authorName ? <span>{post.authorName}</span> : <span>Yozaimpex</span>}
      {minutes ? <><span aria-hidden="true">·</span><span>{minutes} min read</span></> : null}
    </div>
  );
}

function FeaturedPost({ post }: { post: BlogPostDoc }) {
  return (
    <section className={styles.featuredSection} aria-label="Featured story">
      <Link href={`/blog/${encodeURIComponent(post.slug)}`} className={styles.featured} aria-label={post.title}>
        <div className={styles.featuredMedia}>
          <BlogImage post={post} featured />
          <span className={styles.imageLabel}><span /> Featured story</span>
        </div>
        <div className={styles.featuredBody}>
          <div className={styles.featuredTop}>
            <span className={styles.category}>{blogCategory(post)}</span>
            <span className={styles.featuredNumber}>01 / THE JOURNAL</span>
          </div>
          <h2>{post.title}</h2>
          {post.excerpt ? <p className={styles.featuredExcerpt}>{post.excerpt}</p> : null}
          <BlogMeta post={post} />
          <span className={styles.featuredCta}>Read the story <span className={styles.arrowCircle}><ArrowIcon /></span></span>
        </div>
      </Link>
    </section>
  );
}

function BlogCard({ post, wide = false }: { post: BlogPostDoc; wide?: boolean }) {
  return (
    <article className={`${styles.card}${wide ? ` ${styles.wideCard}` : ""}`} data-category={blogCategory(post)}>
      <Link href={`/blog/${encodeURIComponent(post.slug)}`} className={styles.cardLink} aria-label={post.title}>
        <div className={styles.cardMedia}>
          <BlogImage post={post} />
          <span className={styles.cardCategory}>{blogCategory(post)}</span>
        </div>
        <div className={styles.cardBody}>
          <h3>{post.title}</h3>
          {post.excerpt ? <p className={styles.cardExcerpt}>{post.excerpt}</p> : null}
          <BlogMeta post={post} />
          <span className={styles.cardCta}>Read article <ArrowIcon /></span>
        </div>
      </Link>
    </article>
  );
}

export function BlogIndex({ posts }: { posts: BlogPostDoc[] }) {
  const [category, setCategory] = useState(ALL_BLOG_CATEGORIES);
  const [query, setQuery] = useState("");
  const categories = [ALL_BLOG_CATEGORIES, ...blogCategories(posts)];
  const isFiltered = category !== ALL_BLOG_CATEGORIES || Boolean(query.trim());
  const filtered = filterBlogPosts(posts, category, query);
  const featured = !isFiltered ? posts[0] : undefined;
  const visible = isFiltered ? filtered : posts.slice(1);
  const count = isFiltered ? filtered.length : posts.length;

  const clearFilters = () => {
    setCategory(ALL_BLOG_CATEGORIES);
    setQuery("");
  };

  return (
    <main className={styles.page}>
      <header className={styles.masthead}>
        <div className={styles.shell}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span>
          </nav>
          <div className={styles.mastheadMain}>
            <div>
              <p className={styles.kicker}><span /> THE YOZAIMPEX JOURNAL</p>
              <h1>The Blog<span>.</span></h1>
              <p className={styles.lead}>Gear breakdowns, match prep, and stories from the Yozaimpex squad.</p>
            </div>
            <div className={styles.mastheadAside} aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                <path d="M24 1v46M1 24h46M8 8l32 32M40 8 8 40" />
                <circle cx="24" cy="24" r="9" />
              </svg>
              <p>Better gear.<br /><strong>Better game.</strong></p>
            </div>
          </div>
        </div>
      </header>

      <div className={styles.shell}>
        {posts.length === 0 ? (
          <section className={styles.empty} aria-labelledby="blog-empty-title">
            <div className={styles.emptyIcon}><SearchIcon /></div>
            <h2 id="blog-empty-title">No stories published yet</h2>
            <p>Check back for gear guides, training tips, and stories from Yozaimpex.</p>
            <Link href="/shop" className={styles.resetButton}>Browse the shop <ArrowIcon /></Link>
          </section>
        ) : (
          <>
            {featured ? <FeaturedPost post={featured} /> : null}
            {posts.length > 1 ? (
              <section className={styles.stories} aria-labelledby="blog-stories-title">
                <div className={styles.sectionHead}>
                  <div>
                    <p className={styles.sectionKicker}>FIND YOUR NEXT EDGE</p>
                    <h2 id="blog-stories-title">{isFiltered ? "Explore stories" : "Latest stories"}<span>.</span></h2>
                  </div>
                  <p className={styles.resultCount} aria-live="polite" aria-atomic="true">
                    <strong>{String(count).padStart(2, "0")}</strong> {count === 1 ? "story" : "stories"}
                  </p>
                </div>

                <div className={styles.controls}>
                  <div className={styles.filters} role="group" aria-label="Filter articles by topic">
                    {categories.map((item) => (
                      <button key={item} type="button" className={styles.filter} aria-pressed={category === item} onClick={() => setCategory(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className={styles.search}>
                    <SearchIcon />
                    <label htmlFor="blog-search" className={styles.srOnly}>Search articles</label>
                    <input id="blog-search" type="search" placeholder="Search articles…" value={query} onChange={(event) => setQuery(event.target.value)} aria-controls="blog-results" />
                    {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button> : null}
                  </div>
                </div>

                <div id="blog-results">
                  {visible.length ? (
                    <div className={styles.grid}>
                      {visible.map((post, index) => (
                        <BlogCard key={post.id} post={post} wide={visible.length > 3 && visible.length % 3 === 1 && index === visible.length - 1} />
                      ))}
                    </div>
                  ) : (
                    <div className={styles.empty}>
                      <div className={styles.emptyIcon}><SearchIcon /></div>
                      <h3>No stories found</h3>
                      <p>Try a different search or topic to find what you’re looking for.</p>
                      <button type="button" className={styles.resetButton} onClick={clearFilters}>Clear filters <ArrowIcon /></button>
                    </div>
                  )}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
