import { gbpAmount } from "@/lib/money";
import { fetchProductsServer } from "@/lib/server-store";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import { productImages } from "@/lib/structured-data";
import { absoluteProductUrl } from "@/lib/site-config";

/**
 * Google Merchant Center product feed (RSS 2.0 with the g: namespace).
 * Submit https://yozaimpex.com/feed/products.xml as a scheduled fetch in
 * Merchant Center to enable free product listings. See docs/SEO.md.
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const products = await fetchProductsServer();
  const now = new Date().toUTCString();

  const items = products
    .map((product) => {
      const link = absoluteProductUrl(product);
      const image = productImages(product)[0] ?? "";
      const availability = (product.stock ?? 0) > 0 ? "in_stock" : "out_of_stock";
      return [
        "    <item>",
        `      <title>${escapeXml(product.name)}</title>`,
        `      <description>${escapeXml(product.description)}</description>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <g:id>${escapeXml(product.slug || String(product.id))}</g:id>`,
        `      <g:image_link>${escapeXml(image)}</g:image_link>`,
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${gbpAmount(product.price)} GBP</g:price>`,
        "      <g:condition>new</g:condition>",
        `      <g:brand>${escapeXml(SITE_NAME)}</g:brand>`,
        "      <g:identifier_exists>no</g:identifier_exists>",
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(SITE_NAME)} Products</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_NAME)} product feed for Google Merchant Center (GBP, UK).</description>
    <lastBuildDate>${now}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
