# Yozaimpex Supabase Setup Guide

## 1. Run the SQL Schema & Storage Setup (Required Once)
1. Open your Supabase project → **SQL Editor → New query**.
2. Copy the entire contents of `supabase/schema.sql` and click **Run**.
   This creates all tables (`profiles`, `categories`, `products`, `reviews`, `orders`, `blogs`, `site_content`), Row Level Security policies, automatic profile triggers, rating triggers, and the public `media` Storage bucket.

## 2. Configure Auth Redirect URLs
1. Go to **Authentication → URL Configuration**.
2. Set **Site URL** to `http://localhost:3000`.
3. Add `http://localhost:3000/auth/callback` and `http://localhost:3000/**` to **Redirect URLs**.

## 3. Enable Email & Google Providers (Customer Sign In)
- **Email:** Enabled by default under **Authentication → Providers → Email**.
  - Turn **Confirm email** OFF if you want instant sign-in during local testing, or keep it ON for email verification links.
- **Google OAuth:** Under **Authentication → Providers → Google**, toggle ON and paste your Google OAuth **Client ID** and **Client Secret** (with Authorized redirect URI `https://cqaokgjztgwqqyncdusx.supabase.co/auth/v1/callback`).

## 4. Hardcoded Admin Login (`/adminlogin`)
Admin credentials are configured server-side in `.env.local` (`ADMIN_EMAIL` and `ADMIN_PASSWORD`).
When you sign in at `/adminlogin`, `POST /api/admin/login` validates those credentials, automatically creates/syncs the Supabase Auth user, and upserts `public.profiles` with `role = 'admin'`.

If you ever want to verify or force-promote the admin row directly in **Supabase Dashboard → SQL Editor**, run:
```sql
update public.profiles
set role = 'admin', disabled = false
where lower(email) = lower('admin@manazer.com');
```
*(Or if creating directly in SQL before first login, signing in once at `/adminlogin` automatically creates both the `auth.users` record and `public.profiles` row for `admin@manazer.com`.)*

## 5. Seed Starter Catalog
1. Restart `yarn dev` if it was already running before `.env.local` was updated.
2. Sign in at `/adminlogin` → `/admin`.
3. Click **Seed starter catalog** in the top bar to populate the initial 12 products, 5 categories, and default Site & SEO settings.
