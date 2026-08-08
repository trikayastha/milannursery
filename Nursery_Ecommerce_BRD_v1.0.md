# Business Requirements Document

> **SUPERSEDED.** This v1.0 draft is retained for history only.  
> **Use instead:** [`Nursery_Ecommerce_BRD_v1.1.md`](./Nursery_Ecommerce_BRD_v1.1.md) and the build contract [`Nursery_Ecommerce_PRD_v1.0.md`](./Nursery_Ecommerce_PRD_v1.0.md).  
> Do not implement from this file — inventory, roles, out-of-valley, combos and several other decisions changed in v1.1.

## Mobile-First Nursery E-Commerce Website & Operations Platform

**Version:** 1.0  
**Status:** Draft for planning, design and development  
**Basis:** Stakeholder discussion notes and clarified business requirements

> **Product vision**
>
> A modern, highly usable and visually distinctive nursery shopping experience that makes buying plants simple for customers and makes daily operations simple for non-technical staff. The website should feel premium and contemporary without becoming complicated.

**Core principle**

**Simple to use. Difficult to break. Easy to manage.**

# Document Control

| **Item**         | **Detail**                                                                                                               |
|------------------|--------------------------------------------------------------------------------------------------------------------------|
| Document         | Business Requirements Document (BRD)                                                                                     |
| Product          | Nursery E-Commerce Website & Operations Platform                                                                         |
| Version          | 1.0                                                                                                                      |
| Status           | Draft                                                                                                                    |
| Primary delivery | Responsive customer website + secure admin/backend                                                                       |
| Primary channel  | Mobile-first web experience                                                                                              |
| AI integration   | Explicitly out of scope for this phase                                                                                   |
| Technical stack  | To be selected during solution design; BRD remains technology-agnostic except where reliability principles are specified |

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

7. Gold-Standard Inventory Management

8. Order Lifecycle and Customer Updates

9. Admin and Backend Experience

10. Marketing, Homepage and Content Management

11. SEO Requirements

12. Non-Functional Requirements and Quality Strategy

13. Data, Security and Auditability

14. Reporting and Dashboard

15. Acceptance and Launch Readiness

16. Open Business Decisions

Appendix A. Requirement Summary Matrix

# 1. Executive Summary

The proposed solution is a mobile-first e-commerce website and operational backend for a nursery business. It must allow customers to discover plants and related products, understand availability, purchase with minimal friction, receive clear order updates, and engage with additional services such as landscaping and seasonal expert-selected subscriptions. At the same time, the backend must give the owner and staff a clean, non-technical interface for managing products, prices, size variants, inventory, orders, banners, promotions, content, branches and customer-facing status updates.

User friendliness is the dominant product requirement. The platform should be visually clean, predominantly green and white, with generous white space, strong imagery and selective video. It should not look like a generic template-based nursery website. The interface should feel calm, modern, trustworthy and easy to understand, especially on mobile.

Operational reliability is equally important. Inventory and order management must be designed correctly from the beginning so that stock levels, offline sales, reservations, cancellations and branch movements do not become a source of frequent manual errors. The implementation should favor a simple, robust architecture with strong validation, audit trails and automated testing rather than unnecessary complexity.

> **Most important launch outcomes**
>
> 1) excellent mobile usability, 2) trustworthy inventory, 3) simple order flow from receipt to completion, 4) smooth backend for non-technical users, 5) flexible catalog and marketing control, 6) strong SEO foundations at launch, and 7) a distinctive modern visual experience.

# 2. Business Objectives and Success Criteria

## 2.1 Business Objectives

- Increase online sales of plants and related products through a clear, confidence-building shopping journey.

- Increase average order value through contextual add-on recommendations such as soil, fertilizer, pots and related accessories during cart and checkout.

- Reduce stock errors by creating a reliable inventory system that reflects physical stock, reservations and offline movements.

- Give the owner immediate visibility into every new order and give staff an obvious workflow for processing each order to completion.

- Enable marketing staff to run campaigns, offers, combo offers, seasonal promotions and homepage banners without developer involvement.

- Create a strong SEO-ready foundation so organic discovery is supported from the first release, not retrofitted later.

- Promote the physical nursery branches, out-of-valley shipping, landscaping services and seasonal subscription offering as meaningful revenue channels.

## 2.2 Product Success Criteria

| **Area**           | **Launch success definition**                                                                                                                       |
|--------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Mobile experience  | All core shopping and order tasks are easy to complete on common mobile screen sizes without zooming, horizontal scrolling or confusing navigation. |
| Inventory accuracy | Online availability is derived from controlled inventory transactions and reservations rather than ad hoc manual overwrites.                        |
| Order visibility   | Owner receives a new-order email promptly; backend clearly highlights new orders; customer can understand current order status.                     |
| Backend usability  | A trained non-technical user can manage normal daily operations without touching code or database tools.                                            |
| Marketing control  | Authorized staff can change banners, offers, product groupings and campaign content from the backend.                                               |
| SEO readiness      | Technical SEO, metadata controls, indexable content structure, performance and structured data foundations are in place before launch.              |
| Reliability        | Critical flows have automated tests, staging validation and production monitoring; inventory transactions are atomic and auditable.                 |

# 3. Scope

## 3.1 In Scope

- Responsive, mobile-first customer website.

- Product catalog with categories, subcategories, tags, variants/sizes, pricing, photos and product-level video support.

- Search, browsing, filters and sorting appropriate to the product catalog.

