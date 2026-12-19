import { Suspense } from "react";
import { BlogPostClient } from "@/components/BlogPostClient";

async function BlogPostLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BlogPostClient slug={decodeURIComponent(slug || "")} />;
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<main className="ph">Loading article...</main>}>
      <BlogPostLoader params={params} />
    </Suspense>
  );
}
