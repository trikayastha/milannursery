# Product Requirements Document (PRD)

## Milan Nursery — Mobile-First E-Commerce & Operations Platform

| Field | Value |
|-------|-------|
| **Product** | Milan Nursery website + Admin operations platform |
| **Document** | PRD v1.0 |
| **Status** | Build baseline |
| **Date** | 2026-08-08 |
| **Source of truth inputs** | Stakeholder notes, BRD v1.0, stakeholder edit pass → BRD v1.1 |
| **Companion BRD** | `Nursery_Ecommerce_BRD_v1.1.md` |
| **Core principle** | Simple to use. Difficult to break. Easy to manage. |

---

# 0. How to use this PRD

This PRD is the **build contract**. If a detail is in the BRD but conflicts with this PRD, **this PRD wins** for implementation decisions locked below. Open decisions that remain commercial (shipping rates, tax, Google Reviews method) are listed in §16 and must not block engineering of P0 foundations.

**Quality bar:** Fundamentals matching global commerce baselines (Shopify/WooCommerce-class catalog, cart, simple stock, CMS). No fancy inventory WMS. No multi-role RBAC. No AI chatbot in this phase.

---

# 1. Product summary

Build a **mobile-first** nursery storefront and a **single-Admin** backend so customers can browse plants/accessories with clear availability, buy via **Cash on Delivery**, and track order status — while staff manage catalog, stock, orders, full-screen homepage content, custom combos, leads and SEO content without developers.

### One-sentence outcome

> A calm, green-and-white nursery shop that is easy to buy from on a phone, and a Supabase-backed Admin that is hard to misuse for catalog, stock, orders and marketing CMS.

### Explicit non-goals (this phase)

- AI Plant Assistant / chatbot  
- Native apps  
- Multi-branch inventory / transfers / WMS  
- Multi-role staff permissions  
- Online payment gateways (unless later approved)  
- ML recommendation engines  

---

# 2. Locked research decisions

These were researched against global e-commerce practice and stakeholder constraints, then **locked**.

## 2.1 Similar product recommendations — **LOCKED**

| Option | Verdict |
|--------|---------|
| ML / collaborative filtering | Reject for launch — needs substantial order history; overbuilt |
| Manual-only related products | Incomplete alone for large catalogs |
| **Rule-based + optional Admin pins** | **Selected** |

**Implementation rule**

1. Default: same primary category and/or overlapping tags; `available_to_sell > 0`; exclude current product; return 4–6 items; stable ordering (e.g. newest or Admin sort rank).  
2. Optional: Admin pins related product IDs per product (override or merge — **override wins** if pins exist).  
3. Never recommend Out of Stock as purchasable.  
4. Keep **cart add-ons** (soil, pots, fertilizer) as a separate configured complementary set (not the same algorithm).

## 2.2 Inventory model — **LOCKED**

| Option | Verdict |
|--------|---------|
| Multi-location / branch ledger | Rejected by stakeholder |
| Full immutable WMS-style movement taxonomy in UI | Rejected as overbuilt |
| **Simple on-hand qty + reserved + derived available** | **Selected** |

Matches Shopify/WooCommerce “simple inventory”: easy in/out, manual edit, automatic Out of Stock.

## 2.3 Auth / roles — **LOCKED**

| Option | Verdict |
|--------|---------|
| Owner / Ops / Inventory / Marketing roles | Rejected — overcomplicated |
| **Single Admin privilege via Supabase Auth** | **Selected** |

Multiple Admin users allowed; identical permissions. Enforce with Supabase Auth sessions + RLS (or server-only service role for privileged jobs). MFA strongly recommended for all Admins.

## 2.4 Out-of-valley — **LOCKED**

Not a shipping banner promising delivery. **Express Interest** lead capture → Admin dashboard queue.

## 2.5 Custom combos — **LOCKED (P0)**

Combos are first-class catalog/merchandising objects (e.g. Valentine’s Day combo), created in Admin, with **open/configurable price** set by Admin. Not “banner-only.”

**Default pricing model for launch (unless §16 changes it):** Admin sets a **fixed combo sell price**. Component list is informational for fulfillment and display. Cart line is the combo SKU/price. If any required component is unavailable, combo is not purchasable (or Admin can mark optional components — launch default: all components required).