- Cart, checkout, cash on delivery, coupons/discounts, add-on recommendations and delivery/shipping rules.

- Order creation, owner email notification, staff order management and customer-facing order status.

- Branch-aware inventory tracking with offline adjustments, reservations, stock movement history and audit trail.

- Secure backend authentication, role-based access and operational dashboard.

- Homepage content management, campaign banners, offer banners, combo offers, nursery branch showcase and out-of-valley shipment banner.

- Landscaping section with consultation booking, new/existing project selection and monthly gardener service option.

- Seasonal subscription offering where customers delegate seasonal selection to nursery experts.

- Google Review testimonials displayed on the website with appropriate source attribution.

- Blog and SEO content management plus technical SEO readiness.

- Customer notifications for product availability when a seasonal or upcoming product becomes available.

## 3.2 Out of Scope for This Phase

- AI chatbot, AI plant assistant or other AI integration.

- A native iOS or Android application. The website itself must provide an excellent mobile experience.

- Complex enterprise microservices or operational tooling that does not materially improve the launch experience.

- Online payment gateways unless separately approved. Cash on Delivery is the confirmed baseline payment method.

# 4. Users and Experience Principles

## 4.1 Primary Customer Profile

The current customer base is understood to be predominantly women over 30, including many homemakers. This should inform the experience through clarity, confidence, readable content, straightforward navigation, helpful visual cues and low-friction shopping. It should not lead to stereotyped visual treatment or assumptions about technical ability. The site should be comfortable for any customer while being especially easy for people who want a guided, reassuring purchase experience.

## 4.2 Internal Users

| **User**                  | **Primary needs**                                                                                           |
|---------------------------|-------------------------------------------------------------------------------------------------------------|
| Owner / Super Admin       | Immediate order visibility, dashboard, permissions, business overview, auditability and full control.       |
| Order / Operations Staff  | Simple queue of new orders, status changes, customer details, delivery information and completion workflow. |
| Inventory Staff           | Fast stock receiving, offline deductions, transfers, adjustments, low-stock review and reconciliation.      |
| Marketing / Content Staff | Banners, campaigns, coupons, combo offers, homepage sections, blog, SEO metadata and featured products.     |

## 4.3 Experience Principles

- Mobile first: design the smallest screen first, then scale up.

- One obvious next action: avoid screens with competing primary actions.

- Plain language: product and backend labels should be understandable without training in technical terminology.

- Visual calm: green and white foundation, ample white space, strong photography and selective motion/video.

- Progressive disclosure: show essential information first and advanced options only when needed.

- Consistency: the same statuses, terminology and interaction patterns should be used across customer and admin experiences.

- Error prevention over error correction: use controlled inputs, validation, confirmations for destructive actions and sensible defaults.

# 5. Solution Overview

The solution should be designed as two connected experiences: a customer-facing commerce website and a secure admin/backend. Both should rely on the same source of truth for products, variants, inventory, orders, promotions and content. The backend is not a secondary concern; it is a core product because daily reliability depends on staff being able to use it correctly.

> **Architecture recommendation**
>
> Prefer a mature, modular application architecture with a relational transactional database rather than unnecessary microservices. For inventory and orders, a database with strong transaction support such as PostgreSQL is recommended. The key requirement is not a specific framework; it is one authoritative data model, atomic inventory/order updates, clear APIs, strong validation, audit logging, automated tests and separate development/staging/production environments.

# 6. Functional Requirements

## 6.1 Mobile, Navigation and Visual Experience

| **FR-001 Mobile-First Responsive Experience** | **P0** |
|-----------------------------------------------|--------|

All customer-facing pages and critical actions must be designed primarily for mobile and remain fully usable on tablet and desktop. Touch targets, typography, navigation, forms, product cards, media and checkout must be optimized for smaller screens.

> **Acceptance:** No horizontal scrolling on supported devices; primary actions are comfortably tappable; cart and checkout are fully completable on mobile; responsive QA passes agreed device/browser matrix.

| **FR-002 Distinctive Green and White Visual System** | **P0** |
|------------------------------------------------------|--------|

The website must use a clean green-and-white visual direction with generous white space, premium imagery and restrained interface elements. It should avoid the appearance of a generic template or cluttered traditional e-commerce site.

> **Acceptance:** Approved design system defines colors, spacing, typography, buttons, cards and media behavior; homepage and product pages pass stakeholder design review on mobile and desktop.

| **FR-003 Simple Navigation, Search and Product Discovery** | **P0** |
|------------------------------------------------------------|--------|

Customers must be able to move from homepage to relevant products quickly using clear navigation, category/subcategory browsing, search, filters and sorting.

> **Acceptance:** Representative customers can find a requested product/category in a short usability test without assistance; filters behave consistently on mobile.

## 6.2 Product Catalog and Product Detail

| **FR-010 Configurable Categories and Subcategories** | **P0** |
|------------------------------------------------------|--------|

The product taxonomy must be fully manageable in the backend. Seasonal is one category or classification within a broader product hierarchy, not the organizing principle for the entire catalog. The system must support multiple categories and subcategories as the business evolves.

> **Acceptance:** Authorized staff can create, rename, reorder, nest, publish/unpublish and assign products to categories without developer support.

| **FR-011 Product Variants, Sizes and Price Management** | **P0** |
|---------------------------------------------------------|--------|

Each product may have one or more size/variant options. Price and inventory must align to the exact purchasable variant. Authorized users must be able to change prices cleanly from the backend.

