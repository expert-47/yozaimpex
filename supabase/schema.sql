-- Yozaimpex Supabase Database Schema, RLS Policies, Triggers & Storage
-- Paste and run this once in Supabase Dashboard -> SQL Editor -> Run.

create extension if not exists pgcrypto;

-- 1. Profiles (linked 1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null default 'Player',
  role text not null default 'user' check (role in ('user', 'admin')),
  auth_provider text not null default 'password',
  photo_url text,
  disabled boolean not null default false,
  saved_address jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin & active-user helper functions (security definer avoids recursive RLS lookups)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and disabled = false
  );
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and disabled = false
  );
$$;

-- Automatically create a profile row when a user signs up via Email or Google
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  provider_name text;
  fallback_name text;
begin
  provider_name := coalesce(new.raw_app_meta_data->>'provider', 'password');
  fallback_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(coalesce(new.email, 'player@yozaimpex.com'), '@', 1)
  );

  insert into public.profiles (id, email, display_name, role, auth_provider, photo_url)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    fallback_name,
    'user',
    case when provider_name = 'google' then 'google' else 'password' end,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    photo_url = coalesce(excluded.photo_url, public.profiles.photo_url),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own profile as user" on public.profiles;
create policy "Users insert own profile as user"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'user' and disabled = false);

drop policy if exists "Users update own profile safely or admin updates any" on public.profiles;
create policy "Users update own profile safely or admin updates any"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select role from public.profiles where id = auth.uid())
      and disabled = (select disabled from public.profiles where id = auth.uid())
    )
  );

-- 2. Categories
create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  image_index int not null default 0,
  gradient_index int not null default 0,
  sort_order int not null default 1,
  active boolean not null default true,
  subcategories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "Categories public read" on public.categories;
create policy "Categories public read"
  on public.categories for select using (true);

drop policy if exists "Categories admin write" on public.categories;
create policy "Categories admin write"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Products
create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text not null,
  category text not null,
  subcategory text,
  price numeric not null,
  old_price numeric,
  image_url text,
  hover_image_url text,
  gallery_urls jsonb not null default '[]'::jsonb,
  image_index int not null default 0,
  tag text,
  description text not null default '',
  rating numeric not null default 0,
  review_count int not null default 0,
  colors jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  stock int not null default 25,
  featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Products public read" on public.products;
create policy "Products public read"
  on public.products for select using (true);

drop policy if exists "Products admin write" on public.products;
create policy "Products admin write"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Reviews (enforces strictly 1 review per user per product)
create table if not exists public.reviews (
  id text primary key,
  product_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null,
  user_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_user_product unique (product_id, user_id)
);

-- These idempotent alterations also upgrade installations that already have
-- the original reviews table from the first storefront release. The comment
-- constraint is NOT VALID so legacy rows are not deleted or rewritten; it is
-- still enforced for every new insert and update.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.reviews'::regclass
      and conname = 'reviews_one_per_user_product'
  ) then
    alter table public.reviews
      add constraint reviews_one_per_user_product unique (product_id, user_id);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.reviews'::regclass
      and conname = 'reviews_comment_not_blank'
  ) then
    alter table public.reviews
      add constraint reviews_comment_not_blank
      check (char_length(btrim(comment)) > 0 and char_length(comment) <= 2000)
      not valid;
  end if;
end;
$$;

create index if not exists reviews_user_id_idx on public.reviews (user_id);
create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Reviews public read" on public.reviews;
create policy "Reviews public read"
  on public.reviews for select using (true);

drop policy if exists "Active user inserts one review per product" on public.reviews;
create policy "Active user inserts one review per product"
  on public.reviews for insert
  with check (
    auth.uid() = user_id
    and public.is_active_user()
    and rating between 1 and 5
    and char_length(btrim(comment)) > 0
  );

drop policy if exists "Admin deletes or updates reviews" on public.reviews;
drop policy if exists "Admin deletes reviews" on public.reviews;
create policy "Admin deletes reviews"
  on public.reviews for delete
  using (public.is_admin());

-- Recalculate one product after a review insert, update, or delete. Keeping
-- this in a helper also handles a review whose product_id was changed.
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

create or replace function public.sync_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_product_review_summary(old.product_id);
    return old;
  end if;

  if tg_op = 'UPDATE' and old.product_id is distinct from new.product_id then
    perform public.refresh_product_review_summary(old.product_id);
  end if;

  perform public.refresh_product_review_summary(new.product_id);
  return new;
end;
$$;

drop trigger if exists on_review_changed on public.reviews;
create trigger on_review_changed
  after insert or update or delete on public.reviews
  for each row execute procedure public.sync_product_rating();

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_email text not null,
  customer_name text not null,
  shipping_address jsonb not null,
  payment_method text not null check (payment_method in ('cod', 'card')),
  items jsonb not null,
  subtotal numeric not null,
  delivery_fee numeric not null,
  total numeric not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'in_progress', 'dispatched', 'delivered', 'completed', 'cancelled')),
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Orders read own or admin" on public.orders;
create policy "Orders read own or admin"
  on public.orders for select
  using (
    public.is_admin()
    or (
      auth.uid() is not null
      and (
        user_id = auth.uid()
        or lower(customer_email) = lower(coalesce(auth.jwt()->>'email', ''))
      )
    )
  );

