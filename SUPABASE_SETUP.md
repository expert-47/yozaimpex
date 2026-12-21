# Yozaimpex Supabase Setup Guide

## 1. Run the SQL Schema & Storage Setup (Required Once)
1. Open your Supabase project → **SQL Editor → New query**.
2. Copy the entire contents of `supabase/schema.sql` and click **Run**.
   This creates all tables (`profiles`, `categories`, `products`, `reviews`, `orders`, `blogs`, `site_content`), Row Level Security policies, automatic profile triggers, rating triggers, and the public `media` Storage bucket.

## 2. Configure Auth Redirect URLs
1. In Supabase, open **Authentication → URL Configuration**. Set **Site URL** to the canonical production storefront origin (use `http://localhost:3000` for a local-only project).
2. Add the exact `/auth/callback` URL for each origin where customers can sign in: production, the Vercel branch preview, and `http://localhost:3000/auth/callback` if needed. Use the same storefront origin to start and finish OAuth, because the session exchange uses a browser cookie.

## 3. Enable Google OAuth for customer accounts
- Create or configure a **Web application** OAuth client in Google Cloud. Its **Authorized redirect URI** must be the callback URL shown by the Supabase Google provider, usually `https://<project-ref>.supabase.co/auth/v1/callback` (not the Vercel URL).
- Enable **Google** under **Supabase → Authentication → Providers** and enter the Google client ID and secret there. Do not add the secret to frontend environment variables. If the Google consent screen is in testing mode, add the Google accounts that will test sign-in.
- Customer sign-in starts on `/login`. Google returns to Supabase, then Supabase returns to that storefront origin at `/auth/callback`. The callback exchanges the code for a session and redirects to `/profile` to show the customer account. The same button handles both first-time signup and returning customers. Verify both with a browser before enabling it for customers.
- Email/password registration and reset are not shown on the customer login page. The separate admin login is unchanged.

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

## 6. Customer Profile Photos (`/profile` avatars)
Signed-in customers manage their account at `/profile` (Google sign-in redirects there automatically). The **Account Information** tab lets them upload a face-cropped photo that is always re-encoded as a JPEG under **200 KB**.

Avatar uploads go to the `media` bucket under `avatars/<user-id>/`. If your project was set up before this feature, run the **section 9** policies from `supabase/schema.sql` once in the SQL Editor (they are `drop policy if exists` + `create policy`, so re-running the whole file is safe). Until then, uploads still work: the app falls back to storing the compressed photo directly on the `profiles.photo_url` row.