> **Acceptance:** Customer cannot select an unavailable size; every purchasable option maps to a unique variant/SKU; price changes appear consistently in listing, product page, cart and checkout.

| **FR-012 Product Photos and Video** | **P0** |
|-------------------------------------|--------|

Each product detail page must support multiple images and one or more product videos. Media must load efficiently and video must not make the mobile page heavy or difficult to use.

> **Acceptance:** Admin can add, order and remove images/videos; customer can view video within the product page; lazy loading and optimized delivery preserve page performance.

| **FR-013 Clear Product Description and Care Information** | **P0** |
|-----------------------------------------------------------|--------|

Product descriptions should be concise and understandable to a normal customer, with structured practical information such as size/variant, basic care, light/watering guidance and temperature information where relevant.

> **Acceptance:** No technical knowledge is required to understand the key purchase and care information; fields are manageable from the backend.

| **FR-014 Product Status and Merchandising Tags** | **P0** |
|--------------------------------------------------|--------|

Product cards and product pages must support clear tags such as Seasonal, Coming in a Few Months, Off Season and Out of Stock. Stock-derived tags must come from the inventory system where possible so merchandising cannot contradict actual availability.

> **Acceptance:** Out of Stock is automatically derived from available-to-sell quantity; scheduled/upcoming tags are configurable; tags render consistently in listing and detail views.

| **FR-015 Availability Notification** | **P1** |
|--------------------------------------|--------|

Customers should be able to request a notification when an out-of-season, coming-soon or out-of-stock product becomes available.

> **Acceptance:** Customer can submit contact information against a product/variant; staff can view subscriptions; notification can be triggered when status/availability changes according to configured rules.

## 6.3 Cart, Checkout and Sales Conversion

| **FR-020 Cart and Checkout** | **P0** |
|------------------------------|--------|

The cart and checkout must be short, clear and mobile friendly, with guest checkout as the default path unless account creation is later approved as necessary.

> **Acceptance:** Customer can complete checkout without mandatory account creation; validation messages are clear; order summary remains visible before submission.

| **FR-021 Contextual Add-On Recommendations** | **P0** |
|----------------------------------------------|--------|

Cart and checkout must recommend relevant additional items such as soil, fertilizer, pots and related accessories to increase order value. Recommendations should be useful and easy to add without disrupting checkout.

> **Acceptance:** Relevant add-ons can be configured by product/category; one-tap add works from mobile cart/checkout; unavailable items are never recommended as purchasable.

| **FR-022 Cash on Delivery** | **P0** |
|-----------------------------|--------|

Cash on Delivery must be available as a baseline payment method with clear order confirmation and fulfillment handling.

> **Acceptance:** COD appears correctly for eligible orders; selected payment method is stored with the order; backend and customer confirmation show COD clearly.

| **FR-023 Coupons and Limited-Time Offers** | **P1** |
|--------------------------------------------|--------|

Authorized staff must be able to create coupon codes and promotions, including percentage or fixed discounts, validity windows and limited-time offers.

> **Acceptance:** Admin can configure code, discount type/value, validity, applicability and status; checkout validates rules reliably; expired/invalid offers display clear messages.

| **FR-024 Delivery and Out-of-Valley Eligibility** | **P0** |
|---------------------------------------------------|--------|

The checkout must support configurable delivery zones/rules so the business can differentiate local delivery and eligible out-of-valley shipments.

> **Acceptance:** Admin can manage shipping/delivery eligibility and rules; checkout blocks invalid combinations with a clear explanation; homepage banner can link to shipping information.

## 6.4 Orders and Customer Status

| **FR-030 Order Creation and Immediate Owner Email** | **P0** |
|-----------------------------------------------------|--------|

When an order is successfully submitted, the order must be saved once, inventory must be reserved, the admin order queue must update, and the owner must receive an email notification promptly.

> **Acceptance:** No duplicate order is created from refresh/retry; owner email contains order number, customer, amount, items and delivery summary; order appears in New/Received queue immediately.

| **FR-031 Simple Order Status Workflow** | **P0** |
|-----------------------------------------|--------|

The backend must use a clear, controlled status flow from order receipt to completion. Customer-facing wording must match the operational meaning of the status.

> **Acceptance:** Only valid status transitions are allowed; every change is timestamped; customer can understand current state without staff explanation.

| **FR-032 Customer Order Updates** | **P0** |
|-----------------------------------|--------|

The customer must receive clear updates when the order is received and as it progresses toward completion. Baseline communication should support email, with additional channels able to be added later without redesigning the order model.

> **Acceptance:** Order Received confirmation is sent; subsequent configured status changes can trigger customer notifications; messages use plain language and correct order data.

| **FR-033 Order Editing, Cancellation and Inventory Release** | **P0** |
|--------------------------------------------------------------|--------|

Authorized staff must be able to manage legitimate corrections/cancellations without corrupting stock. Any quantity or status change affecting inventory must create the corresponding inventory transaction.

> **Acceptance:** Cancelled/unfulfilled reserved units return to available stock correctly; changes are audit logged; order totals cannot silently diverge from line items.

## 6.5 Inventory and Stock Operations

| **FR-040 Variant-Level, Location-Aware Inventory** | **P0** |
|----------------------------------------------------|--------|

Inventory must be tracked at the exact SKU/variant level and, where physical stock is held across the three nursery branches or other fulfillment locations, by location.

