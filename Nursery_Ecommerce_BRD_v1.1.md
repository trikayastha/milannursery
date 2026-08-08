# Business Requirements Document

## Mobile-First Nursery E-Commerce Website & Operations Platform

**Version:** 1.1  
**Status:** Approved direction for PRD and build  
**Basis:** Stakeholder discussion notes, BRD v1.0, and clarified stakeholder edits (2026-08)

> **Product vision**
>
> A modern, highly usable and visually distinctive nursery shopping experience that makes buying plants simple for customers and makes daily operations simple for non-technical staff. The website should feel premium and contemporary without becoming complicated.

**Core principle**

**Simple to use. Difficult to break. Easy to manage.**

# Document Control

| **Item**         | **Detail**                                                                                                                         |
|------------------|------------------------------------------------------------------------------------------------------------------------------------|
| Document         | Business Requirements Document (BRD)                                                                                               |
| Product          | Nursery E-Commerce Website & Operations Platform                                                                                   |
| Version          | 1.1                                                                                                                                |
| Status           | Direction locked for PRD / build planning                                                                                          |
| Primary delivery | Responsive customer website + secure admin/backend                                                                                 |
| Primary channel  | Mobile-first web experience                                                                                                        |
| AI chatbot       | Explicitly out of scope for this phase (Plant Assistant → Phase 2)                                                                 |
| AI-based SEO     | In scope as SEO readiness: structure, schema and content practices that support modern search and AI-assisted discovery            |
| Recommended stack| Supabase (Auth, PostgreSQL, Storage) + modern web app; BRD stays outcome-focused while naming the preferred platform for admin/auth|

## Change Log (v1.0 → v1.1)

| **Change** | **Decision** |
|------------|--------------|
| Branch / multi-location inventory | **Removed.** Inventory is simple catalogue quantity only. |
| Gold-standard multi-location inventory chapter (former §7) | **Removed as unnecessary.** Replaced by simple stock fundamentals. |
| Internal roles | **Simplified to Admin only** (multiple admin users allowed; same privileges). Prefer Supabase Auth. |
| Homepage banner | **Full-screen hero**, editable in backend. |
| FR-062 Out-of-valley banner | **Replaced** with Express Interest capture; leads appear in admin dashboard. |
| FR-063 Visit Our Nurseries | Must include **YouTube embed** on homepage (in addition to branch visuals). |
| FR-065 Combo offers | **Elevated to P0** (stakeholder: launch-critical custom combos, not banner-only). Custom combos created in backend with open/configurable pricing. |
| Similar products | **Added** on product detail (rule-based + optional admin override). |
| Checkout email | **Optional** email capture for marketing. |
| Subscriptions | **Multiple editable subscription plans**; plan elements editable in backend. Complex “tiers” engine not required. |
| Product Color | **Optional catalogue attribute**, enabled per product like price options. |
| Homepage categories / modules | Full **CMS control** — customize what appears and in what order. |
| Product Feed | **Sheet/CSV upload** for bulk create/update (designed for large catalogues). |
| SEO | Add **AI-based SEO relevance** (technical + content readiness for AI search surfaces). |
| Inventory UX | Fundamentals only: easy in/out, manual edit, clear **Out of Stock**. |
| Section 6.10 Blog/SEO | Must be specified thoroughly; quality and bug-free delivery required. |

## Priority Definitions

| **Priority** | **Meaning**                                                                                   |
|--------------|-----------------------------------------------------------------------------------------------|
| P0           | Launch-critical. The product should not be considered ready without this capability.          |
| P1           | High-value. Strongly preferred in the launch scope if delivery capacity permits.              |
| P2           | Useful enhancement. May follow after the core launch without damaging the primary experience. |

## Table of Contents

1. Executive Summary  
2. Business Objectives and Success Criteria  
3. Scope  
4. Users and Experience Principles  
5. Solution Overview  
6. Functional Requirements  
7. Simple Inventory Fundamentals  
8. Order Lifecycle and Customer Updates  
9. Admin and Backend Experience  
10. Marketing, Homepage and Content Management  
11. SEO Requirements (including AI-based SEO)  
12. Non-Functional Requirements and Quality Strategy  
13. Data, Security and Auditability  
14. Reporting and Dashboard  
15. Acceptance and Launch Readiness  
16. Open Business Decisions  

Appendix A. Requirement Summary Matrix  
Appendix B. Recommended Phase Boundary  

# 1. Executive Summary

The proposed solution is a mobile-first e-commerce website and operational backend for a nursery business. It must allow customers to discover plants and related products, understand availability, purchase with minimal friction (Cash on Delivery), receive clear order updates, and engage with landscaping services and seasonal expert-selected subscriptions. At the same time, the backend must give admins a clean, non-technical interface for managing products, prices, sizes, optional color attributes, stock, orders, full-screen homepage banners, custom combos, CMS sections, subscriptions and content.

User friendliness is the dominant product requirement. The platform should be visually clean, predominantly green and white, with generous white space, strong imagery and selective video (including YouTube embeds where specified). It should not look like a generic template-based nursery website.

Operational reliability matters, but **inventory must stay simple**: catalogue quantity per purchasable variant, easy manual in/out, automatic Out of Stock when quantity is zero, and reservation on order so overselling is avoided. Multi-branch stock tracking is intentionally out of scope.

> **Most important launch outcomes**
>
> 1) excellent mobile usability, 2) trustworthy but simple inventory, 3) simple order flow from receipt to completion, 4) one clear Admin backend (Supabase-aligned), 5) CMS-driven homepage and marketing control including full-screen banners and custom combos, 6) strong SEO foundations including AI-search readiness, 7) product feed for large catalogue uploads, and 8) a distinctive modern visual experience.

