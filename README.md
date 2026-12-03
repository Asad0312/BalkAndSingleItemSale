# Bulkly — Single bhi. Bulk bhi.

A complete retail + wholesale storefront built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma 6** and **SQLite** (swap to Postgres in minutes).

Customers can buy **one piece** at retail price or cross the quantity trigger and pay the **wholesale rate automatically** — in the same cart. Verified wholesale accounts get the wholesale rate on everything, even a single piece. Checkout is **pickup-only** for now, with the architecture ready for more payment/delivery methods.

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
| `npm run db:seed` | Load demo catalogue, branches, users and orders |
| `npm run db:reset` | Force-reset the database and reseed |

---

## Deploying to Vercel

SQLite files cannot be **persisted** on Vercel because serverless functions have a read-only filesystem that resets between requests. The repo therefore does **not** include `prisma/dev.db` or `.env`.

### Demo mode (works with zero configuration)

If no PostgreSQL URL is configured, `npm run build` automatically:

- builds a seeded SQLite database from the demo catalogue,
- bundles it with the deployment,
- copies it into the writable `/tmp` folder at runtime.

The storefront, product pages, cart, checkout, accounts and admin area all work for a demo, but **writes reset** when a serverless instance restarts. Use this to show the client immediately.

### Persistent mode (recommended for real use)

Add a hosted Postgres database (free tiers: Neon, Supabase, or Vercel Postgres).

1. Create a Postgres database and copy its connection string, for example:
   ```
   postgresql://user:password@host/db?sslmode=require
   ```
2. In **Vercel → Project → Settings → Environment Variables**, add:
   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | your Postgres connection string (prefer the **direct/non-pooled** one) |
   | `AUTH_SECRET` | a long random string (e.g. 40+ characters) |
   Apply both to **Production, Preview and Development**, then redeploy.

   > If you used the Vercel Postgres / Neon integration, `POSTGRES_PRISMA_URL` and `POSTGRES_URL` are detected automatically as a fallback.
3. On the next Vercel build, `npm run build` automatically:
   - rewrites the Prisma datasource to `postgresql`,
   - runs `prisma db push` to create the tables,
   - seeds the demo catalogue **only if the database is empty**.

   Local development keeps using SQLite exactly as before — the switch happens only when `VERCEL=1`.

After deploying, visit `/api/health` to confirm the database connection and seeded row counts.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bulkly.pk` | `Admin@12345` |
| Approved wholesaler | `bilal@bulkly.pk` | `Demo@12345` |
| Pending wholesaler | `sana@bulkly.pk` | `Demo@12345` |

Two demo orders are seeded: `BLK-2026-1001` (completed) and `BLK-2026-1002` (pending). Try the **Track order** page with the order number and the phone number used on the order.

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
- Branches: create/edit, activate/hide, pickup hours and phone.

---

## Project structure

```
prisma/
  schema.prisma        # User, Category, Product, Variant, Order, OrderItem, Branch, Review
  seed.ts              # 6 categories, 18 products / 47 sizes, branches, users, orders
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

* Set a strong `AUTH_SECRET` in the environment (sessions are signed JWTs in an HttpOnly cookie).
* Change the seeded admin password before going live.
* Payment is "pay at pickup" by design. To add online payments, extend `placeOrderAction` and the `Payment` model/flow, and keep price validation server-side.
* Product images are optional. Without an `imageUrl`, the UI renders a generated gradient/emoji `ProductArt` tile — no external image service required.