## 2.6 Subscription “tiers” — **LOCKED interpretation**

Stakeholder partly crossed out complex tiers. Ship **multiple editable subscription plans** with editable elements (copy, inclusions, cadence, price, media, publish). No membership-engine / tier matrix.

## 2.7 Stack recommendation — **LOCKED preference**

| Layer | Choice |
|-------|--------|
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth (Admin only for backend) |
| Files | Supabase Storage (images; product videos as upload or external URL) |
| App | Modern SSR-capable web app (framework chosen in tech design; must support crawlable SEO) |
| Email | Transactional email provider connected for order + Admin notifications |

Guest checkout for customers — no mandatory customer accounts at launch.

---

# 3. Goals and success metrics

## 3.1 Goals

1. Make plant purchase confident and fast on mobile.  
2. Make Admin daily work (orders, stock, prices, banners, combos, feed upload) possible without developers.  
3. Keep stock honest enough that Out of Stock is trustworthy.  
4. Launch SEO-ready (classic + AI-search structured content).  
5. Capture demand the business cannot yet fulfill automatically (out-of-valley interest, landscaping, subscriptions).

## 3.2 Launch success criteria

| Area | Pass condition |
|------|----------------|
| Mobile | Complete browse → COD order on target phones without zoom/horizontal scroll |
| Inventory | No oversell under concurrency test; Out of Stock auto-correct |
| Admin | Non-technical Admin completes UAT script unassisted |
| CMS | Full-screen banner + homepage category order change live without deploy |
| Feed | 100+ row upsert via sheet with clear error report |
| SEO | Crawlable URLs, sitemap, schema, staging noindex, AI-SEO checklist |
| Email | Owner new-order email arrives within agreed SLA (target ≤ 1 minute under normal load) |

---

# 4. Users

| Actor | Auth | Needs |
|-------|------|-------|
| Customer (guest) | None required | Browse, filter, PDP, similar items, cart, COD checkout, order updates, Express Interest, landscaping/subscription enquiry |
| Admin | Supabase Auth | Everything in backend |

Customer profile guidance (design, not gatekeeping): predominantly women 30+, clarity-first UX, calm green/white aesthetic, generous white space, premium photography, selective video.

---

# 5. Information architecture

## 5.1 Customer site (minimum)

- Home (CMS modules)  
- Category / subcategory listing  
- Search results  
- Product detail (PDP)  
- Cart  
- Checkout  
- Order confirmation + order status view (email link / order lookup as designed)  
- Landscaping  
- Subscriptions  
- Visit / Branches (or homepage module deep links)  
- Blog index + article  
- Legal/privacy as required  
- Out-of-valley Express Interest (page or module)

## 5.2 Admin

Dashboard · Orders · Inventory · Products (incl. Product Feed) · Marketing (banners, combos, coupons) · Content / Homepage CMS · Landscaping leads · Subscriptions · Leads (out-of-valley) · Notifications · Settings (Admins, delivery rules, email)

---

# 6. Functional specifications

Each feature lists **priority**, **behavior**, **acceptance**. IDs align with BRD v1.1.

---

## 6.1 Experience foundation

### FR-001 Mobile-first — P0

Responsive storefront; touch-first; checkout completable on mobile.

**Accept:** Agreed device matrix passes; no horizontal scroll; tap targets usable.

### FR-002 Visual system — P0

Green + white, spacious, distinctive (not generic template). Full-bleed homepage hero by default.

**Accept:** Design system approved; homepage/PDP pass design review.

### FR-003 Discovery + CMS categories — P0

Nav, search, filters, sort. Homepage category modules configurable in CMS.

**Accept:** Usability spot-check; Admin can show/hide/reorder homepage categories.

---

## 6.2 Catalog

### FR-010 Categories — P0

Nested categories/subcategories; Seasonal is one taxonomy option among many (Indoor, Outdoor, Pots, Soil, Fruits, Office, Birthday, etc.).

**Accept:** Full CRUD + publish + product assignment in Admin.

### FR-011 Variants / sizes / prices — P0

Purchasable unit = variant (SKU). Price on variant. Storefront always shows variant price.

**Accept:** Unavailable variant not purchasable; price consistent across listing/PDP/cart/checkout.

### FR-011A Color (optional attribute) — P0