# 2. Business Objectives and Success Criteria

## 2.1 Business Objectives

- Increase online sales of plants and related products through a clear, confidence-building shopping journey.

- Increase average order value through contextual add-on recommendations (soil, fertilizer, pots) in cart/checkout **and** similar-product recommendations on product pages.

- Keep stock accurate enough for daily retail without overbuilding inventory software — easy in/out, clear Out of Stock.

- Give the owner immediate visibility into every new order via email and dashboard.

- Enable admins to run campaigns, offers, custom combos, full-screen homepage banners and homepage category layouts without developer involvement.

- Create a strong SEO-ready foundation, including practices that support traditional search and AI-assisted discovery.

- Capture out-of-valley demand via Express Interest (not a shipping promise banner), and surface those leads in the admin dashboard.

- Promote nursery branches (with YouTube), landscaping services and multiple editable seasonal subscriptions as meaningful channels.

## 2.2 Product Success Criteria

| **Area**           | **Launch success definition**                                                                                                                       |
|--------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Mobile experience  | All core shopping and order tasks are easy to complete on common mobile screen sizes without zooming, horizontal scrolling or confusing navigation. |
| Inventory accuracy | Online availability reflects simple catalogue quantity + reservations; Out of Stock is automatic and visible.                                       |
| Order visibility   | Owner receives a new-order email promptly; backend clearly highlights new orders; customer can understand current order status.                     |
| Backend usability  | A trained non-technical Admin can manage normal daily operations without touching code or database tools.                                           |
| Marketing control  | Admin can change full-screen banners, homepage sections/categories, offers, custom combos and campaign content from the backend.                    |
| Catalogue scale    | Admin can create/update large numbers of products via Product Feed (sheet upload) with validation and clear error reporting.                        |
| SEO readiness      | Technical SEO, metadata controls, structured data, blog tooling and AI-search-oriented content structure are in place before launch.                |
| Reliability        | Critical flows have automated tests, staging validation and production monitoring; order + stock updates are safe under concurrency.                |

# 3. Scope

## 3.1 In Scope

- Responsive, mobile-first customer website.

- Product catalog with categories, subcategories, tags, variants/sizes, optional Color attribute, pricing, photos and product-level video support.

- Product Feed: downloadable template + sheet/CSV upload for bulk create/update.

- Search, browsing, filters and sorting appropriate to the product catalog.

- Cart, checkout, Cash on Delivery, coupons/discounts, add-on recommendations, optional marketing email capture, and delivery rules for served areas.

- Similar product recommendations on product detail pages.

- Order creation, owner email notification, admin order management and customer-facing order status.

- Simple catalogue inventory: quantity per variant, manual adjustments, reservation on order, automatic Out of Stock.

- Secure Admin authentication (Supabase Auth recommended) — single Admin privilege model.

- Homepage CMS: full-screen hero banner, customizable category/section layout, campaigns, custom combo merchandising, nursery branch showcase with YouTube embed, Express Interest for out-of-valley.

- Landscaping section with consultation booking, new/existing project selection and monthly gardener service option.

- Multiple seasonal subscription plans, fully editable in backend (including plan elements).

- Google Review testimonials displayed on the website with appropriate source attribution.

- Blog and SEO content management plus technical SEO and AI-based SEO readiness.

- Customer notifications for product availability when a seasonal or upcoming product becomes available.

## 3.2 Out of Scope for This Phase

- AI chatbot / Plant Assistant (Phase 2).

- Native iOS or Android application.

- Multi-branch / location-based inventory tracking, branch transfers and stocktake-as-a-system.

- Complex multi-role permission matrices (Order Staff vs Inventory Staff vs Marketing, etc.). One Admin model only.

- Complex enterprise microservices or fancy inventory ledgers that do not improve daily operations.

- Online payment gateways unless separately approved. Cash on Delivery is the confirmed baseline payment method.

- ML/collaborative-filtering recommendation engines.

# 4. Users and Experience Principles

## 4.1 Primary Customer Profile

The current customer base is understood to be predominantly women over 30, including many homemakers. This should inform the experience through clarity, confidence, readable content, straightforward navigation, helpful visual cues and low-friction shopping. It should not lead to stereotyped visual treatment. The site should be comfortable for any customer while being especially easy for people who want a guided, reassuring purchase experience.

## 4.2 Internal Users

| **User** | **Primary needs** |
|----------|-------------------|
| Admin    | Full control of catalog, inventory adjustments, orders, homepage CMS, banners, combos, subscriptions, content, SEO fields, Product Feed, leads and settings. Multiple Admin accounts may exist; all share the same privilege level. |

> **Platform decision**
>
> Use **Supabase Auth** for Admin sign-in, session management and password reset, with Row Level Security (or equivalent server-side authorization) so only authenticated Admins can mutate business data. Do not invent a multi-role RBAC system for launch.

## 4.3 Experience Principles

- Mobile first: design the smallest screen first, then scale up.

- One obvious next action: avoid screens with competing primary actions.

- Plain language: labels understandable without technical training.

- Visual calm: green and white foundation, ample white space, strong photography and selective motion/video.

- Progressive disclosure: essentials first; advanced options only when needed.

- Consistency: same statuses and terminology across customer and admin experiences.

- Error prevention over error correction: controlled inputs, validation, confirmations for destructive actions.

- Fundamentals over novelty: match global commerce benchmarks for catalog, cart, stock and CMS — do not overbuild.

# 5. Solution Overview

Two connected experiences share one source of truth: a customer-facing commerce website and a secure Admin backend.

