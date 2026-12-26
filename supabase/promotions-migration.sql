-- Run in Supabase SQL Editor if your project was created before home promotions existed.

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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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