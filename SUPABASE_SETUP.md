# Yozaimpex Supabase Setup Guide

## 1. Run the SQL Schema & Storage Setup (Required Once)
1. Open your Supabase project → **SQL Editor → New query**.
2. Copy the entire contents of `supabase/schema.sql` and click **Run**.
   This creates all tables (`profiles`, `categories`, `products`, `reviews`, `orders`, `blogs`, `promotions`, `site_content`), Row Level Security policies, automatic profile triggers, rating triggers, and the public `media` Storage bucket.

## 2. Configure Auth Redirect URLs
1. In Supabase, open **Authentication → URL Configuration**. Set **Site URL** to the canonical production storefront origin (use `http://localhost:3000` for local dev).
2. Add these **Redirect URLs** (exact origins you use):
   - `http://localhost:3000/auth/callback`
   - `https://<your-production-domain>/auth/callback`
   - Any Vercel preview origin you test OAuth/email links on, e.g. `https://<branch>.vercel.app/auth/callback`

Session cookies are set on your storefront domain when `/auth/callback` exchanges the Supabase `code` for a session.

## 3. Customer email & password (`/login`)

Uses **Supabase built-in email** by default (no custom SMTP required). Optional later: **Authentication → Emails → SMTP** with Namecheap Private Email.

### Enable email auth
1. **Authentication → Providers → Email** — enable **Email**.
2. Turn **Confirm email** **ON** for production (recommended). Users must click the link in their inbox before `signInWithPassword` succeeds.
3. Ensure **sign ups** are enabled (not disabled).

### Flow (implemented in the app)
| Action | What happens |
|--------|----------------|
| **Sign up** (name, email, password) | `signUp` → Supabase sends confirmation email → user sees “check your inbox” on `/login`. |
| **Confirm email** | Link → `/auth/callback?code=…&next=/login?verified=1` → session created → `profiles` row (trigger + callback) → “Email verified” toast → redirected to `/profile`. |
| **Sign in** (email, password) | `signInWithPassword` → load `profiles` → redirected to `/profile` (My Orders / Account Information). |
| **Forgot password** | Reset email → link → `/auth/callback` → `/login?recovery=1` → user sets new password → redirected to `/profile`. |
| **Google** | Same as before: `/login` → Google → `/auth/callback` → `/profile`. |

### Test checklist
1. Sign up with a real inbox → receive Supabase email (check spam).
2. Click confirm link → “Email verified” toast → land signed in on `/profile`.
3. Sign out → sign in with email/password → land on `/profile`.
4. Forgot password → new password → land on `/profile`.
5. Google still works from `/login` and lands on `/profile`.

### If a confirmation link shows “invalid or has expired”
Email links carry a **single-use token** that expires quickly. When the verify step fails, Supabase redirects back with `error=access_denied` (its OAuth mapping of HTTP 403) plus `error_code=otp_expired` and `error_description=Email link is invalid or has expired` — the app forwards and translates all three, so the user sees an email-specific message (never the Google one).

Common reasons the token is already spent before the user clicks:
- An **email/security scanner prefetched the link** (Safe Links, corporate gateways — Supabase names this the most common cause). The scan confirms the account; the human click then fails, but **signing in with email + password still works**.
- The user opened an **older email** after a newer sign-up or “Resend email” (newer tokens invalidate older ones).
- The link was clicked twice.

The message tells the user to just sign in if the account is already confirmed. To harden against scanners, edit **Authentication → Email Templates → Confirm signup** to link to your own page with `{{ .TokenHash }}` (verify only when the user presses a button) or show the 6-digit `{{ .Token }}` code instead — see Supabase’s “Email templates” docs.

If emails do not arrive, check Supabase **Authentication → Logs** and rate limits. Custom SMTP is only needed for `@yourdomain` sender branding.

## 4. Enable Google OAuth for customer accounts
- Create or configure a **Web application** OAuth client in Google Cloud. Its **Authorized redirect URI** must be the callback URL shown by the Supabase Google provider, usually `https://<project-ref>.supabase.co/auth/v1/callback` (not your Vercel URL).
- Enable **Google** under **Supabase → Authentication → Providers** and enter the Google client ID and secret there. Do not add the secret to frontend environment variables. If the Google consent screen is in testing mode, add the Google accounts that will test sign-in.
- Customer sign-in starts on `/login`. Google returns to Supabase, then Supabase returns to that storefront origin at `/auth/callback`. The callback exchanges the code for a session and redirects to `/profile` to show the customer account (unless the link carries an explicit `next=`, which the callback honors). The same button handles both first-time signup and returning customers. Verify both with a browser before enabling it for customers.

## 5. Hardcoded Admin Login (`/adminlogin`)
Admin credentials are configured server-side in `.env.local` (`ADMIN_EMAIL` and `ADMIN_PASSWORD`).
When you sign in at `/adminlogin`, `POST /api/admin/login` validates those credentials, automatically creates/syncs the Supabase Auth user, and upserts `public.profiles` with `role = 'admin'`.

