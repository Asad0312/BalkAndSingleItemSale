# Bulkly — Single bhi. Bulk bhi.

A complete retail + wholesale storefront built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma 6** and **SQLite** (swap to Postgres in minutes).

Customers can buy **one piece** at retail price or cross the quantity trigger and pay the **wholesale rate automatically** — in the same cart. Verified wholesale accounts get the wholesale rate on everything, even a single piece. Checkout supports home delivery and pickup branches, with pay-at-pickup / mobile wallet payment options.

---

## Quick start

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000

> On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd` instead:
> `npm.cmd install`, `npm.cmd run dev`.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Prisma setup + production build (auto-detects Vercel) |
| `npm start` | Start the production server |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:seed` | Load catalogue, branches and reviews; creates the admin only from `ADMIN_*` env vars |
| `npm run db:reset` | Force-reset the database and reseed |
| `npm run admin:create` | Create or promote an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` |

---

## Deploying to Vercel

SQLite files cannot be **persisted** on Vercel because serverless functions have a read-only filesystem that resets between requests. The repo therefore does **not** include `prisma/dev.db` or `.env`.

### Recommended production setup

For persistent production data, connect PostgreSQL and set a strong session secret:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | your Postgres connection string (prefer the **direct/non-pooled** one) |
| `AUTH_SECRET` | a long random string (at least 32 characters) |

`POSTGRES_PRISMA_URL` and `POSTGRES_URL` are accepted as fallbacks for the database URL.

For the first admin account, also add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters with a letter and a number) — or set them temporarily and run `npm run admin:create`. No demo or default accounts ship with the app, and the seed script removes legacy demo accounts from older databases.

If PostgreSQL is not configured on Vercel, the build falls back to a **bundled SQLite catalogue in non-persistent demo mode** (no demo users or orders). Orders, accounts and rate-limit counters in that mode reset per server instance, so use it only for demos/previews — not real order taking.

1. Add a hosted Postgres database (Neon, Supabase, or Vercel Postgres) and add the two variables above under **Vercel → Project → Settings → Environment Variables**.
2. On the next Vercel build, `npm run build` automatically:
   - rewrites the Prisma datasource to `postgresql`,
   - runs `prisma db push` to create the tables,
   - seeds the catalogue **only if the database is empty** (no demo users or orders),
   - creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if provided.

When `AUTH_SECRET` is not set, the build generates a random per-deployment session secret bundled with the server functions, so no hardcoded fallback key is ever used in production. Set `AUTH_SECRET` explicitly to keep sessions valid across redeployments.

After deploying, visit `/api/health` — it returns `{"ok":true,"database":"connected"}` when the database is reachable, without exposing counts or error details.

### Admin account

There are no seeded demo logins. Create the admin securely with environment variables:

```bash
ADMIN_EMAIL="owner@yourstore.pk" ADMIN_PASSWORD="your-strong-password" ADMIN_NAME="Store Owner" npm run admin:create
```

This hashes the password with bcrypt and creates (or promotes/updates) the admin account. Logins are rate-limited per email and per IP, and passwords are never stored or displayed in plain text.

### Homepage video ads

Admins manage video ads at **`/admin/ads`**. Active videos appear at the top of the homepage as a muted, autoplaying showcase (with tap-to-play/pause, sound toggle, arrows/dots for multiple videos and an optional CTA button).

- **Upload files on Vercel:** connect a Vercel Blob store to the project. Vercel sets `BLOB_READ_WRITE_TOKEN` automatically; videos up to 100 MB upload directly from the browser to Blob storage. Without it, the admin can still paste a direct HTTPS video URL (MP4/WebM). **If file upload is disabled or fails on Vercel:** open **Vercel → Project → Settings → Environment Variables**, confirm `BLOB_READ_WRITE_TOKEN` exists for Production (and Preview if needed), then redeploy — environment variables added after a deployment are not available to the old deployment.
- **Local development:** without a Blob token, uploaded videos are saved in `.local-uploads/ads/` (gitignored) and served locally for testing only. Production never writes videos to the serverless filesystem.
- **Deleting** an ad removes its database row and best-effort cleans up its Vercel Blob/local file.
- **Formats:** MP4 (H.264 recommended), WebM, MOV or OGV; max 100 MB per video. Videos keep their aspect ratio inside a 16:9 stage (portrait and landscape both work).
- **Expiry date:** Each ad can have an optional expiry date (end of day, Pakistan time). Once that date passes the video automatically stops showing on the homepage; edit the ad and extend or clear the date to make it live again. Leave it empty for no expiry.

---

## How pricing works

The single source of truth lives in [`src/lib/pricing.ts`](src/lib/pricing.ts):

```ts
isWholesale = hasWholesaleAccount || qty >= variant.wholesaleMinQty;
unitPrice   = isWholesale ? variant.wholesalePrice : variant.retailPrice;
```

* **Retail buyer** — retail price below the trigger, wholesale price at/above it.
* **Verified wholesale account** — wholesale price on every line, even a single piece.
* **Mixed carts** — every line is priced on its own quantity, so retail and bulk can share one order.

Prices are stored as integer PKR and **re-validated on the server** inside the order action — the browser cart is only for convenience. Stock is decremented inside a transaction with a guard against overselling.

---

## Features

**Storefront**
- Home page with a single-vs-bulk hero, category tiles, featured/new products, reviews, trust strip.
- Shop listing with search, category filter, sorting, pagination and mobile category chips.
- Product page with size selector, live quantity-based price switch, bulk pricing table, reviews and related products.
- Cart (localStorage) with per-line wholesale hints, savings and quantity controls.
- Pickup-only checkout with branch selection, server-side validation and atomic stock updates.
- Order receipt with status timeline, print view, WhatsApp contact and tracking.
- Homepage video ads: active admin-uploaded videos play at the top of the front page in a muted, autoplay, swipeable showcase.
- Track order by order number + phone.
- Wholesale landing page with application form and status-aware states.
- Customer account: profile, stats, order history, wholesale status.
- Wishlist (localStorage) hydrated through `/api/products`.
- Wishlist, About, Contact, FAQs, login and register pages.
- **Bilingual English + Urdu** with a header toggle, RTL layout and Nastaliq/Naskh fonts.

**Admin panel (`/admin`, admin only)**
- Dashboard: revenue, orders, products, customers, low stock, pending wholesale.
- Orders: filter by status, search, detail view, status updates and quick actions.
- Products: list, search, create/edit with unlimited size variants, feature/hide, delete.
- Categories: inline edit, create, delete (blocked when products exist).
- Wholesale: approve, reject or re-review applications.
- Video ads: upload MP4/WebM ads or add a direct HTTPS link, set button/link/order, show/hide and delete homepage ads.
- Branches: create/edit, activate/hide, pickup hours and phone.

---

## Project structure

```
prisma/
  schema.prisma        # User, Category, Product, Variant, Order, OrderItem, Branch, Review
  seed.ts              # categories, products/sizes, branches, reviews, legacy cleanup, env-based admin