> **Architecture recommendation**
>
> Prefer a mature modular application on **Supabase (PostgreSQL + Auth + Storage)** rather than microservices. Use atomic transactions for order creation and stock reservation. Keep inventory data simple (quantity + reserved). Clear APIs, strong validation, audit of critical changes, automated tests and separate development/staging/production environments are mandatory.

# 6. Functional Requirements

## 6.1 Mobile, Navigation and Visual Experience

| **FR-001 Mobile-First Responsive Experience** | **P0** |
|-----------------------------------------------|--------|

All customer-facing pages and critical actions must be designed primarily for mobile and remain fully usable on tablet and desktop.

> **Acceptance:** No horizontal scrolling on supported devices; primary actions are comfortably tappable; cart and checkout are fully completable on mobile; responsive QA passes agreed device/browser matrix.

| **FR-002 Distinctive Green and White Visual System** | **P0** |
|------------------------------------------------------|--------|

Clean green-and-white visual direction with generous white space, premium imagery and restrained interface elements. Avoid generic template appearance.

> **Acceptance:** Approved design system defines colors, spacing, typography, buttons and media behavior; homepage and product pages pass stakeholder design review on mobile and desktop.

| **FR-003 Simple Navigation, Search and Product Discovery** | **P0** |
|------------------------------------------------------------|--------|

Customers move from homepage to products quickly via navigation, category browsing, search, filters and sorting. Homepage category presentation is CMS-controlled.

> **Acceptance:** Representative customers can find a requested product/category in a short usability test; filters behave consistently on mobile; admin can change which categories appear on the homepage and their order.

## 6.2 Product Catalog and Product Detail

| **FR-010 Configurable Categories and Subcategories** | **P0** |
|------------------------------------------------------|--------|

Fully manageable taxonomy in the backend. Seasonal is one classification within a broader hierarchy, not the sole organizing principle.

> **Acceptance:** Admin can create, rename, reorder, nest, publish/unpublish and assign products to categories without developer support.

| **FR-011 Product Variants, Sizes and Price Management** | **P0** |
|---------------------------------------------------------|--------|

Each product may have one or more size/variant options. Price and inventory align to the exact purchasable variant. Prices are editable in backend.

> **Acceptance:** Customer cannot select an unavailable size; every purchasable option maps to a unique variant/SKU; price changes appear consistently in listing, product page, cart and checkout.

| **FR-011A Optional Color Attribute** | **P0** |
|--------------------------------------|--------|

Products may optionally expose a **Color** option (same class of backend control as price/size — used only where relevant, e.g. pots). Color is a catalogue attribute configurable per product; it is not required on every SKU.

> **Acceptance:** Admin can enable Color on a product, define allowed values, and price/stock still resolve to the correct purchasable combination; products without Color behave as before; Color is filterable/visible in catalogue where used.

| **FR-012 Product Photos and Video** | **P0** |
|-------------------------------------|--------|

Multiple images and product video(s) on the product detail page, optimized for mobile performance.

> **Acceptance:** Admin can add, order and remove images/videos; customer can view video on product page; lazy loading preserves performance.

| **FR-013 Clear Product Description and Care Information** | **P0** |
|-----------------------------------------------------------|--------|

Concise, understandable descriptions with structured care fields (light, watering, temperature) where relevant.

> **Acceptance:** No technical knowledge required to understand purchase/care info; fields manageable from backend.

| **FR-014 Product Status and Merchandising Tags** | **P0** |
|--------------------------------------------------|--------|

Tags such as Seasonal, Coming in a Few Months, Off Season and **Out of Stock**. Out of Stock must be derived from inventory quantity (available ≤ 0), not a free-floating manual tag that can contradict stock.

> **Acceptance:** Out of Stock updates automatically from stock; scheduled/upcoming tags are configurable; tags render consistently in listing and detail views.

| **FR-015 Availability Notification** | **P1** |
|--------------------------------------|--------|

Customers can request notification when an out-of-season, coming-soon or out-of-stock product becomes available.

> **Acceptance:** Contact capture against product/variant; Admin can view requests; notification can be triggered when availability changes.

| **FR-016 Similar Product Recommendations** | **P0** |
|--------------------------------------------|--------|

When viewing a product, customers see similar products.  

**Research decision (locked for build):** Use **rule-based similarity** at launch (same primary category and/or shared tags; in-stock only; exclude current product; show 4–6 items). Allow optional **Admin override / pinned related products** per product. Do **not** build ML or collaborative filtering for launch — benchmarks show those need substantial order history and conflict with the simplicity mandate. Cart/checkout add-ons (soil, pots, fertilizer) remain a separate complementary mechanism (FR-021).

> **Acceptance:** Product page shows similar items by default rules; Admin can pin/replace related products; unavailable items are never shown as purchasable; mobile presentation is swipe/scroll friendly.

| **FR-017 Product Feed (Sheet Upload)** | **P0** |
|----------------------------------------|--------|

Admin can download a Product Feed template and upload CSV/XLSX to create or update large catalogues (hundreds to 1000+ products) without manual one-by-one entry.

> **Acceptance:** Template documents required/optional columns (SKU, name, category, price, size/variant, optional color, stock qty, tags, description, image URLs, publish state, SEO fields); validate-before-commit (dry-run) with row-level errors; upsert by SKU; import report shows created/updated/failed counts; partial failure does not silently corrupt unrelated SKUs.

## 6.3 Cart, Checkout and Sales Conversion

| **FR-020 Cart and Checkout** | **P0** |
|------------------------------|--------|