If you ever want to verify or force-promote the admin row directly in **Supabase Dashboard → SQL Editor**, run:
```sql
update public.profiles
set role = 'admin', disabled = false
where lower(email) = lower('admin@manazer.com');
```
*(Or if creating directly in SQL before first login, signing in once at `/adminlogin` automatically creates both the `auth.users` record and `public.profiles` row for `admin@manazer.com`.)*

## 6. Seed Starter Catalog
1. Restart `yarn dev` if it was already running before `.env.local` was updated.
2. Sign in at `/adminlogin` → `/admin`.
3. Click **Seed starter catalog** in the top bar to populate the initial 12 products, 5 categories, one default home promotion, and default Site & SEO settings.

### Existing databases (promotions table only)
If your Supabase project predates home sale promotions, run the contents of [`supabase/promotions-migration.sql`](supabase/promotions-migration.sql) once in the SQL Editor, then use **Admin → Promotions** or seed again to insert the starter campaign when the table is empty.

### Existing databases (subcategories)
If your Supabase project predates admin subcategories, run the contents of [`supabase/subcategories-migration.sql`](supabase/subcategories-migration.sql) once in the SQL Editor. It adds `categories.subcategories` and `products.subcategory`. Until then the app keeps working: saving a category or product retries without the new columns, so nothing breaks — the subcategory fields simply are not stored yet.

## 7. Home sale carousel (Admin → Promotions)
The orange **Season sale** strip on the home page is driven by the `promotions` table—not Site & SEO.

1. Sign in at `/adminlogin` → **Promotions** in the sidebar (`/admin/promotions`).
2. **Add promotion** with eyebrow, headline (use a line break in the textarea for two lines), CTA, end date/time (live countdown), carousel order, and optional background image.
3. Enable **Show on home carousel** and **Active**. Multiple rows appear as a manual carousel on `/`.
4. When no eligible promotions exist (inactive, expired, or not marked for home), the block is hidden on the storefront.

## 8. Customer Profile Photos (`/profile` avatars)
Signed-in customers manage their account at `/profile` (Google sign-in and email sign-in redirect there automatically). The **Account Information** tab lets them upload a face-cropped photo that is always re-encoded as a JPEG under **200 KB**.

Avatar uploads go to the `media` bucket under `avatars/<user-id>/`. If your project was set up before this feature, run the **section 9** policies from `supabase/schema.sql` once in the SQL Editor (they are `drop policy if exists` + `create policy`, so re-running the whole file is safe). Until then, uploads still work: the app falls back to storing the compressed photo directly on the `profiles.photo_url` row.

## 9. Product Reviews & Admin Moderation
- Every product page (`/product/<id>`) shows its customer reviews. A signed-in, active user can submit **one review per product**.
- Both fields are required: an explicit **1–5 star rating** and a non-empty comment (maximum 2,000 characters). The database also checks these rules and enforces `unique (product_id, user_id)`, so duplicate submissions are rejected even if two requests race.
- Reviews are public read-only content. Only the signed-in user can insert their own review, and only an admin can delete a review. Product average rating and review count are maintained by the database trigger.
- Administrators can open **Reviews** in the admin sidebar (`/admin/reviews`) to see all reviews, search by customer/email/product/comment, sort by customer/date/rating, and delete reviews after confirmation.
- If this project already has the original `reviews` table, run **section 4** of `supabase/schema.sql` in the SQL Editor to add the idempotent constraints, indexes, policies, and rating-trigger upgrade. Re-running the complete schema file is also supported. The new comment check is non-destructive for legacy rows; any old blank/overlong reviews can be removed from `/admin/reviews`.

## 10. Contact form, newsletter & mail (Vercel env)
Storefront **Contact** and footer **Subscribe** call `/api/contact` and `/api/subscribe`. They need Namecheap SMTP/IMAP variables (see `.env.example`) on Vercel and in local `.env.local`.

1. Run **section 10** at the end of `supabase/schema.sql` in the SQL Editor (contact threads/messages, newsletter subscribers, rate limits, promotion `discount_code` / `is_newsletter_welcome` columns).
2. Set `SMTP_*`, `MAIL_FROM`, `CONTACT_TO_EMAIL`, `IMAP_*`, and rate-limit env vars on Vercel (never commit passwords).
3. In **Admin → Promotions**, set a **Discount code** and tick **Use this promotion for new newsletter subscribers** on one active campaign.
4. **Admin → Contact inbox** (`/admin/inbox`): view threads, **Sync IMAP inbox**, reply, compose, archive.
5. **Admin → Subscribers** (`/admin/subscribers`): list signups, broadcast (up to 200 active), or email one person.