Color is an **optional** product option, same operational class as size/price: enable only when relevant (e.g. pots). When enabled, Color participates in variant identity (SKU matrix) or as an option axis defined in tech design — must remain unambiguous for stock and price.

**Accept:** Products without Color unchanged; with Color, customer selects Color; stock/price resolve correctly; Admin can define Color values; catalogue can display/filter Color where used.

### FR-012 Media — P0

Multi-image + product video. Optimize delivery; lazy-load.

**Accept:** Admin media management; PDP plays video; performance budget respected.

### FR-013 Description / care — P0

Short plain-language description + structured care fields (light, water, temperature, etc.).

**Accept:** Editable in Admin; readable by non-experts.

### FR-014 Status tags — P0

Seasonal / Coming in a Few Months / Off Season / **Out of Stock**.

**Rule:** Out of Stock **derived** from `available_to_sell <= 0`. Merchandising tags must not falsely imply in-stock.

**Accept:** Auto Out of Stock; consistent badges on cards and PDP.

### FR-015 Availability notify — P1

Capture interest when OOS / coming soon / off season.

**Accept:** Stored per product/variant; Admin list; trigger path defined when status becomes available.

### FR-016 Similar products — P0

See §2.1.

**Accept:** PDP module present; pins override; no OOS purchasable recommends; mobile-friendly carousel.

### FR-017 Product Feed — P0

Bulk create/update via CSV/XLSX.

**Required capabilities**

| Capability | Detail |
|------------|--------|
| Template download | Documented columns + 2–3 example rows |
| Formats | CSV and XLSX |
| Key | Upsert by **SKU** |
| Dry-run | Validate without writing; row errors with line numbers |
| Commit | Create/update; report created / updated / failed |
| Safety | Do not delete SKUs absent from file (upsert mode default) |
| Fields (min) | sku, name, status, category path(s), description, care fields, price, size/variant, color (optional), stock_qty, tags, image_url(s), seo_title, seo_description, publish |

**Accept:** 1000-row class file supported architecturally (may process async with job status); failures isolated per row; Admin can re-download error rows.

---

## 6.3 Cart & checkout

### FR-020 Cart / checkout — P0

Guest checkout; short forms; clear validation; order summary before submit.

**Required contact for COD (launch default):** customer name + phone. Delivery address/notes per delivery rules. Email for order updates is **recommended** but may be optional if phone-only confirmation is chosen in tech design — must still support email templates when an email is present.

### FR-020A Optional marketing email — P0

Optional email + explicit marketing consent checkbox (unchecked by default). Distinct from any transactional order-update email.

**Accept:** Order succeeds without marketing opt-in; consents queryable in Admin; copy is unambiguous.

### FR-021 Add-ons — P0

Configured complementary products in cart/checkout (soil, fertilizer, pots).

**Accept:** Configurable mapping; one-tap add; never recommend OOS.

### FR-022 Cash on Delivery — P0

Baseline payment method.

**Accept:** COD stored on order; visible to customer and Admin; owner email states COD.

### FR-023 Coupons — P1

% or fixed, validity window, applicability rules.

### FR-024 Delivery + out-of-valley interest — P0

- Admin configures served delivery rules.  
- Out-of-valley: **Express Interest** form (name, phone, email optional, location, notes) → Leads dashboard.  
- No automated out-of-valley checkout fulfillment required at launch.

**Accept:** Invalid delivery blocked with clear message; leads appear in Admin; no dedicated “we ship out of valley” promise banner required.

---

## 6.4 Orders

### FR-030 Create order + owner email — P0

Idempotent submit; reserve stock; email owner; appear in New queue.

**Email connect:** Configure transactional provider in Settings; verify delivery in staging.

**Owner email minimum fields:** order id, datetime, customer contact, line items, totals, COD, delivery address/notes, marketing-email flag if any.

### FR-031 Status workflow — P0

Controlled transitions:

`Received → Confirmed → Preparing → Ready/Dispatched → Out for Delivery → Completed`  
`* → Cancelled` (per allowed rules)

### FR-032 Customer updates — P0

Email on Received; optional emails on configured later statuses. Plain language.

### FR-033 Cancel / correct — P0

Cancel releases reservation; adjustments audited; totals tied to lines.

---

## 6.5 Inventory (simple)

