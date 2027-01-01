-- ============================================================================
-- Yozaimpex UK subcategories migration
-- Run once in the Supabase SQL Editor (project yozaimpex) after deploying.
-- Safe to run in any order: the app tolerates both columns being missing
-- until this runs (saving a category/product retries without them).
--
-- What this does:
--  1. Adds categories.subcategories — the admin-managed list of subcategory
--     names shown under each main category (e.g. Jackets → Leather Jackets,
--     Denim Jackets, Bomber Jackets, Winter Jackets). Stored as a JSON array
--     of display names.
--  2. Adds products.subcategory — the optional subcategory a product belongs
--     to, so customers can browse and filter by it on the shop.
--  3. Backfills the example rows from the brief as a starting point for any
--     existing category named "Jackets"; every other category starts empty.
-- ============================================================================

-- 1) Subcategories on each main category -------------------------------------
alter table public.categories
  add column if not exists subcategories jsonb not null default '[]'::jsonb;

-- 2) Optional subcategory on each product ------------------------------------
alter table public.products
  add column if not exists subcategory text;

create index if not exists products_subcategory_idx
  on public.products (subcategory)
  where subcategory is not null;

-- 3) Example starting point (only when an empty "Jackets" category exists) ---
update public.categories
  set subcategories = '["Leather Jackets","Denim Jackets","Bomber Jackets","Winter Jackets"]'::jsonb
  where lower(name) = 'jackets'
    and (subcategories is null or subcategories = '[]'::jsonb);