Short, clear, mobile-friendly cart and checkout. Guest checkout is the default path.

> **Acceptance:** Customer can complete checkout without mandatory account creation; validation messages are clear; order summary visible before submission.

| **FR-020A Optional Marketing Email at Checkout** | **P0** |
|--------------------------------------------------|--------|

Checkout may collect an **optional** email address for marketing (in addition to any email required for order confirmation, if separate). Marketing consent must be explicit and stored with the order/customer record.

> **Acceptance:** Order can complete without marketing email; if provided with consent, Admin can see/export marketing contacts per applicable privacy rules; copy clearly distinguishes order email vs marketing opt-in.

| **FR-021 Contextual Add-On Recommendations** | **P0** |
|----------------------------------------------|--------|

Cart and checkout recommend relevant accessories (soil, fertilizer, pots) to increase order value without disrupting checkout.

> **Acceptance:** Add-ons configurable by product/category; one-tap add on mobile; unavailable items never recommended as purchasable.

| **FR-022 Cash on Delivery** | **P0** |
|-----------------------------|--------|

Cash on Delivery is the baseline payment method with clear confirmation and fulfillment handling.

> **Acceptance:** COD appears for eligible orders; method stored on order; backend and customer confirmation show COD clearly.

| **FR-023 Coupons and Limited-Time Offers** | **P1** |
|--------------------------------------------|--------|

Admin can create coupon codes and promotions (percentage or fixed, validity windows, limited-time offers).

> **Acceptance:** Admin configures code, type/value, validity, applicability and status; checkout validates reliably; expired/invalid offers show clear messages.

| **FR-024 Delivery Rules and Out-of-Valley Interest** | **P0** |
|------------------------------------------------------|--------|

Checkout supports configurable delivery rules for areas the business actually serves. **Out-of-valley is not sold as a guaranteed shipping banner.** Instead, customers can **Express Interest** for out-of-valley delivery; those submissions appear in the Admin dashboard for follow-up.

> **Acceptance:** Admin manages delivery eligibility/rules for served areas; checkout blocks invalid combinations clearly; Express Interest form captures contact + location/notes; leads list is visible and actionable in dashboard; no homepage requirement for a dedicated out-of-valley shipment banner.

## 6.4 Orders and Customer Status

| **FR-030 Order Creation and Immediate Owner Email** | **P0** |
|-----------------------------------------------------|--------|

On successful submit: order saved once, stock reserved, admin queue updates, owner email sent promptly. Email delivery must be reliably connected (transactional email provider).

> **Acceptance:** No duplicate order from refresh/retry; owner email contains order number, customer, amount, items, COD and delivery summary; order appears in New/Received queue immediately.

| **FR-031 Simple Order Status Workflow** | **P0** |
|-----------------------------------------|--------|

Clear controlled status flow from receipt to completion. Customer-facing wording matches operational meaning.

> **Acceptance:** Only valid transitions allowed; every change timestamped; customer understands state without staff explanation.

| **FR-032 Customer Order Updates** | **P0** |
|-----------------------------------|--------|

Customer receives clear updates when the order is received and as it progresses. Baseline channel is email.

> **Acceptance:** Order Received confirmation sent; configured status changes can trigger notifications; plain language and correct order data.

| **FR-033 Order Editing, Cancellation and Inventory Release** | **P0** |
|--------------------------------------------------------------|--------|

Admin can manage corrections/cancellations without corrupting stock. Quantity/status changes that affect inventory update catalogue quantity/reservations correctly.

> **Acceptance:** Cancelled/unfulfilled reserved units return to available stock; changes logged; order totals cannot silently diverge from line items.

## 6.5 Inventory and Stock Operations

| **FR-040 Simple Catalogue Inventory** | **P0** |
|---------------------------------------|--------|

Inventory is tracked at the purchasable variant/SKU level as a **simple quantity**, not multi-branch stock. Staff adjust stock manually (easy in / easy out). This matches global baseline commerce practice (Shopify/WooCommerce-style simple inventory), not warehouse WMS complexity.

> **Acceptance:** Each purchasable variant has a numeric stock quantity; Admin can increase/decrease quantity quickly; available-to-sell accounts for active reservations; no branch/location dimension is required in UI or data model for launch.

| **FR-041 Manual Stock Adjustments** | **P0** |
|-------------------------------------|--------|

Because products also leave inventory offline, Admin needs a fast way to record deductions and receiving.

> **Acceptance:** Quick adjust workflow works on mobile/tablet admin; optional/required reason for non-sale corrections as agreed in PRD; user and time logged for adjustments.

| **FR-042 Reservations and Overselling Prevention** | **P0** |
|----------------------------------------------------|--------|

Valid order submission reserves required stock atomically so two customers cannot buy the same last unit.

> **Acceptance:** Concurrent checkout test cannot oversell; reservation released on cancellation/expiry per rules; negative available stock blocked except via privileged corrective adjust.

| **FR-043 Out of Stock Visibility** | **P0** |
|------------------------------------|--------|

When available quantity is zero (or below sellable threshold), the product/variant is marked **Out of Stock** on the storefront and clearly listed for Admin.

> **Acceptance:** Customer cannot add out-of-stock variants to cart as purchasable; listing/detail show Out of Stock; dashboard surfaces out-of-stock items.

## 6.6 Admin, Authentication and Dashboard

| **FR-050 Secure Admin Authentication (Supabase)** | **P0** |
|---------------------------------------------------|--------|

Admin backend requires authenticated access via **Supabase Auth** (or equivalent if stack changes, but Supabase is the preferred choice). Session expiry and password reset required.