src/
  app/
    (shop)/            # Storefront with header + footer
    (auth)/            # Minimal split-screen login/register
    admin/             # Protected admin area
    actions/           # Server actions: auth, orders, wholesale, reviews, admin
    api/products/      # JSON endpoint for wishlist hydration
  components/
    shop/              # Header, footer, cards, buy box, checkout, reviews…
    admin/             # Admin nav, product form, confirm button
    providers/         # Locale + cart contexts
  lib/                 # auth, prisma, pricing, i18n, site config, utils
```

Design tokens (cream, forest, saffron, leaf, rose, sand) are defined in `src/app/globals.css` with Tailwind v4 `@theme`. Brand name, phone, WhatsApp, address and pickup note live in `src/lib/site.ts`.

---

## Switching to PostgreSQL

> On Vercel this happens automatically — see [Deploying to Vercel](#deploying-to-vercel). Use the manual steps below only if you want Postgres in local development too.

1. Change the datasource in `prisma/schema.prisma`:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

2. Point `.env` at your database:

   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/bulkly?schema=public"
   ```

3. Regenerate and push:

   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

The schema intentionally uses `String` role/status fields instead of Prisma enums (SQLite limitation), so no model changes are needed when moving to Postgres — you can later migrate them to real enums if you prefer.

---

## Production notes

* Set a strong `AUTH_SECRET` in the environment (sessions are signed JWTs in an HttpOnly cookie); without it, each build generates a temporary deployment-scoped secret.
* Never seed default admin logins in production: create the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` with `npm run admin:create` (bcrypt cost 12).
* Login, registration, checkout, review and wholesale actions are rate-limited and validate all input on the server. For multi-instance production, connect PostgreSQL so rate-limit counters and orders are shared and persistent.
* Payment is "pay at pickup" by design. To add online payments, extend `placeOrderAction` and the `Payment` model/flow, and keep price validation server-side.
* Product images are optional. Without an `imageUrl`, the UI renders a generated gradient/emoji `ProductArt` tile — no external image service required.