### FR-040 Simple catalogue inventory — P0

Per SKU: `on_hand`, `reserved`, `available = on_hand - reserved`.

No location/branch dimension.

### FR-041 Manual adjustments — P0

Admin UI: **Add stock**, **Remove stock** (offline sale), **Set/correct** with reason required for corrections.

Log: actor, timestamp, delta, reason, reference.

### FR-042 Reservations — P0

Same DB transaction as order insert. Concurrent last-unit test must pass.

### FR-043 Out of Stock — P0

Storefront + Admin visibility when available ≤ 0. Block add-to-cart for that variant.

**Low stock (simple):** Optional single default threshold in Settings (e.g. available ≤ N) for dashboard highlighting only — not a second inventory system.

---

## 6.6 Admin

### FR-050 Supabase Auth — P0

Login, logout, password reset, session expiry. Only Admins access `/admin` APIs and pages.

### FR-051 Single Admin model — P0

No role matrix. Settings: invite/create Admin users.

### FR-052 Dashboard — P0

Widgets: New orders · Action needed · Low/OOS · Campaigns/combos live · Landscaping leads · **Out-of-valley interests** · Subscription interests · Simple sales summary.

### FR-053 Usability — P0

Plain labels; confirm destructive actions; success/error toasts; mobile/tablet usable for stock and orders.

---

## 6.7 Homepage CMS & marketing

### FR-060 Homepage CMS — P0

Modular homepage. Admin controls module visibility, order, and content. Categories on homepage are CMS-driven, not hard-coded.

**Minimum modules:** Full-screen hero · Category showcase · Featured products · Custom combos · Visit nurseries (+ YouTube) · Express Interest CTA · Reviews · Landscaping CTA · Subscription CTA · Blog teasers (optional)

### FR-061 Full-screen banner — P0

Edge-to-edge hero for first viewport. Editable media (desktop/mobile), headline, subcopy, CTA, schedule, status.

**Design note:** Follow brand-first composition; avoid cluttered overlays/chips on hero media.

### FR-062 Express Interest — P0

See FR-024. Dashboard lead queue with status (New / Contacted / Closed).

### FR-063 Visit Our Nurseries + YouTube — P0

Three branch entries (name, image, contact/location fields) + **YouTube embed URL** editable in Admin.

**Performance:** Use lite-embed / thumbnail facade so homepage LCP is not destroyed.

### FR-064 Google Reviews — P1

Display curated Google-sourced testimonials with attribution; method TBD (§16).

### FR-065 Custom combos — P0

Admin creates combos:

| Field | Required |
|-------|----------|
| Name | Yes |
| Slug | Yes |
| Components (product/variant + qty) | Yes |
| Sell price (open/Admin-set) | Yes |
| Compare-at / savings display | Optional |
| Media + description | Yes |
| Publish + schedule | Yes |
| Homepage / placement flags | Yes |

**Cart behavior:** Add combo as one line (combo id) at sell price; fulfillment list uses components. If any required component unavailable → cannot purchase.

**Accept:** Valentine’s-style combo creatable without code; price displays correctly; OOS components block purchase; Admin can unpublish.

---

## 6.8 Landscaping — P0

### FR-070 Section

Dedicated landscaping area in IA and nav.

### FR-071 Consultation

Form: contact, new vs existing project, notes → Admin lead with type.

### FR-072 Monthly gardener

Separate CTA/form; distinguishable lead type in Admin.

---

## 6.9 Subscriptions — P1

### FR-080 Multiple plans

Admin CRUD for multiple plans and elements (inclusions list, cadence copy, price, media, publish). Customer can express interest or place subscription order per final commercial model (§16). Backend separates these from normal product orders.

### FR-081 Seasonal availability

In season / off / coming later on seasonal products; ties to FR-015.

---

## 6.10 Blog & SEO — P0 (extra QA)

Stakeholder: **get the details right; no bugs.**

### FR-090 Blog

Title, slug (unique), body editor, images + alt, tags/categories, author, dates, meta title/description, OG image, draft/publish/unpublish, preview.

**Accept:** Published article at stable URL; draft not indexed; slug change offers redirect.

### FR-091 Technical SEO

SSR/crawlable pages · meta · canonicals · XML sitemap · robots · redirects · noindex admin/staging · Product/Breadcrumb/Organization-LocalBusiness/Article JSON-LD · heading hierarchy · internal links.