> **Acceptance:** Each stock item is uniquely identifiable by SKU and location; available quantity is not stored as a free-text value; branch-level stock can be reported and reconciled.

| **FR-041 Inventory Ledger and Stock Movements** | **P0** |
|-------------------------------------------------|--------|

All stock changes must be recorded as stock movements such as receiving, offline sale, online reservation, fulfillment, cancellation release, return, adjustment, damage/write-off and branch transfer. Direct silent overwriting of quantities should be avoided.

> **Acceptance:** Every quantity change has type, amount, timestamp, user/system actor and reference; history can reconstruct how current stock was reached.

| **FR-042 Offline Sales and Manual Adjustments** | **P0** |
|-------------------------------------------------|--------|

Because products may leave inventory outside the online website, staff need a fast and controlled way to record offline sales and approved corrections.

> **Acceptance:** Quick adjustment workflow works well on mobile/tablet backend; reason is mandatory for non-sale corrections; user and time are logged.

| **FR-043 Reservations and Overselling Prevention** | **P0** |
|----------------------------------------------------|--------|

Submitting a valid order should reserve the required stock atomically so two customers cannot purchase the same last unit. Available-to-sell must account for active reservations.

> **Acceptance:** Concurrent checkout test cannot oversell the same SKU; reservation is released on cancellation/expiry according to rules; negative available stock is blocked except by privileged corrective workflow.

| **FR-044 Low Stock, Out of Stock and Replenishment Visibility** | **P0** |
|-----------------------------------------------------------------|--------|

Admin users must see low-stock and out-of-stock items clearly, with configurable thresholds and incoming stock visibility when used.

> **Acceptance:** Dashboard shows exceptions; threshold can be set by SKU/category or default; out-of-stock customer state updates from inventory automatically.

| **FR-045 Branch Transfers and Reconciliation** | **P1** |
|------------------------------------------------|--------|

If stock moves among the three nurseries, the system should record transfer-out and transfer-in activity rather than manual subtraction/addition with no link. Periodic physical reconciliation must be supported.

> **Acceptance:** A transfer has source, destination, quantities and status; reconciliation produces adjustment records rather than deleting history.

## 6.6 Admin, Authentication and Dashboard

| **FR-050 Secure Backend Authentication** | **P0** |
|------------------------------------------|--------|

The admin/backend must require authenticated access. Roles and permissions should ensure staff only see or change what they need.

> **Acceptance:** Secure password policy and reset flow exist; sessions expire appropriately; role checks are enforced server-side; owner/super-admin role has full administrative control.

| **FR-051 Role-Based Permissions** | **P0** |
|-----------------------------------|--------|

At minimum, the system should be able to distinguish owner/super-admin, order operations, inventory and marketing/content responsibilities, even if one person holds multiple roles.

> **Acceptance:** Permissions can be assigned without code changes; unauthorized users cannot access protected actions by URL or API.

| **FR-052 Operational Dashboard** | **P0** |
|----------------------------------|--------|

The backend must provide a concise dashboard showing the business items that require attention rather than overwhelming users with analytics.

> **Acceptance:** Dashboard includes new orders, orders requiring action, low/out-of-stock items, recent inventory exceptions, current campaigns and key sales/order summary for selected period.

| **FR-053 Admin Usability for Non-Technical Staff** | **P0** |
|----------------------------------------------------|--------|

Common backend actions must use plain labels, sensible defaults, guided forms and clear success/error feedback.

> **Acceptance:** A trained non-technical staff member can create a product, change a price, adjust stock, process an order and update a banner without developer assistance.

## 6.7 Homepage, Campaigns and Marketing

| **FR-060 Homepage Content Management** | **P0** |
|----------------------------------------|--------|

The homepage must be composed of manageable sections rather than hard-coded content. Authorized users should control banners, featured products/categories, offers, branch content, reviews and campaign modules.

> **Acceptance:** Content can be edited, previewed, scheduled/published and reordered where appropriate without deployment.

| **FR-061 Campaign and Banner Management** | **P0** |
|-------------------------------------------|--------|

Backend users must be able to create and manage multiple banners for campaigns, offers, combo offers and informational messages.

> **Acceptance:** Banner supports desktop/mobile media, title, copy, CTA link, publish state and optional active date range; expired banners stop displaying automatically when scheduled.

| **FR-062 Out-of-Valley Shipment Banner** | **P0** |
|------------------------------------------|--------|

The homepage must include a dedicated banner communicating out-of-valley shipment availability, linked to relevant delivery information or eligible products.

> **Acceptance:** Banner is manageable through the same campaign system and displays correctly on mobile.

| **FR-063 Visit Our Nurseries Section** | **P0** |
|----------------------------------------|--------|

The homepage must include a Visit Our Nurseries section featuring photographs of the three nursery branches.

> **Acceptance:** Three branch cards/visuals can be managed in backend; each can include branch name, image and appropriate location/contact details when supplied.

| **FR-064 Google Review Testimonials** | **P1** |
|---------------------------------------|--------|

The site should display selected testimonials originating from Google Reviews. This means showing customer review content, not merely linking to Google Reviews.

> **Acceptance:** Review component clearly indicates Google as the source and follows applicable attribution/display requirements; content is readable on mobile and can be controlled or synchronized according to the chosen integration approach.

| **FR-065 Combo Offers and Merchandising Collections** | **P1** |
|-------------------------------------------------------|--------|