> **Acceptance:** Only authenticated Admins access backend; secure password policy and reset; sessions expire appropriately; authorization enforced server-side / via RLS.

| **FR-051 Single Admin Privilege Model** | **P0** |
|-----------------------------------------|--------|

Do **not** implement multiple operational roles for launch. All Admins have full operational access. Complexity of role matrices is explicitly rejected.

> **Acceptance:** Admin users can perform all backend tasks; there is no Order-only / Marketing-only role split; adding another Admin user is a settings action, not a role-design exercise.

| **FR-052 Operational Dashboard** | **P0** |
|----------------------------------|--------|

Concise dashboard of items needing attention — including **out-of-valley Express Interest leads**.

> **Acceptance:** Dashboard includes new orders, orders requiring action, low/out-of-stock items, active campaigns, key sales/order summary, landscaping leads, subscription interests and out-of-valley interest leads.

| **FR-053 Admin Usability for Non-Technical Staff** | **P0** |
|----------------------------------------------------|--------|

Plain labels, sensible defaults, guided forms, clear success/error feedback.

> **Acceptance:** Trained Admin can create a product, change a price, adjust stock, process an order, update the full-screen banner, create a combo and upload a Product Feed without developer assistance.

## 6.7 Homepage, Campaigns and Marketing (CMS)

| **FR-060 Homepage Content Management (CMS)** | **P0** |
|----------------------------------------------|--------|

The homepage is composed of manageable sections — including which categories appear and in what order — rather than hard-coded content. This is a genuine CMS capability for nursery marketing needs.

> **Acceptance:** Admin can edit, preview, publish and reorder homepage modules (hero, categories, featured products, combos, nurseries, reviews, landscaping/subscription callouts, etc.) without deployment.

| **FR-061 Full-Screen Homepage Banner** | **P0** |
|----------------------------------------|--------|

Homepage hero/banner is **full-screen** (edge-to-edge first viewport treatment appropriate to design system), fully editable in backend for campaigns and offers.

> **Acceptance:** Admin can set media (desktop/mobile), headline, copy, CTA, publish state and optional schedule; full-screen presentation works on mobile and desktop; expired scheduled banners stop displaying.

| **FR-062 Out-of-Valley Express Interest** | **P0** |
|-------------------------------------------|--------|

Replace the former dedicated out-of-valley shipment banner requirement. Provide a clear way for customers to **express interest** in out-of-valley delivery; submissions appear in Admin dashboard.

> **Acceptance:** Customer can submit interest with contact + location details; Admin sees a lead queue; no launch dependency on fulfilling out-of-valley shipping automatically.

| **FR-063 Visit Our Nurseries (with YouTube)** | **P0** |
|-----------------------------------------------|--------|

Homepage includes Visit Our Nurseries featuring the three branches **and an embedded YouTube video**.

> **Acceptance:** Branch visuals/details manageable in backend; YouTube embed plays correctly on mobile homepage without breaking layout or critically harming performance; Admin can update video URL.

| **FR-064 Google Review Testimonials** | **P1** |
|---------------------------------------|--------|

Display selected testimonials originating from Google Reviews (content, not merely a link), with attribution.

> **Acceptance:** Source indicated; attribution requirements respected; readable on mobile; content controllable per chosen integration approach.

| **FR-065 Custom Combo Offers** | **P0** |
|--------------------------------|--------|

Admin can create **custom combos** in the backend (e.g. Valentine’s Day combo, indoor combo, seasonal gift sets). Combos may contain various products and support **open/configurable pricing** decided by Admin (fixed combo price and/or discount rules as specified in PRD). Combos are first-class merchandising objects, not only banners.

> **Acceptance:** Admin creates combo with name, media, component products/variants, price model, publish state and placement; storefront displays combo attractively; cart pricing matches configured rules; unavailable components handled clearly (block purchase or show shortage messaging per PRD rules).

## 6.8 Landscaping Services

| **FR-070 Dedicated Landscaping Section** | **P0** |
|------------------------------------------|--------|

Landscaping is a distinct service area, separate from product shopping but within the same brand.

> **Acceptance:** Dedicated landing/section with clear service choices and conversion actions.

| **FR-071 Book a Consultation** | **P0** |
|--------------------------------|--------|

Consultation request with new vs existing project indication.

> **Acceptance:** Form captures contact/project info; appears in backend with status; customer receives acknowledgement.

| **FR-072 Monthly Gardener Service** | **P0** |
|-------------------------------------|--------|

Monthly gardener enquiry/booking option according to final service model.

> **Acceptance:** CTA and form visible; backend distinguishes these leads from one-time consultation requests.

## 6.9 Seasonal Expert-Selected Subscriptions

| **FR-080 Multiple Editable Subscription Plans** | **P1** |
|-------------------------------------------------|--------|

Offer seasonal subscription(s) for customers who prefer expert selection. Admin can create and edit **multiple subscription plans** and their **elements** (name, description, what’s included, cadence, price, media, publish state). A complex membership-tier engine is not required; editable plans are sufficient.

> **Acceptance:** Customer understands expert curation value; Admin can create/edit/unpublish multiple plans without developer help; subscription interest/orders are distinguishable from one-time product orders in backend.

| **FR-081 Seasonal Availability Communication** | **P1** |
|------------------------------------------------|--------|

Seasonal products communicate in-season / out-of-season / coming later; notification interest where supported.

> **Acceptance:** Season status visible while browsing; upcoming availability configurable; notification interest stored against product/variant.

## 6.10 Blog and SEO Content

| **FR-090 Blog / Educational Content Publishing** | **P0** |
|--------------------------------------------------|--------|

