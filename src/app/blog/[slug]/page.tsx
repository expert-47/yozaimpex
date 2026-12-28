import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/BlogArticle";
import { JsonLd } from "@/components/JsonLd";
import { relatedBlogPosts } from "@/lib/blog-utils";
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
  const posts = await fetchBlogsServer(true);

  return (
    <>
      <BlogArticle post={post} related={relatedBlogPosts(posts, post)} featured={posts[0]?.slug === post.slug} />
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
    </>
  );
}