Marketing users should be able to create combo offers and curated product groupings, including indoor combos or campaign-specific bundles, and surface them attractively across the site.

> **Acceptance:** Bundle/collection can be created and promoted from backend; pricing/discount rules remain consistent in cart; unavailable components are handled clearly.

## 6.8 Landscaping Services

| **FR-070 Dedicated Landscaping Section** | **P0** |
|------------------------------------------|--------|

Landscaping must be a distinct service area in the website, visually and navigationally separate from normal product shopping while remaining within the same brand experience.

> **Acceptance:** Landscaping has a dedicated landing page/section with clear service choices and conversion actions.

| **FR-071 Book a Consultation** | **P0** |
|--------------------------------|--------|

Customers must be able to submit a consultation request and indicate whether the request relates to a new project or an existing project.

> **Acceptance:** Form captures essential contact/project information, project type and notes; submission appears in backend with status and is acknowledged to customer.

| **FR-072 Monthly Gardener Service** | **P0** |
|-------------------------------------|--------|

The landscaping/service area must include a monthly gardener option that customers can enquire about or book according to the final service model.

> **Acceptance:** Monthly gardener CTA and form/service option are visible; backend can distinguish these leads from one-time landscaping consultation requests.

## 6.9 Seasonal Expert-Selected Subscription

| **FR-080 Seasonal Subscription Concept** | **P1** |
|------------------------------------------|--------|

The site should offer a seasonal subscription for flower/plant enthusiasts who prefer to delegate the selection decision to nursery experts. The value proposition is convenience and expert curation: the customer does not need to decide exactly what to buy each season.

> **Acceptance:** Customer understands that appropriate in-season selections will be chosen by experts; package/cadence information is configurable; subscription interest/order data is captured separately from one-time product orders as appropriate.

| **FR-081 Seasonal Availability Communication** | **P1** |
|------------------------------------------------|--------|

Seasonal products should clearly communicate whether they are currently in season, out of season or expected later, and customers should be able to request notification where supported.

> **Acceptance:** Season status is visible at browsing level; upcoming availability can be configured; notification interest is stored against relevant product/variant.

## 6.10 Blog and SEO Content

| **FR-090 Blog / Educational Content Publishing** | **P0** |
|--------------------------------------------------|--------|

Authorized staff must be able to create and manage SEO-oriented articles and educational content without developer involvement.

> **Acceptance:** Editor supports title, slug, body, images, categories/tags, author/date, meta title/description, social image and publish state.

| **FR-091 SEO Metadata and Indexing Controls** | **P0** |
|-----------------------------------------------|--------|

Core pages must expose editable SEO fields and sensible defaults. Indexation controls, canonical URLs, sitemap generation and redirect handling must be part of the launch design.

> **Acceptance:** SEO audit confirms unique crawlable URLs, metadata controls, canonical behavior, XML sitemap, robots handling, redirects and no accidental indexing of admin/staging/private pages.

# 7. Gold-Standard Inventory Management

Inventory is the operational area where a simple-looking interface must sit on top of a disciplined data model. The best approach is to treat inventory as a transaction ledger, not as a single editable number. Staff can still see and change stock easily, but every change should become a traceable movement behind the scenes.

## 7.1 Recommended Inventory Model

| **Concept**       | **Recommended treatment**                                                                                        |
|-------------------|------------------------------------------------------------------------------------------------------------------|
| Product           | Marketing/content entity. Example: Monstera Deliciosa.                                                           |
| Variant / SKU     | Exact purchasable unit. Example: Monstera Deliciosa, Medium, 10-inch pot. Every size/variant gets a stable SKU.  |
| Location          | Physical inventory location such as Nursery Branch 1, Branch 2, Branch 3, warehouse or future fulfillment point. |
| On hand           | Physical quantity believed to be present at a location.                                                          |
| Reserved          | Quantity committed to active online orders but not yet fulfilled.                                                |
| Available to sell | On hand minus active reservations and any configured safety buffer.                                              |
| Incoming          | Expected stock not yet physically received. Kept separate from available stock.                                  |
| Stock movement    | Immutable business event that changes stock, with reason, actor, timestamp and reference.                        |

## 7.2 Stock Movement Types

- Receive stock / opening balance

- Online order reservation

- Reservation release

- Order fulfillment / dispatch

- Offline sale

- Customer return

- Damage, loss or write-off

- Manual correction with mandatory reason

- Branch transfer out / branch transfer in

- Physical stocktake reconciliation adjustment

## 7.3 Why This Is the Recommended Approach

A ledger-based model prevents the most common inventory failure: staff repeatedly replacing one stock number with another and losing the history of why it changed. It also allows the business to answer practical questions such as how much stock is physically present, how much is already committed to online orders, how many units left through offline sales, which branch holds the stock, and who made a correction. This model is also ready for future POS integration because offline sales can later be imported or synchronized as the same type of stock movement.

## 7.4 Critical Inventory Rules

- Never use product-level stock when the customer purchases a specific size or variant. Stock belongs to the SKU/variant.

- Do not let normal users silently overwrite stock. A correction must create an adjustment transaction with a reason.

- Reserve stock within the same database transaction that creates the order so concurrent orders cannot oversell.

- Derive Out of Stock from available-to-sell quantity, not from a manually maintained visual tag.

- Separate On Hand, Reserved, Available and Incoming. Do not combine them into one ambiguous number.

- Track stock by location if branches hold separate physical quantities.

- Every stock movement must be auditable by time, user/system actor, reference and reason.