Admin creates and manages SEO-oriented articles without developer involvement. This area must be specified and built carefully — content tooling bugs undermine SEO and trust.

> **Acceptance:** Editor supports title, slug, body, images, categories/tags, author/date, meta title/description, social image and publish state; preview works; published URLs are stable and crawlable; media alt text supported.

| **FR-091 SEO Metadata and Indexing Controls** | **P0** |
|-----------------------------------------------|--------|

Editable SEO fields and sensible defaults on core pages. Canonical URLs, sitemap, robots, redirects and no-index for admin/staging are launch requirements.

> **Acceptance:** SEO audit confirms unique crawlable URLs, metadata, canonicals, XML sitemap, robots, redirects and no accidental indexing of private surfaces.

| **FR-092 AI-Based SEO Readiness** | **P0** |
|-----------------------------------|--------|

Beyond classic SEO, the site must be structured so content is useful to modern search experiences that summarize or cite pages (AI Overviews / answer engines). This is **not** an AI chatbot. It means: clear entity-focused pages, strong structured data, factual plant/care content, stable URLs, and blog posts that answer real customer questions in plain language.

> **Acceptance:** Product, LocalBusiness/Organization, Breadcrumb and Article schema present where applicable; key pages have clear H1/question-aligned headings; care content is structured fields not only prose blobs; internal links connect categories, products and educational content; launch SEO checklist includes an AI-search readiness review.

# 7. Simple Inventory Fundamentals

Former “gold-standard multi-location ledger” guidance is **intentionally removed**. Launch inventory follows global simple-commerce benchmarks.

## 7.1 Model

| **Concept**       | **Treatment** |
|-------------------|---------------|
| Product           | Marketing/content entity (e.g. Monstera Deliciosa). |
| Variant / SKU     | Purchasable unit (size, and Color when enabled). Stable SKU. |
| On hand           | Simple integer quantity for that SKU. |
| Reserved          | Quantity committed to active online orders. |
| Available to sell | On hand − reserved (and any tiny safety buffer if configured). |
| Out of Stock      | Available ≤ 0 → automatic storefront state. |

## 7.2 Allowed operations (Admin UI)

- Receive / add stock  
- Record offline sale / remove stock  
- Manual correction (with reason when required)  
- System reservation on order / release on cancel  

## 7.3 Critical rules

- Stock belongs to the SKU/variant, never only to the parent product when variants exist.  
- Out of Stock is derived, not manually contradicted.  
- Reserve stock in the same transaction that creates the order.  
- Keep the Admin UI extremely simple; hide ledger jargon from daily operators.  
- Do not build branch transfers, location bins or WMS workflows for this phase.

# 8. Order Lifecycle and Customer Updates

| **Internal status** | **Customer-facing meaning**                 | **Inventory effect**                                             |
|---------------------|---------------------------------------------|------------------------------------------------------------------|
| Received            | We have received your order.                | Reserve required stock.                                          |
| Confirmed           | Your order has been confirmed.              | Reservation remains active.                                      |
| Preparing           | Your order is being prepared.               | Reservation remains active.                                      |
| Ready / Dispatched  | Your order is ready or has been dispatched. | Fulfill/decrement committed stock according to fulfillment rule. |
| Out for Delivery    | Your order is on the way.                   | No additional stock change.                                      |
| Completed           | Your order has been completed.              | Order closes.                                                    |
| Cancelled           | Your order has been cancelled.              | Release any unfulfilled reservation.                             |

## 8.1 New Order Event

1. Customer submits checkout once.  
2. Server re-validates price, availability, delivery eligibility and coupon rules.  
3. Order and lines are created.  
4. Stock is reserved atomically.  
5. Customer receives Order Received confirmation (email).  
6. Owner/Admin receives immediate new-order email.  
7. Order appears at top of New Orders queue and dashboard.  
8. Later status changes are timestamped and may notify the customer.

# 9. Admin and Backend Experience

The backend is a product for non-technical Admins. Avoid dense enterprise screens and role complexity.

## 9.1 Recommended Main Navigation

| **Module** | **Primary contents** |
|------------|----------------------|
| Dashboard | New orders, exceptions, out of stock, campaigns, leads (landscaping, out-of-valley interest, subscriptions), quick summary. |
| Orders | Queue, details, status workflow, COD, delivery, cancellations, notes. |
| Inventory | Stock by SKU, quick in/out, adjustment history. |
| Products | Products, variants/sizes, optional Color, prices, categories, tags, media, SEO, Product Feed import. |
| Marketing | Full-screen banners, campaigns, featured products, **custom combos**, coupons. |
| Content | Homepage CMS sections/categories, branch content, YouTube URL, testimonials, blog. |
| Landscaping | Consultation and monthly gardener leads. |
| Subscriptions | Multiple plans and elements; interests/orders. |
| Leads | Out-of-valley Express Interest and other non-order enquiries. |
| Customers / Notifications | Availability notification requests; marketing email consents where applicable. |
| Settings | Admin users, delivery rules, email provider connection, defaults. |

## 9.2 Backend Interaction Standards

- Search, filters and common views for operational lists.  
- Human-friendly names with SKU where precision matters.  
- Explicit Save/Publish actions.  
- Warn before destructive actions.  
- Quick actions: Confirm Order, Adjust Stock, Record Offline Sale.  
- Log who changed critical data and when.  
- Product Feed import always offers validate/dry-run before commit.

# 10. Marketing, Homepage and Content Management

## 10.1 Homepage Direction

