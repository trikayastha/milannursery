# Milan Nursery

Mobile-first nursery e-commerce website and Admin operations platform.

## Docs

| Document | Role |
|----------|------|
| [`Nursery_Ecommerce_PRD_v1.0.md`](./Nursery_Ecommerce_PRD_v1.0.md) | Build contract |
| [`Nursery_Ecommerce_BRD_v1.1.md`](./Nursery_Ecommerce_BRD_v1.1.md) | Business requirements |

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- SQLite via Drizzle ORM (local/dev/test; Postgres/Supabase-ready schema shape)
- Iron-session Admin auth (single Admin privilege model)
- Vitest (unit + integration) + Playwright (E2E)

## Quick start

```bash
cp .env.example .env
npm install
npm run setup    # migrate + seed
npm run dev
```

- Storefront: http://localhost:3000  
- Admin: http://localhost:3000/admin/login  
  - Email: `admin@milannursery.com`  
  - Password: `admin12345`

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run setup` | Migrate + seed |
| `npm run db:reset` | Wipe DB, migrate, seed |
| `npm run test:unit` | Unit tests |
| `npm run test:integration` | Integration tests (inventory, orders, feed) |
| `npm run test:e2e` | Playwright E2E |
| `npm run test:all` | Reset DB + all tests |

## What’s included (P0)

- Full-screen CMS homepage (categories, combos, nurseries + YouTube facade, Express Interest, reviews, landscaping, subscriptions)
- Catalog with sizes, optional Color, Out of Stock, similar products, cart add-ons
- Cart + guest COD checkout + optional marketing email consent
- Custom combos with Admin-set open price
- Simple inventory (on hand / reserved / available) with oversell prevention
- Admin: orders, products, inventory, marketing, CMS, leads, blog, subscriptions, Product Feed, settings
- SEO: metadata, sitemap, robots, Product/Article JSON-LD
