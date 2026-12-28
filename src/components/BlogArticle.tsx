import Link from "next/link";
import { blogCategory, blogReadingTime, formatBlogDate, prepareBlogArticle } from "@/lib/blog-utils";
import type { BlogPostDoc } from "@/types/store";
import { BlogArticleMedia } from "./BlogArticleMedia";
import { ArticleContents, ShareArticle } from "./BlogArticleTools";
import styles from "./BlogArticle.module.css";

function ArrowIcon({ direction = "right" }: { direction?: "right" | "left" | "up" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={direction === "left" ? styles.arrowLeft : direction === "up" ? styles.arrowUp : undefined}>
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 1v46M1 24h46M8 8l32 32M40 8 8 40" /><circle cx="24" cy="24" r="9" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

function RelatedCard({ post }: { post: BlogPostDoc }) {
  const minutes = blogReadingTime(post.contentHtml);
  const date = formatBlogDate(post.createdAt);
  return (
    <article className={styles.relatedCard}>
      <Link href={`/blog/${encodeURIComponent(post.slug)}`} className={styles.relatedLink} aria-label={post.title}>
        <div className={styles.relatedMedia}>
          <BlogArticleMedia post={post} />
          <span className={styles.cardCategory}>{blogCategory(post)}</span>
        </div>
        <div className={styles.relatedBody}>
          <h3>{post.title}</h3>
          {post.excerpt ? <p>{post.excerpt}</p> : null}
          <div className={styles.cardMeta}>
            {date ? <time dateTime={post.createdAt}>{date}</time> : null}
            {date && minutes ? <span aria-hidden="true">·</span> : null}
            {minutes ? <span>{minutes} min read</span> : null}
          </div>
          <span className={styles.cardCta}>Read article <ArrowIcon /></span>
        </div>
      </Link>
    </article>
  );
}

export function BlogArticle({ post, related, featured }: { post: BlogPostDoc; related: BlogPostDoc[]; featured: boolean }) {
  const category = blogCategory(post);
  const date = formatBlogDate(post.createdAt);
  const minutes = blogReadingTime(post.contentHtml);
  const { html, headings } = prepareBlogArticle(post.contentHtml);
  const endsWithPunctuation = /[.!?…]$/.test(post.title.trim());

  return (
    <main className={styles.page}>
      <header className={styles.masthead}>
        <div className={styles.shell}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Blog</Link><span aria-hidden="true">/</span><span aria-current="page" title={post.title}>{post.title}</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <div className={styles.heroEyebrow}>
                <p className={styles.kicker}><span /> THE YOZAIMPEX JOURNAL</p>
                <span className={styles.category}>{category}</span>
              </div>
              <h1>{post.title}{endsWithPunctuation ? null : <span aria-hidden="true">.</span>}</h1>
              {post.excerpt ? <p className={styles.lead}>{post.excerpt}</p> : null}
            </div>
            <div className={styles.heroAside} aria-hidden="true"><StarIcon /><p>Better gear.<br /><strong>Better game.</strong></p></div>
          </div>
          <div className={styles.heroBottom}>
            <div className={styles.author}>
              <span className={styles.avatar} aria-hidden="true">Y<span>.</span></span>
              <div>
                <strong>{post.authorName || "Yozaimpex"}</strong>
                {date || minutes ? (
                  <div className={styles.meta}>
                    {date ? <time dateTime={post.createdAt}>{date}</time> : null}
                    {date && minutes ? <span aria-hidden="true">·</span> : null}
                    {minutes ? <span className={styles.readTime}><ClockIcon />{minutes} min read</span> : null}
                  </div>
                ) : null}
              </div>
            </div>
            <ShareArticle />
          </div>
        </div>
      </header>

      <div className={styles.shell}>
        <div className={styles.cover}>
          <BlogArticleMedia post={post} hero featured={featured} />
          <div className={styles.coverShade} />
          <span className={styles.coverLabel}><span /> {category} / The journal</span>
          <span className={styles.coverMark} aria-hidden="true"><StarIcon /></span>
        </div>

        <div className={`${styles.reading}${headings.length ? "" : ` ${styles.readingSingle}`}`}>
          {headings.length ? <aside className={styles.sidebar}><ArticleContents headings={headings} /></aside> : null}
          <article className={styles.article} aria-label="Article">
            <div className={styles.articleHeader}><span /> <p>THE FULL STORY</p></div>
            <div className={styles.articleBody} dangerouslySetInnerHTML={{ __html: html }} />
            <div className={styles.articleEnd}>
              <Link href="/blog" className={styles.backLink}><ArrowIcon direction="left" /> All stories</Link>
              <a href="#top" className={styles.topLink}>Back to top <ArrowIcon direction="up" /></a>
            </div>
          </article>
        </div>

        {related.length ? (
          <section className={styles.related} aria-labelledby="article-related-title">
            <div className={styles.sectionHead}>
              <div><p className={styles.sectionKicker}>KEEP THE MOMENTUM</p><h2 id="article-related-title">More from the journal<span>.</span></h2></div>
              <Link href="/blog" className={styles.viewAll}>View all stories <ArrowIcon /></Link>
            </div>
            <div className={styles.relatedGrid}>{related.map((item) => <RelatedCard key={item.id} post={item} />)}</div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