- Clean green-and-white language with generous spacing.  
- **Full-screen** hero/banner with campaign capability.  
- CMS-controlled category modules and featured collections.  
- Custom combo merchandising (not banners alone).  
- Visit Our Nurseries with photos **and YouTube embed**.  
- Out-of-valley **Express Interest** entry point (not a shipping-guarantee banner).  
- Google Review testimonials.  
- Landscaping and subscription callouts.  
- Selective video; page speed remains a launch criterion.

## 10.2 Banner / Campaign Content Model

| **Field** | **Purpose** |
|-----------|-------------|
| Campaign name | Internal identification. |
| Headline and supporting copy | Customer-facing message. |
| Desktop and mobile media | Optimized for full-screen responsive display. |
| CTA label and destination | Action and link. |
| Placement | Full-screen hero and other supported placements. |
| Start/end time | Optional scheduling. |
| Status | Draft, scheduled, live, ended/unpublished. |

## 10.3 Custom Combo Content Model

| **Field** | **Purpose** |
|-----------|-------------|
| Combo name | e.g. Valentine’s Day Combo. |
| Components | Products/variants included. |
| Pricing | Open/configurable: Admin-set combo price and/or discount relative to components. |
| Media & copy | Customer-facing presentation. |
| Placement | Homepage module, category, product adjacency, dedicated landing. |
| Status / schedule | Draft → live with optional dates. |

# 11. SEO Requirements (including AI-based SEO)

SEO is designed in from the start — including readiness for AI-assisted search surfaces.

## 11.1 Technical SEO

- Crawlable/indexable public content (SSR or equivalent).  
- Clean, stable, human-readable URLs.  
- Editable meta title/description with defaults.  
- Canonical handling for filter/duplicate cases.  
- XML sitemap from publishable content.  
- Robots controls; never index admin/staging/private pages.  
- 301 redirect management.  
- Structured data: Product, Breadcrumb, Organization/LocalBusiness, Article.  
- Image alt text and optimized media.  
- Core Web Vitals–oriented mobile performance.  
- Clear heading hierarchy and semantic markup.  
- Internal linking across categories, products, services and educational content.

## 11.2 Local and Branch SEO

Each nursery branch should have clear, indexable presence when unique information exists. Visit Our Nurseries should link to meaningful location/contact information, not be purely decorative.

## 11.3 Content SEO Workflow

Blog editor makes correct SEO easy by default: slug, metadata, featured image, alt text, tags, internal links. Flag missing titles/duplicate slugs without overwhelming non-technical Admins.

## 11.4 AI-Based SEO Relevance

- Prefer factual, well-structured plant care and category content that answer engines can cite accurately.  
- Use schema and clear entities (product name, botanical name if used, care attributes).  
- Write educational posts around real customer questions (“How often should I water…”) with concise answers near the top.  
- Maintain stable URLs; avoid soft-404s and thin doorway pages.  
- Do **not** auto-generate low-quality AI spam content; if AI assistance is used later for drafting, human edit and factual review remain mandatory.  
- AI chatbot remains out of scope; AI-SEO here means **discoverability and structure**, not conversational AI on-site.

# 12. Non-Functional Requirements and Quality Strategy

## 12.1 Performance

- Mobile performance is a release criterion.  
- Responsive images, modern formats, lazy loading; YouTube embeds must not destroy LCP (facade/lite-embed pattern recommended).  
- Avoid heavy third-party scripts.

## 12.2 Reliability and Bug Reduction

- Shared validation for price, stock, quantities, coupons and status transitions.  
- Atomic transactions for order + reservation.  
- Dev / staging / production separation.  
- Automated tests for highest-risk flows: pricing, cart, checkout, COD, reservation, cancel release, stock adjust, Product Feed import, combo pricing, homepage CMS publish.  
- Monitoring and alerting for checkout/order email failures.  
- Versioned migrations; no manual production DB edits as practice.  
- Section 6.10 (blog/SEO) and combo pricing (FR-065) require extra QA diligence — stakeholder explicitly requires bug-free fundamentals here.

## 12.3 Accessibility and Usability

- Readable type and sufficient contrast.  
- Keyboard-accessible core flows.  
- Clear form labels and errors.  
- Alt text for meaningful images; sensible handling for video.  
- Do not rely on color alone for stock/status.

# 13. Data, Security and Auditability

- TLS/HTTPS everywhere.  
- Server-side / RLS authorization for Admin actions.  
- Secure password hashing via Supabase Auth.  
- Protections against injection, XSS, CSRF and insecure direct object access.  
- Rate limiting on login and public forms.  
- Audit log for order status, stock adjustments, price changes and Product Feed imports.  
- MFA recommended for Admin accounts.  
- Marketing email consent stored distinctly from order contact data.  
- Privacy/retention practices aligned with applicable requirements before launch.

# 14. Reporting and Dashboard

| **Dashboard block** | **Purpose** |
|---------------------|-------------|
| New Orders | Unreviewed orders. |
| Orders Requiring Action | Next-step operational work. |
| Low / Out of Stock | Replenishment signal. |
| Sales / Orders Summary | Basic count and value for period. |
| Active Campaigns / Combos | What is live or scheduled. |
| Landscaping Leads | Consultation and gardener enquiries. |
| Out-of-Valley Interest | Express Interest lead queue. |
| Subscription Interests | Plan interest / subscription orders. |

# 15. Acceptance and Launch Readiness

## 15.1 Minimum Launch Acceptance Gates

- Mobile usability review on agreed devices/browsers.  
- All P0 requirements implemented or formally excepted.  
- Inventory concurrency / oversell tests pass.  
- Order + owner email + customer confirmation + cancel release pass E2E.  
- Admin UAT: product create, price change, stock adjust, banner update, combo create, Product Feed upload, homepage category reorder — without developer help.  
- SEO + AI-SEO checklist passes.  
- Performance targets met on production-like infrastructure.  
- Security review of auth, public forms and critical paths.  
- Backup/restore drill completed.  
- Monitoring live for checkout/order failures.

