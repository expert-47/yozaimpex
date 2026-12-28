import { BlogIndex } from "@/components/BlogIndex";
import { JsonLd } from "@/components/JsonLd";
import { generateSeoMetadata } from "@/lib/page-metadata";
import { fetchBlogsServer } from "@/lib/server-store";
import { buildBreadcrumb, buildGraph } from "@/lib/structured-data";

export async function generateMetadata() {
  return generateSeoMetadata("blog", "/blog", {
    title: "Journal: Cricket & Training Guides",
    description:
      "Cricket bat size guides, willow comparisons, knocking-in steps, gym glove advice and running layers — practical UK guides from Yozaimpex.",
  });
}

export default async function BlogIndexPage() {
  const posts = await fetchBlogsServer(true);

  return (
    <>
      <BlogIndex posts={posts} />
      <JsonLd
        data={buildGraph([
          buildBreadcrumb([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/blog" },
          ]),
        ])}
      />
    </>
  );
}