- Support stocktake/reconciliation so physical counts can be compared with system counts and differences resolved transparently.

- Back up the inventory/order database automatically and test restoration procedures before launch.

> **Recommended implementation decision**
>
> Use a relational transactional database for the inventory/order source of truth. The UI can remain extremely simple, but the underlying stock reservation and movement logic should use atomic database transactions, row-level protection/concurrency handling and an immutable audit trail. This is the strongest way to keep bugs and stock mismatches low without making the user experience complicated.

# 8. Order Lifecycle and Customer Updates

A controlled status model should drive both backend work and customer communication. Staff should not type arbitrary status text. The initial recommended lifecycle is below and can be refined to match actual operations.

| **Internal status** | **Customer-facing meaning**                 | **Inventory effect**                                             |
|---------------------|---------------------------------------------|------------------------------------------------------------------|
| Received            | We have received your order.                | Reserve required stock.                                          |
| Confirmed           | Your order has been confirmed.              | Reservation remains active.                                      |
| Preparing           | Your order is being prepared.               | Reservation remains active.                                      |
| Ready / Dispatched  | Your order is ready or has been dispatched. | Fulfill/decrement committed stock according to fulfillment rule. |
| Out for Delivery    | Your order is on the way.                   | No additional stock change.                                      |
| Completed           | Your order has been completed.              | Order closes.                                                    |
| Cancelled           | Your order has been cancelled.              | Release any unfulfilled reservation.                             |

The exact labels should be confirmed with operations before build. The key requirement is that the statuses have defined meanings, allowed transitions and inventory consequences. Customer messages should use friendly language and should not expose internal jargon.

## 8.1 New Order Event

1.  Customer submits checkout once.

2.  Server validates price, availability, delivery eligibility and coupon rules again.

3.  Order and order lines are created.

4.  Required stock is reserved atomically.

5.  Customer receives Order Received confirmation.

6.  Owner receives immediate new-order email.

7.  Order appears at the top of the backend New Orders queue and dashboard.

8.  Every subsequent status change is timestamped and optionally triggers a customer update according to configuration.

# 9. Admin and Backend Experience

The backend must be treated as a product for non-technical operators. It should avoid dense enterprise-style screens, database terminology and hidden dependencies. A user should always know what can be changed, what will happen after saving, and whether an action succeeded.

## 9.1 Recommended Main Navigation

| **Module**                | **Primary contents**                                                                                        |
|---------------------------|-------------------------------------------------------------------------------------------------------------|
| Dashboard                 | New orders, order exceptions, low stock, out of stock, campaign status, quick sales/order summary.          |
| Orders                    | Order queue, details, status workflow, customer/delivery details, cancellations and notes.                  |
| Inventory                 | Stock by SKU/location, receive stock, offline sale, adjustments, transfers, stocktake and movement history. |
| Products                  | Products, variants/sizes, prices, categories, tags, media, descriptions and SEO fields.                     |
| Marketing                 | Banners, campaigns, featured products, combo offers, coupons and scheduled promotions.                      |
| Content                   | Homepage sections, branch content, testimonials, blog and general pages.                                    |
| Landscaping               | Consultation leads, new/existing projects and monthly gardener enquiries.                                   |
| Subscriptions             | Seasonal subscription plans/interests/orders as finalized.                                                  |
| Customers / Notifications | Availability notification requests and customer order communication history where appropriate.              |
| Settings                  | Users, roles, delivery rules, defaults, email settings and controlled system configuration.                 |

## 9.2 Backend Interaction Standards

- Use search, filters and saved/common views for operational lists.

- Show human-friendly product names together with SKU where precision matters.

- Use explicit Save/Publish actions and status indicators.

- Warn before destructive actions and explain consequences.

- Do not allow a marketing user to accidentally change inventory unless permission is granted.

- Provide quick actions for common operations such as Confirm Order, Receive Stock and Record Offline Sale.

- Keep advanced settings out of the normal daily workflow.

- Record who changed important business data and when.

# 10. Marketing, Homepage and Content Management

The marketing system should be flexible enough to support changing business priorities without requiring code changes. Banners and modules should be reusable content types with scheduling and clear mobile behavior.

## 10.1 Homepage Direction

- Clean green-and-white visual language with generous spacing.

- Strong hero/banner area with campaign capability.

- Featured products/categories or curated collections without overcrowding.

- Out-of-valley shipment banner.

- Visit Our Nurseries section using photos of the three branches.

- Google Review testimonial section.

- Landscaping callout.

- Seasonal subscription callout where appropriate.

- Video can be used selectively where it improves storytelling, but page speed must remain a launch criterion.

## 10.2 Banner / Campaign Content Model

| **Field**                    | **Purpose**                                                                           |
|------------------------------|---------------------------------------------------------------------------------------|
| Campaign name                | Internal identification.                                                              |
| Headline and supporting copy | Customer-facing message.                                                              |
| Desktop and mobile media     | Optimized image/video variants for responsive display.                                |
| CTA label and destination    | Action and link.                                                                      |
| Placement                    | Hero, homepage section, category, promo strip or other supported placement.           |
| Start/end time               | Optional scheduling for campaigns and limited-time offers.                            |
| Audience / applicability     | Optional future targeting without making launch dependent on complex personalization. |
| Status                       | Draft, scheduled, live, ended/unpublished.                                            |

# 11. SEO Requirements