## 15.2 Suggested UAT Scenarios

1. Mobile customer finds a plant, selects size (and Color if enabled), views similar products, adds to cart, sees accessory add-ons.  
2. Customer optionally enters marketing email, selects COD, places order; owner email arrives; customer confirmation arrives.  
3. Two sessions compete for last unit — only one succeeds.  
4. Admin records offline sale; storefront shows Out of Stock when appropriate.  
5. Admin cancels unfulfilled order; stock returns.  
6. Admin uploads Product Feed updating 50+ SKUs; report shows successes/failures correctly.  
7. Admin publishes full-screen homepage banner and reorders homepage categories.  
8. Admin creates Valentine’s Day combo with open price; customer can purchase; pricing matches rules.  
9. Customer submits out-of-valley Express Interest; lead appears on dashboard.  
10. Homepage Visit Our Nurseries YouTube embed works on mobile.  
11. Customer requests availability notification on Coming Soon product.  
12. Customer submits landscaping consultation; lead distinguishable in backend.  
13. Admin creates a second subscription plan and edits its elements.  
14. Content Admin publishes SEO blog post with metadata, schema and clean URL.

# 16. Open Business Decisions

| **Decision** | **What must be confirmed** |
|--------------|----------------------------|
| Shipping rules | Areas served, rates, product eligibility, delivery time expectations. |
| Order notification channels | Email is baseline; SMS/WhatsApp for launch or later. |
| Combo pricing rules | Exact allowed models (fixed combo price vs % off components vs either). |
| Seasonal subscription commercial model | Cadence, pricing, pause/cancel, whether payment beyond COD interest-capture is needed. |
| Landscaping workflow | Required fields; calendar integration or lead-only at launch. |
| Offline sales capture | Manual quick entry vs future POS import. |
| Online payments | Any gateway beyond COD. |
| Tax/invoice rules | Invoice fields and statutory requirements. |
| Google Review method | API/widget/curation that satisfies attribution rules. |
| Product Feed image strategy | URL references vs separate media upload pipeline for bulk images. |

# Appendix A. Requirement Summary Matrix

| **ID** | **Requirement** | **Priority** |
|--------|-----------------|--------------|
| FR-001 | Mobile-first responsive experience | P0 |
| FR-002 | Green/white distinctive design | P0 |
| FR-003 | Navigation/search/discovery + CMS categories | P0 |
| FR-010 | Categories/subcategories | P0 |
| FR-011 | Variants/sizes/prices | P0 |
| FR-011A | Optional Color attribute | P0 |
| FR-012 | Product photos/video | P0 |
| FR-013 | Simple descriptions/care | P0 |
| FR-014 | Product status tags / Out of Stock | P0 |
| FR-015 | Availability notification | P1 |
| FR-016 | Similar product recommendations | P0 |
| FR-017 | Product Feed sheet upload | P0 |
| FR-020 | Cart/checkout | P0 |
| FR-020A | Optional marketing email at checkout | P0 |
| FR-021 | Add-on recommendations | P0 |
| FR-022 | Cash on Delivery | P0 |
| FR-023 | Coupons/offers | P1 |
| FR-024 | Delivery rules + out-of-valley interest | P0 |
| FR-030 | Order + owner email | P0 |
| FR-031 | Order status workflow | P0 |
| FR-032 | Customer updates | P0 |
| FR-033 | Cancellation/inventory release | P0 |
| FR-040 | Simple catalogue inventory | P0 |
| FR-041 | Manual stock adjustments | P0 |
| FR-042 | Reservations/oversell prevention | P0 |
| FR-043 | Out of Stock visibility | P0 |
| FR-050 | Admin auth (Supabase) | P0 |
| FR-051 | Single Admin privilege model | P0 |
| FR-052 | Dashboard (incl. interest leads) | P0 |
| FR-053 | Non-technical admin usability | P0 |
| FR-060 | Homepage CMS | P0 |
| FR-061 | Full-screen homepage banner | P0 |
| FR-062 | Out-of-valley Express Interest | P0 |
| FR-063 | Nurseries section + YouTube | P0 |
| FR-064 | Google Review testimonials | P1 |
| FR-065 | Custom combo offers (open price) | P0 |
| FR-070 | Landscaping section | P0 |
| FR-071 | Consultation new/existing | P0 |
| FR-072 | Monthly gardener | P0 |
| FR-080 | Multiple editable subscriptions | P1 |
| FR-081 | Seasonal availability | P1 |
| FR-090 | Blog publishing | P0 |
| FR-091 | SEO metadata/indexing | P0 |
| FR-092 | AI-based SEO readiness | P0 |

# Appendix B. Recommended Phase Boundary

Launch focuses on P0 fundamentals: mobile experience, catalog (incl. Color + Product Feed), similar products, cart/checkout/COD, optional marketing email, simple inventory, orders/email, single-Admin backend, homepage CMS (full-screen banner, categories, YouTube nurseries), custom combos, out-of-valley Express Interest, landscaping leads and SEO including AI-search readiness.

P1 items (richer coupons, availability notifications, Google Reviews sync, multiple subscription plans) may ship in the first release if capacity allows, but must not weaken P0 order/inventory/CMS quality.

AI Plant Assistant remains Phase 2. Multi-branch inventory and multi-role RBAC remain explicitly out of scope.

**END OF DOCUMENT**
