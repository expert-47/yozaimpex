# Yozaimpex SEO — owner setup checklist

The code-side SEO overhaul (unique metadata per page, server-rendered shop/blog,
keyword URLs, GBP currency, real-review ratings, structured data, sitemap,
robots.txt, Merchant Center feed) is implemented. The items below need your
real business details and accounts before they can take effect — the codebase
deliberately never publishes invented phone numbers, addresses or ratings.

## 1. Database migration (one-time)

In the Supabase SQL Editor, run **`supabase/seo-migration.sql`**. It:

- recomputes every product's `rating` / `review_count` from real reviews only
  (products with no reviews become 0 instead of the fake 4.9),
- adds the `specs` column, fixes the demo cricket-bat sizes/copy,
- converts stored site-content prices to £ and clears placeholder phone/address.

## 2. Environment variables (Vercel → Settings → Environment Variables)

| Variable | Value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://yozaimpex.com` | Canonical domain used in sitemap, feeds, schema. Add it in Production. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | e.g. `447123456789` | Optional. The WhatsApp button only appears once a real number is set. |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | verification token | Optional alternative to Search Console DNS verification. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | existing | Already configured. |

## 3. Real business details (Admin → Site Content)

Fill in and save — these feed the footer, contact page and Organisation schema:

- real phone number (placeholder numbers are hidden automatically),
- legal business name and full UK postal address,
- VAT position sentence (e.g. “Prices include VAT at 20%” — the site currently
  says “including VAT where applicable”, which is safe either way),
- confirm delivery economics: **free UK delivery over £75, flat £6 below that**
  (these are the current defaults in GBP; change them here if different).

## 4. Product photos and specs (Admin → Products)

- Replace the temporary Unsplash stock photos with **original photos of your
  own products** (same products, real angles — Google and buyers both prefer it).
- Add real specs for cricket bats (willow, grade, weight, size, handle) using
  the “Specification” field — one `Label: Value` per line; they appear in a
  spec table on the product page and in the feed.
- Keep stock levels accurate: out-of-stock products stop appearing in the
  Merchant feed automatically.

## 5. Google Search Console

1. Add the `yozaimpex.com` domain property and verify (DNS TXT is quickest).
2. Submit the sitemap: **Sitemaps → `https://yozaimpex.com/sitemap.xml`**.
3. URL Inspection on `/`, `/cricket`, `/cricket/pace-cricket-bat` and a blog post
   — confirm “URL is on Google” and request indexing.
4. Check the **Pages** report weekly for the first month: branded searches
   (“yozaimpex”) should start returning site pages; the old `/product/{id}`
   and `/shop?cat=…` URLs will show as redirected (308 is Google's permanent
   equivalent of a 301 — link equity passes the same way).

## 6. Google Merchant Center (free listings)

1. Create the merchant account for `yozaimpex.com` (UK, GBP).
2. **Scheduled fetch**: point it at `https://yozaimpex.com/feed/products.xml`,
   refresh daily. The feed includes GBP price, availability, images and
   canonical keyword URLs.
3. Add shipping settings (UK, £6 flat, free over £75) and returns policy
   (the site copy states 14-day statutory cancellation — mirror that).
4. Enrol in **Free product listings**; ads are optional later.

## 7. Reviews — collect real ones, never seed them

Ratings now appear **only** when real customer reviews exist (the fake
“4.9 (94 reviews)” seeding has been removed — under the DMCC Act 2024 fake
reviews are an offence). Ask buyers by email after delivery; each genuine
review automatically updates the product rating, stars and Product schema.
Disclose any free/sponsored product in the review request flow.

## 8. Content roadmap (only publish pages for stock you actually hold)

Keyword map from the audit (check volumes in Google Keyword Planner first):

- **P1 (months 1–3):** junior cricket bats, Kashmir willow, softball/tape-ball,
  junior sets, gym gloves, women's gym gloves. Bat pages must be indexed by
  March for the April–September season.
- **P2 (months 4–6):** English willow, batting gloves, kit bags, custom team
  kits, training equipment, men's running shorts.
- **P3 (later):** men's tees, wide-fit football boots, running accessories,
  basketball shorts.

Guides already drafted in `src/data/guides.ts` (bat size chart, Kashmir vs
English willow, knocking-in, beginner kit, tape-ball, gym-gloves-worth-it,
gym glove sizes, cold-weather running). Suggested cadence: Jan gym/running
guides + fix list; Feb P1 categories + bat guides + contact 20 junior clubs;
Mar product pages + Merchant Center; Apr review collection + tape-ball guide;
May P2 cricket/team-kit pages; Jun football P2 + pre-season drills.

## 9. Measurements

- **Month 1:** all key pages indexed, no critical Search Console errors.
- **Month 3:** long-tail impressions rising, first non-brand clicks.
- **Month 6:** several long-tails on page 1, organic sales visible in GA4.
  A new domain typically needs 6–12 months to steady organic sales — judge
  the trend, not the week.

## Notes on URLs

Canonical product URLs are `/{category}/{product-slug}` (e.g.
`/cricket/pace-cricket-bat`). Legacy `/product/{id}`, `/product?id=…` and
`/shop?cat=…` links 308-redirect to the canonical pages. Filtered shop URLs
(`?q=`, `?size=`…) canonicalise to `/shop` with `noindex, follow` so Google
indexes one clean shop page.