SEO must be designed into the website during this phase. The goal is to avoid launching a visually strong site that later requires structural rebuilding to become discoverable. SEO requirements affect information architecture, URLs, page templates, performance, metadata and content tooling.

## 11.1 Technical SEO

- Server-rendered or otherwise reliably crawlable/indexable public content.

- Clean, stable, human-readable URLs for products, categories, services and blog content.

- Editable meta title and meta description with sensible template defaults.

- Canonical URL handling for duplicate/filter scenarios.

- XML sitemap generated from publishable public content.

- Robots controls and strict prevention of indexing staging, admin and private pages.

- 301 redirect management when URLs change.

- Structured data appropriate to page type, including Product, Breadcrumb, Organization/LocalBusiness and article/blog schema where applicable.

- Image alt text fields and optimized media delivery.

- Fast Core Web Vitals oriented implementation, especially on mobile.

- Clear heading hierarchy and accessible semantic markup.

- Internal linking across categories, products, services and relevant educational content.

## 11.2 Local and Branch SEO

Each nursery branch should have a clear, indexable presence when sufficient unique branch information is available, including branch name, location/contact information, imagery and relevant local structured data. The homepage Visit Our Nurseries area should link to branch detail or contact/location information rather than being purely decorative.

## 11.3 Content SEO Workflow

The blog/content editor should make correct SEO behavior easy by default. Editors should be able to set the slug, metadata, featured image, alt text, category/tags and internal links. The platform should flag basic issues such as missing titles or duplicate slugs, but should not overload non-technical staff with an advanced SEO interface.

# 12. Non-Functional Requirements and Quality Strategy

## 12.1 Performance

- Mobile performance is a release criterion, not a post-launch optimization task.

- Responsive images, modern formats, lazy loading and appropriately sized video should be used.

- Avoid heavy third-party scripts and decorative effects that meaningfully slow the site.

- Critical homepage and product content should render quickly on typical mobile networks.

## 12.2 Reliability and Bug Reduction by Design

- Prefer simple modular architecture with clear ownership of business rules rather than duplicated logic across pages.

- Use shared validation on critical business data such as price, stock, order quantities, coupon rules and status transitions.

- Use atomic database transactions for order creation, reservations and stock changes.

- Create separate development, staging and production environments. Production changes should follow a controlled release process.

- Automate tests for the highest-risk flows: product/variant pricing, add to cart, coupons, checkout, stock reservation, cancellation, stock adjustment and order status.

- Add integration tests around inventory concurrency and duplicate checkout submissions.

- Use production error monitoring, structured application logs and alerting for failed order emails or critical checkout errors.

- Use database migrations and version-controlled configuration. Avoid manual production database edits as an operating practice.

- Run browser/device regression testing for agreed mobile and desktop targets before each release.

- Have a documented backup and restore process and test restoration before launch.

> **Quality principle**
>
> The simplest system is not the system with the least logic. It is the system where complexity is handled correctly behind the scenes so customers and staff experience only clear, predictable steps.

## 12.3 Accessibility and Usability

- Readable font sizes and sufficient contrast.

- Keyboard accessible core interactions and meaningful focus states.

- Form labels and error messages that are understandable and associated with fields.

- Alternative text for meaningful images and sensible captions/transcripts for important video where appropriate.

- Avoid relying only on color to communicate stock or status.

# 13. Data, Security and Auditability

- TLS/HTTPS for all public and admin traffic.

- Server-side authorization for all backend actions.

- Passwords stored using modern secure password hashing; never reversible/plain-text.

- Protection against common web risks such as injection, cross-site scripting, cross-site request forgery and insecure direct object access.

- Rate limiting and abuse controls on login and public forms where appropriate.

- Sensitive customer/order data visible only to authorized users.

- Audit log for order status changes, inventory movements, key price changes and permission-sensitive actions.

- Owner/super-admin should have a strong recovery path; multi-factor authentication is recommended for privileged accounts.

- Data retention/privacy practices should be aligned with applicable business and legal requirements before launch.

# 14. Reporting and Dashboard

The first dashboard should prioritize operational attention over decorative analytics. Deeper reporting can evolve later once real usage data is available.

| **Dashboard block**            | **Purpose**                                                                           |
|--------------------------------|---------------------------------------------------------------------------------------|
| New Orders                     | Immediate visibility of unreviewed orders.                                            |
| Orders Requiring Action        | Confirmed/preparing orders that need next steps.                                      |
| Low Stock / Out of Stock       | Inventory exceptions requiring replenishment or correction.                           |
| Stock Adjustments / Exceptions | Recent manual corrections, failed reservations or reconciliation differences.         |
| Sales / Orders Summary         | Basic count and value for selected period, clearly separated from complex accounting. |
| Top / Fast-Moving Products     | Useful replenishment and merchandising signal.                                        |
| Active Campaigns               | What banners/offers are currently live or scheduled.                                  |
| Landscaping Leads              | New consultation and monthly gardener enquiries requiring response.                   |

# 15. Acceptance and Launch Readiness

## 15.1 Minimum Launch Acceptance Gates

- Mobile usability review completed on agreed representative devices and browsers.

- All P0 requirements implemented or formally accepted as exceptions.

- Inventory concurrency/overselling tests pass.

- Order creation, owner email notification, customer confirmation and cancellation inventory release pass end-to-end testing.

- Non-technical staff complete agreed admin tasks during UAT without developer intervention.

- SEO launch checklist passes, including crawlability, sitemap, metadata, canonical rules, robots, structured data and staging no-index controls.