drop policy if exists "Orders public insert pending" on public.orders;
create policy "Orders public insert pending"
  on public.orders for insert
  with check (status = 'pending');

drop policy if exists "Orders admin update delete" on public.orders;
create policy "Orders admin update delete"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Blogs
create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content_html text not null,
  cover_image_url text,
  author_name text not null default 'Yozaimpex Editorial',
  tags jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blogs enable row level security;

drop policy if exists "Blogs public published or admin" on public.blogs;
create policy "Blogs public published or admin"
  on public.blogs for select
  using (published = true or public.is_admin());

drop policy if exists "Blogs admin write" on public.blogs;
create policy "Blogs admin write"
  on public.blogs for all
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Site Content & SEO
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Site content public read" on public.site_content;
create policy "Site content public read"
  on public.site_content for select using (true);

drop policy if exists "Site content admin write" on public.site_content;
create policy "Site content admin write"
  on public.site_content for all
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Home promotions (sale carousel)
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  eyebrow text not null default 'LIMITED TIME',
  title text not null,
  cta_label text not null default 'Shop the sale',
  cta_href text not null default '/shop',
  ends_at timestamptz not null,
  is_active boolean not null default true,
  show_on_home boolean not null default true,
  sort_order int not null default 0,
  image_url text,
  discount_code text,
  is_newsletter_welcome boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.promotions add column if not exists discount_code text;
alter table public.promotions add column if not exists is_newsletter_welcome boolean not null default false;

alter table public.promotions enable row level security;

drop policy if exists "Promotions public home or admin" on public.promotions;
create policy "Promotions public home or admin"
  on public.promotions for select
  using (
    public.is_admin()
    or (
      is_active = true
      and show_on_home = true
      and ends_at > now()
    )
  );

drop policy if exists "Promotions admin write" on public.promotions;
create policy "Promotions admin write"
  on public.promotions for all
  using (public.is_admin())
  with check (public.is_admin());

-- 9. Storage bucket & policies for product, category, blog, and SEO media
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Admin upload media" on storage.objects;
create policy "Admin upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin update delete media" on storage.objects;
create policy "Admin update delete media"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

-- 9. Customer profile photos (avatars)
-- Any signed-in customer may manage files inside their own avatars/<uid>/ folder.
-- (Re-run this section if avatar uploads fail with a row-level security error.)
drop policy if exists "Customers manage own avatars" on storage.objects;
create policy "Customers manage own avatars"
  on storage.objects for insert
  with check (
    bucket_id = 'media'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = 'avatars'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "Customers update own avatars" on storage.objects;
create policy "Customers update own avatars"
  on storage.objects for update
  using (
    bucket_id = 'media'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = 'avatars'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "Customers delete own avatars" on storage.objects;
create policy "Customers delete own avatars"
  on storage.objects for delete
  using (
    bucket_id = 'media'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = 'avatars'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

-- 10. Contact inbox & newsletter (API uses service role; admins read via RLS)
create table if not exists public.contact_threads (
  id uuid primary key default gen_random_uuid(),
  visitor_name text not null default '',
  visitor_email text not null default '',
  subject text not null default 'Website message',
  status text not null default 'new' check (status in ('new', 'replied', 'archived')),
  source text not null default 'web_form' check (source in ('web_form', 'imap')),
  external_message_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.contact_threads(id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  from_email text not null default '',
  to_email text not null default '',
  subject text not null default '',
  body_text text not null default '',
  body_html text,
  message_id text unique,
  admin_email text,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_thread_id_idx on public.contact_messages(thread_id);
create index if not exists contact_threads_status_idx on public.contact_threads(status);
create index if not exists contact_threads_updated_idx on public.contact_threads(updated_at desc);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'footer',
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  welcome_sent_at timestamptz
);

create table if not exists public.mail_sync_state (
  id text primary key default 'default',
  last_uid bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.api_rate_limits (
  bucket_key text primary key,
  hits int not null default 0,
  expires_at timestamptz not null
);

alter table public.contact_threads enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.mail_sync_state enable row level security;
alter table public.api_rate_limits enable row level security;

drop policy if exists "Contact threads admin read" on public.contact_threads;
create policy "Contact threads admin read"
  on public.contact_threads for select using (public.is_admin());

drop policy if exists "Contact threads admin write" on public.contact_threads;
create policy "Contact threads admin write"
  on public.contact_threads for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Contact messages admin read" on public.contact_messages;
create policy "Contact messages admin read"
  on public.contact_messages for select using (public.is_admin());

drop policy if exists "Contact messages admin write" on public.contact_messages;
create policy "Contact messages admin write"
  on public.contact_messages for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Newsletter subscribers admin read" on public.newsletter_subscribers;
create policy "Newsletter subscribers admin read"
  on public.newsletter_subscribers for select using (public.is_admin());

drop policy if exists "Newsletter subscribers admin write" on public.newsletter_subscribers;
create policy "Newsletter subscribers admin write"
  on public.newsletter_subscribers for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Mail sync state admin" on public.mail_sync_state;
create policy "Mail sync state admin"
  on public.mail_sync_state for all
  using (public.is_admin())
  with check (public.is_admin());
