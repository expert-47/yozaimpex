import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SmartImage } from "@/components/MotionPrimitives";
import { buildMetadata } from "@/lib/page-metadata";
import { fetchBlogBySlugServer, fetchBlogsServer } from "@/lib/server-store";
import { absoluteUrl } from "@/lib/site-config";
import {
  buildBlogPosting,
  buildBreadcrumb,
  buildGraph,
} from "@/lib/structured-data";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await fetchBlogsServer(true);
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await fetchBlogBySlugServer(decodeURIComponent(slug || ""));
  if (!post || !post.published) {
    return {
      title: "Article not found",
      robots: { index: false, follow: false },
    };
  }
  return buildMetadata({
    title: post.seoTitle || post.title,
    description:
      post.seoDescription ||
      post.excerpt ||
      `${post.title} — a practical Yozaimpex guide.`,
    path: `/blog/${post.slug}`,
    type: "article",
    images: post.coverImageUrl ? [absoluteUrl(post.coverImageUrl)] : undefined,
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await fetchBlogBySlugServer(decodeURIComponent(slug || ""));
  if (!post || !post.published) notFound();

  return (
    <main>
      <header className="ph">
        <span className="page-kicker mut">
          {post.createdAt
            ? new Date(post.createdAt).toLocaleDateString("en-GB")
            : ""}{" "}
          · {post.authorName || "Yozaimpex"}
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

      <JsonLd
        data={buildGraph([
          buildBlogPosting(post),
          buildBreadcrumb([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ])}
      />
    </main>
  );
}