### FR-092 AI-based SEO readiness

Not a chatbot. Structure content for modern search/AI citation:

- Entity-clear product pages (name, care attributes as data)  
- Question-aligned educational headings with concise answers  
- Valid schema  
- Avoid thin/duplicate content  
- Human-reviewed content only (no spammy auto-publish)

**Accept:** Launch checklist includes AI-search readiness review (schema valid, key entities present, blog answers real queries).

---

# 7. Data model (logical)

> Physical schema is a tech-design task; these entities are required conceptually.

### Catalog

`Category` · `Product` · `ProductOption` (Size, optional Color) · `Variant (SKU)` · `ProductMedia` · `ProductTag` · `RelatedProductPin` · `Combo` · `ComboItem`

### Inventory

`StockBalance (sku_id, on_hand, reserved)` · `StockAdjustment (delta, reason, actor, timestamps, ref)`

### Commerce

`Cart` (client/session) · `Order` · `OrderLine` · `Coupon` · `PaymentMethod=COD`

### CMS / marketing

`HomepageModule` · `BannerCampaign` · `Branch` · `SiteVideo (youtube_url)` · `Testimonial` · `BlogPost`

### Leads

`OutOfValleyInterest` · `LandscapingLead` · `SubscriptionInterest` · `AvailabilityNotifyRequest` · `MarketingConsent`

### Admin

`AdminUser` (Supabase auth user id + profile) · `AuditEvent` · `ProductImportJob`

**Invariant:** `available = on_hand - reserved >= 0` for normal paths; order creation and reservation are one transaction.

---

# 8. Critical user flows

## 8.1 Purchase (happy path)

1. Land on full-screen homepage → browse CMS category → PDP.  
2. Select size (+ Color if enabled) → see similar products → Add to cart.  
3. See add-ons → optional add.  
4. Checkout: contact, delivery (served area), optional marketing email+consent, COD.  
5. Submit → stock reserved → confirmation → owner email → Admin New Orders.

## 8.2 Last-unit race

Two checkouts for last unit → one success, one clear failure “no longer available”; stock never negative.

## 8.3 Offline sale

Admin removes 1 unit → if available hits 0, storefront shows Out of Stock.

## 8.4 Product Feed

Admin downloads template → fills 200 rows → dry-run → fixes errors → commit → spot-check storefront.

## 8.5 Combo campaign

Admin creates Valentine combo at open price → places on homepage → customer purchases → Admin fulfills component list.

## 8.6 Out-of-valley

Customer submits Express Interest → appears on Dashboard leads → Admin marks Contacted.

---

# 9. Non-functional requirements

| Area | Requirement |
|------|-------------|
| Performance | Mobile LCP/INP/CLS treated as release criteria; YouTube facade required on homepage |
| Reliability | Staging + prod; migrations versioned; backups tested |
| Concurrency | Reservation tests automated |
| Security | HTTPS; RLS/server authz; CSRF/XSS/injection protections; rate limits on auth/forms |
| Accessibility | Contrast, labels, focus, alt text; status not color-only |
| Observability | Error tracking; alert on checkout/email failures |
| Email | Connected provider; templates for owner + customer |

---

# 10. Quality assurance strategy (mandatory)

### Automated (minimum)

- Variant price resolution (size ± color)  
- Add to cart / checkout validation  
- COD persistence  
- Stock reservation + cancel release  
- Concurrent oversell prevention  
- Combo purchasability + price  
- Product Feed dry-run validators  
- Homepage module publish visibility  
- SEO: robots/noindex staging; sitemap contains published only  

### Manual / UAT

Full script in BRD §15.2 (adapted). Extra scrutiny on:

1. Blog publish/SEO fields (FR-090/091/092)  
2. Combo open pricing (FR-065)  
3. Product Feed edge cases (duplicate SKU in file, bad category path, empty price)  
4. Full-screen banner on small phones  
5. YouTube embed on homepage  

### Definition of Done (per P0 feature)

- Acceptance criteria checked  
- Admin path usable by non-technical tester  
- No known Sev-1/Sev-2 bugs in the flow  
- Staging sign-off recorded  

---

# 11. Phasing

### Phase 1 — Launch (this PRD)

