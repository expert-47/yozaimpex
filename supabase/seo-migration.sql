-- ============================================================================
-- Yozaimpex UK SEO & review-trust migration
-- Run once in the Supabase SQL Editor (project yozaimpex) after deploying
-- the SEO branch. Safe to run after deploy in any order: the app tolerates
-- a missing `specs` column until this runs.
--
-- What this does:
--  1. Adds products.specs (specification table rows for product pages).
--  2. Removes every seeded/fake rating: product rating counters are
--     recomputed from the REAL reviews table only (0 when a product has
--     no reviews), and future defaults/triggers can no longer invent 4.9.
--  3. Fixes the seeded demo cricket bat row (clothing sizes/copy -> bat
--     sizes/specs). Only touches the demo row named "Pace Cricket Bat";
--     edit the values to match your real stock if you sell a different bat.
--  4. Converts stored site-content text from $ to £ and clears placeholder
--     phone/address so fake contact details are never published.
-- ============================================================================

-- 1) Specification column ------------------------------------------------------
alter table public.products
  add column if not exists specs jsonb not null default '[]'::jsonb;

-- 2) Real-ratings-only counters -------------------------------------------------
alter table public.products
  alter column rating set default 0;

create or replace function public.refresh_product_review_summary(target_product_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  avg_rating numeric;
  total_reviews int;
begin
  -- coalesce to 0 (NOT 4.9): a product with no reviews has no rating.
  select coalesce(round(avg(r.rating)::numeric, 1), 0), count(*)
  into avg_rating, total_reviews
  from public.reviews r
  where r.product_id = target_product_id;

  update public.products p
  set rating = avg_rating,
      review_count = total_reviews,
      updated_at = now()
  where p.id = target_product_id;
end;
$$;

-- Recompute every product from real reviews only.
update public.products p
set rating = coalesce(
      (select round(avg(r.rating)::numeric, 1) from public.reviews r where r.product_id = p.id),
      0
    ),
    review_count = (
      select count(*) from public.reviews r where r.product_id = p.id
    );

-- 3) Demo cricket bat row: bat sizes/copy instead of clothing ----------------
update public.products
set
  description = 'A balanced willow cricket bat for junior and club batters, with a forgiving sweet spot for developing technique. Choose the bat size by height — Size 3 to Harrow for juniors, SH for adult short handle — and knock the bat in with an old ball before match use.',
  sizes = '["Size 3", "Size 4", "Size 5", "Size 6", "Harrow", "SH"]'::jsonb,
  colors = '[{"name": "Natural willow", "hex": "#C8A165"}]'::jsonb,
  specs = '[
    {"label": "Material", "value": "Willow"},
    {"label": "Handle", "value": "Rubber grip"},
    {"label": "Sizes", "value": "Junior Size 3–6, Harrow and SH"},
    {"label": "Player level", "value": "Junior and club cricket"},
    {"label": "Preparation", "value": "Knock in with an old ball before match use"}
  ]'::jsonb
where slug = 'pace-cricket-bat'
  and name = 'Pace Cricket Bat';

-- 4) GBP in stored content + clear placeholder contact details ----------------
update public.site_content
set data = replace(data::text, '$', '£')::jsonb,
    updated_at = now()
where id = 'global';

update public.site_content
set data = jsonb_set(
             jsonb_set(data, '{contactPhone}', '""'::jsonb),
             '{contactAddress}', '""'::jsonb
           ),
    updated_at = now()
where id = 'global'
  and (
    data->>'contactPhone' like '+00%'
    or data->>'contactPhone' like '%000 000%'
    or data->>'contactAddress' ilike '%sample street%'
    or data->>'contactPhone' = '+00 000 000 0000'
  );

-- Done. Afterwards:
--  * Enter your real phone/address in Admin > SEO & content (Site Content).
--  * Set NEXT_PUBLIC_WHATSAPP_NUMBER in Vercel if you use WhatsApp.
--  * Replace any stock/Unsplash product photos with photos of the real items.
