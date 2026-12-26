import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { Reveal, SmartImage } from "@/components/MotionPrimitives";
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
    <main>
      <PageHeader
        kicker="JOURNAL & TRAINING"
        title="Blog"
        description="Gear breakdowns, match prep, and stories from the Yozaimpex squad."
      />

      <div className="wrap">
        {posts.length === 0 ? (
          <div className="box">
            <h2 className="type-card-title">No stories published yet</h2>
            <p className="mut">
              Check back for gear guides, training tips, and stories from Yozaimpex.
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
                    {post.createdAt
                      ? new Date(post.createdAt).toLocaleDateString("en-GB")
                      : ""}{" "}
                    · {post.authorName || "Yozaimpex"}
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

      <JsonLd
        data={buildGraph([
          buildBreadcrumb([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/blog" },
          ]),
        ])}
      />
    </main>
  );
}