All **P0** items. Include P1 if capacity allows **without** risking P0 quality.

### Phase 2 — Explicitly later

- AI Plant Assistant / chatbot  
- Multi-branch inventory (only if business later requires)  
- Finer-grained staff roles  
- Payment gateways beyond COD  
- ML recommendations  

---

# 12. Design direction (storefront)

- Brand-first homepage; full-bleed hero.  
- Green/white, generous whitespace, strong real nursery photography.  
- Expressive typography (avoid generic Inter/Roboto default look).  
- Motion: 2–3 intentional moments (hero, PDP media, soft module entrance) — not noise.  
- Cards only where they aid interaction; do not card-ify the hero.  
- Mobile composition: brand, one headline, short support, CTA, dominant visual — avoid stuffing stats/schedules into first viewport.

---

# 13. Analytics & dashboard (launch)

Operational, not vanity:

- New orders count  
- Orders needing action  
- OOS count  
- Revenue/order count for selected period (simple)  
- Lead counts by type  

Deeper analytics can wait.

---

# 14. Compliance & trust

- Marketing email only with consent.  
- Privacy policy / contact disclosures as required locally.  
- Google Reviews attribution when FR-064 ships.  
- Accurate stock messaging (legal/customer-trust: images may vary — use honest PDP copy where needed).  

---

# 15. Traceability matrix (stakeholder edits → PRD)

| Stakeholder edit | PRD handling |
|------------------|--------------|
| No branch inventory | §2.2, FR-040 — removed locations |
| AI-based SEO | FR-092 |
| COD | FR-022 |
| Admin only / Supabase | §2.3, FR-050/051 |
| Full-screen banner | FR-061 |
| Similar products | §2.1, FR-016 |
| Optional checkout marketing email | FR-020A |
| Multiple editable subscriptions | FR-080 |
| Tiers partly crossed out | Interpreted as plans not tier engine |
| Elements editable | FR-080 |
| Simple inventory + OOS mark | §2.2, FR-040–043 |
| 062 → Express Interest | FR-062/024 |
| 063 + YouTube | FR-063 |
| 065 custom combo + open price (P0) | §2.5, FR-065 |
| 6.10 thorough / no bugs | §6.10, §10 QA |
| Former §7 fancy inventory unnecessary | Removed; simple model only |
| Color attribute | FR-011A |
| Homepage categories CMS | FR-060/003 |
| Email connect | FR-030 + Settings |
| Product Feed sheet upload | FR-017 |

---

# 16. Open decisions (do not block P0 engineering)

| ID | Decision | Default if unconfirmed at build start |
|----|----------|---------------------------------------|
| OD-1 | Exact delivery zones/rates | Serve “Kathmandu Valley” style single zone placeholder configurable in Admin |
| OD-2 | Combo pricing models beyond fixed price | **Fixed Admin sell price** |
| OD-3 | Subscription: interest-only vs paid COD subscription order | Interest + Admin follow-up |
| OD-4 | Google Reviews integration method | Manual curated entries with attribution |
| OD-5 | SMS/WhatsApp order updates | Email only at launch |
| OD-6 | Tax/invoice line presentation | Simple order summary; formal invoice fields later if required |
| OD-7 | Product Feed images | Image URLs in sheet for v1; bulk media zip later if needed |
| OD-8 | Order lookup UX (magic link vs phone+order id) | Choose during tech design; must work on mobile |

---

# 17. Launch checklist (gate)

- [ ] All P0 acceptance criteria met  
- [ ] Concurrency oversell test green  
- [ ] Owner email + customer email verified in production-like env  
- [ ] Admin UAT script passed by non-technical user  
- [ ] Product Feed dry-run + commit tested ≥ 100 rows  
- [ ] Full-screen banner + YouTube facade checked on real phones  
- [ ] Custom combo purchase E2E  
- [ ] Express Interest → dashboard  
- [ ] SEO + AI-SEO checklist signed  
- [ ] Staging noindex confirmed  
- [ ] Backup/restore drill  
- [ ] Monitoring/alerts live  

---

# 18. Document control

| Version | Date | Notes |
|---------|------|-------|
| 1.0 | 2026-08-08 | Initial build PRD synthesized from BRD v1.1 + research locks |

**END OF PRD**