- Performance targets agreed and tested on production-like infrastructure.

- Security review of authentication, authorization, public forms and critical data paths completed.

- Backup and restore drill completed successfully.

- Monitoring and alerting for checkout/order failures are active.

## 15.2 Suggested UAT Scenarios

9.  Customer on mobile finds a plant, selects a size, watches the product video, adds it to cart and sees relevant soil/fertilizer recommendations.

10. Customer applies a valid coupon, selects COD and places an order. Owner receives email and customer receives confirmation.

11. Two sessions attempt to buy the last unit of the same SKU. Only valid available stock can be sold.

12. Staff records an offline sale and the customer-facing stock state updates correctly.

13. Staff cancels an unfulfilled order and reserved stock becomes available again.

14. Inventory staff transfers stock between branches and the movement remains auditable.

15. Marketing user changes a homepage campaign/banner and schedules a limited-time offer without developer assistance.

16. Content user publishes an SEO-ready blog post with metadata, image alt text and clean URL.

17. Customer browses a Coming in a Few Months product and requests availability notification.

18. Customer submits a landscaping consultation for an existing project and the backend clearly receives it as a landscaping lead.

# 16. Open Business Decisions

The following decisions should be finalized during detailed solution design. They do not change the core BRD direction but will affect implementation details.

| **Decision**                | **What must be confirmed**                                                                                       |
|-----------------------------|------------------------------------------------------------------------------------------------------------------|
| Shipping rules              | Areas served, rates, product eligibility, out-of-valley restrictions, delivery time expectations.                |
| Order notification channels | Email is baseline. Decide whether SMS/WhatsApp or another channel is required for launch.                        |
| Seasonal subscription model | Cadence, package sizes, pricing, delivery rules, pause/cancel policy and whether recurring payment is required.  |
| Landscaping workflow        | Required form fields, consultation scheduling method and whether staff calendars are integrated.                 |
| Inventory locations         | Whether each of the three branches holds separately managed stock and which location fulfills online orders.     |
| Offline sales capture       | Manual quick entry at launch versus POS/import integration.                                                      |
| Online payments             | Whether any gateway is required beyond COD.                                                                      |
| Tax/invoice rules           | Invoice fields, tax treatment and statutory requirements.                                                        |
| Google Review method        | API/widget/synchronization or controlled curation method that satisfies Google display/attribution requirements. |

# Appendix A. Requirement Summary Matrix

| **ID** | **Requirement**                    | **Priority** |
|--------|------------------------------------|--------------|
| FR-001 | Mobile-first responsive experience | P0           |
| FR-002 | Green/white distinctive design     | P0           |
| FR-003 | Navigation/search/discovery        | P0           |
| FR-010 | Categories/subcategories           | P0           |
| FR-011 | Variants/sizes/prices              | P0           |
| FR-012 | Product video                      | P0           |
| FR-013 | Simple descriptions/care           | P0           |
| FR-014 | Product status tags                | P0           |
| FR-015 | Availability notification          | P1           |
| FR-020 | Cart/checkout                      | P0           |
| FR-021 | Add-on recommendations             | P0           |
| FR-022 | COD                                | P0           |
| FR-023 | Coupons/offers                     | P1           |
| FR-024 | Delivery/out-of-valley rules       | P0           |
| FR-030 | Order + owner email                | P0           |
| FR-031 | Order status workflow              | P0           |
| FR-032 | Customer updates                   | P0           |
| FR-033 | Cancellation/inventory release     | P0           |
| FR-040 | Variant/location inventory         | P0           |
| FR-041 | Inventory ledger                   | P0           |
| FR-042 | Offline sales/adjustments          | P0           |
| FR-043 | Reservations/oversell prevention   | P0           |
| FR-044 | Low/out-of-stock visibility        | P0           |
| FR-045 | Transfers/reconciliation           | P1           |
| FR-050 | Admin authentication               | P0           |
| FR-051 | Roles/permissions                  | P0           |
| FR-052 | Dashboard                          | P0           |
| FR-053 | Non-technical admin usability      | P0           |
| FR-060 | Homepage CMS                       | P0           |
| FR-061 | Campaign/banner management         | P0           |
| FR-062 | Out-of-valley banner               | P0           |
| FR-063 | Three nursery branches             | P0           |
| FR-064 | Google Review testimonials         | P1           |
| FR-065 | Combo offers                       | P1           |
| FR-070 | Landscaping section                | P0           |
| FR-071 | Consultation new/existing          | P0           |
| FR-072 | Monthly gardener                   | P0           |
| FR-080 | Seasonal expert subscription       | P1           |
| FR-081 | Seasonal availability              | P1           |
| FR-090 | Blog publishing                    | P0           |
| FR-091 | SEO metadata/indexing              | P0           |

# Appendix B. Recommended Phase Boundary

Launch should focus on the P0 foundation: mobile experience, catalog/variants, product media, cart/checkout, order lifecycle, inventory integrity, backend/authentication/dashboard, marketing CMS, landscaping, branch content and technical SEO. P1 items such as richer coupons, availability notifications, branch transfer workflow, Google Review testimonial integration, combo offers and seasonal subscription can still be included in the first release if schedule permits, but they should not weaken the P0 inventory/order quality.

AI integration remains intentionally excluded from this BRD and should be assessed only after the core commerce and operations platform is stable and producing reliable data.

**END OF DOCUMENT**
