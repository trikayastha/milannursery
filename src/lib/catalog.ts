import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  categories,
  products,
  productVariants,
  productMedia,
  productAddons,
  banners,
  homepageModules,
  branches,
  siteSettings,
  combos,
  comboItems,
  testimonials,
  blogPosts,
  subscriptionPlans,
  orders,
  orderLines,
} from "@/db/schema";
import { availableToSell, isOutOfStock } from "@/lib/inventory";
import { getSimilarProducts } from "@/lib/recommendations";
import { parseTags } from "@/lib/utils";

export function getSetting(key: string, fallback = "") {
  const db = getDb();
  return (
    db.select().from(siteSettings).where(eq(siteSettings.key, key)).get()
      ?.value ?? fallback
  );
}

export function getLiveHeroBanner() {
  const db = getDb();
  const now = new Date().toISOString();
  const all = db
    .select()
    .from(banners)
    .where(and(eq(banners.placement, "hero"), eq(banners.status, "live")))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    all.find((b) => {
      if (b.startsAt && b.startsAt > now) return false;
      if (b.endsAt && b.endsAt < now) return false;
      return true;
    }) ?? null
  );
}

export function getHomepageModules() {
  const db = getDb();
  return db
    .select()
    .from(homepageModules)
    .where(eq(homepageModules.enabled, true))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getHomepageCategories() {
  const db = getDb();
  return db
    .select()
    .from(categories)
    .where(
      and(eq(categories.published, true), eq(categories.showOnHomepage, true))
    )
    .all()
    .sort((a, b) => a.homepageSortOrder - b.homepageSortOrder);
}

export function getPublishedCategories() {
  const db = getDb();
  return db
    .select()
    .from(categories)
    .where(eq(categories.published, true))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getBranches() {
  const db = getDb();
  return db
    .select()
    .from(branches)
    .where(eq(branches.published, true))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getTestimonials() {
  const db = getDb();
  return db
    .select()
    .from(testimonials)
    .where(eq(testimonials.published, true))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getHomepageCombos() {
  const db = getDb();
  const now = new Date().toISOString();
  return db
    .select()
    .from(combos)
    .where(and(eq(combos.published, true), eq(combos.showOnHomepage, true)))
    .all()
    .filter((c) => {
      if (c.startsAt && c.startsAt > now) return false;
      if (c.endsAt && c.endsAt < now) return false;
      return true;
    });
}

export function getSubscriptionPlans() {
  const db = getDb();
  return db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.published, true))
    .all();
}

function variantSummary(productId: string) {
  const db = getDb();
  const variants = db
    .select()
    .from(productVariants)
    .where(
      and(
        eq(productVariants.productId, productId),
        eq(productVariants.published, true)
      )
    )
    .all()
    .map((v) => ({
      ...v,
      available: availableToSell(v.onHand, v.reserved),
      outOfStock: isOutOfStock(v.onHand, v.reserved),
    }));
  const sellable = variants.filter((v) => !v.outOfStock);
  const fromPrice = variants.length
    ? Math.min(...variants.map((v) => v.price))
    : 0;
  return {
    variants,
    fromPrice,
    outOfStock: sellable.length === 0,
  };
}

export function getProductCards(opts?: {
  categorySlug?: string;
  q?: string;
  tag?: string;
  limit?: number;
}) {
  const db = getDb();
  let list = db
    .select()
    .from(products)
    .where(eq(products.published, true))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (opts?.categorySlug) {
    const cat = db
      .select()
      .from(categories)
      .where(eq(categories.slug, opts.categorySlug))
      .get();
    if (cat) list = list.filter((p) => p.categoryId === cat.id);
    else list = [];
  }

  if (opts?.q) {
    const q = opts.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }

  if (opts?.tag) {
    list = list.filter((p) => parseTags(p.tags).includes(opts.tag!));
  }

  if (opts?.limit) list = list.slice(0, opts.limit);

  return list.map((p) => {
    const media = db
      .select()
      .from(productMedia)
      .where(eq(productMedia.productId, p.id))
      .all()
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const summary = variantSummary(p.id);
    const category = db
      .select()
      .from(categories)
      .where(eq(categories.id, p.categoryId))
      .get();
    return {
      ...p,
      tags: parseTags(p.tags),
      imageUrl: media[0]?.url,
      categorySlug: category?.slug,
      categoryName: category?.name,
      ...summary,
    };
  });
}

export function getProductBySlug(slug: string) {
  const db = getDb();
  const product = db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.published, true)))
    .get();
  if (!product) return null;

  const media = db
    .select()
    .from(productMedia)
    .where(eq(productMedia.productId, product.id))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const summary = variantSummary(product.id);
  const category = db
    .select()
    .from(categories)
    .where(eq(categories.id, product.categoryId))
    .get();
  const similar = getSimilarProducts(db, product.id, 6);

  const addonLinks = db
    .select()
    .from(productAddons)
    .where(eq(productAddons.productId, product.id))
    .all();
  const addons = addonLinks
    .map((a) => {
      const p = db
        .select()
        .from(products)
        .where(eq(products.id, a.addonProductId))
        .get();
      if (!p || !p.published) return null;
      const s = variantSummary(p.id);
      if (s.outOfStock) return null;
      const media = db
        .select()
        .from(productMedia)
        .where(eq(productMedia.productId, p.id))
        .all();
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: s.fromPrice,
        imageUrl: media[0]?.url,
        variantId: s.variants.find((v) => !v.outOfStock)?.id,
        available: s.variants.find((v) => !v.outOfStock)?.available ?? 0,
      };
    })
    .filter(Boolean);

  // enrich similar with images
  const similarCards = similar.map((s) => {
    const media = db
      .select()
      .from(productMedia)
      .where(eq(productMedia.productId, s.id))
      .all();
    return { ...s, imageUrl: media[0]?.url };
  });

  return {
    ...product,
    tags: parseTags(product.tags),
    media,
    category,
    similar: similarCards,
    addons,
    ...summary,
  };
}

/** Accessories for cart/checkout upsell — soil, fertilizer, pots, accessories category. */
export function getCheckoutAccessories(limit = 6) {
  const db = getDb();
  const accessoryCats = db
    .select()
    .from(categories)
    .all()
    .filter((c) =>
      ["accessories", "pots", "soil", "fertilizer"].includes(c.slug)
    );
  const catIds = new Set(accessoryCats.map((c) => c.id));
  const list = db
    .select()
    .from(products)
    .where(eq(products.published, true))
    .all()
    .filter(
      (p) =>
        catIds.has(p.categoryId) ||
        parseTags(p.tags).some((t) =>
          ["accessory", "soil", "fertilizer", "pots"].includes(t)
        )
    );

  const cards = [];
  for (const p of list) {
    if (cards.length >= limit) break;
    const s = variantSummary(p.id);
    if (s.outOfStock) continue;
    const sellable = s.variants.find((v) => !v.outOfStock);
    if (!sellable) continue;
    const media = db
      .select()
      .from(productMedia)
      .where(eq(productMedia.productId, p.id))
      .all();
    cards.push({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: sellable.price,
      imageUrl: media[0]?.url,
      variantId: sellable.id,
      available: sellable.available,
    });
  }
  return cards;
}

export function getComboBySlug(slug: string) {
  const db = getDb();
  const combo = db
    .select()
    .from(combos)
    .where(and(eq(combos.slug, slug), eq(combos.published, true)))
    .get();
  if (!combo) return null;
  const items = db
    .select()
    .from(comboItems)
    .where(eq(comboItems.comboId, combo.id))
    .all();
  const components = items.map((item) => {
    const variant = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, item.variantId))
      .get();
    const product = variant
      ? db
          .select()
          .from(products)
          .where(eq(products.id, variant.productId))
          .get()
      : null;
    const available = variant
      ? availableToSell(variant.onHand, variant.reserved)
      : 0;
    return {
      ...item,
      variant,
      product,
      available,
      enough: available >= item.quantity,
    };
  });
  const purchasable = components.every((c) => c.enough);
  return { ...combo, components, purchasable };
}

export function getPublishedCombos() {
  const db = getDb();
  return db
    .select()
    .from(combos)
    .where(eq(combos.published, true))
    .all()
    .map((c) => getComboBySlug(c.slug)!)
    .filter(Boolean);
}

export function getBlogPosts() {
  const db = getDb();
  return db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.published, true))
    .all()
    .sort((a, b) =>
      (b.publishedAt || "").localeCompare(a.publishedAt || "")
    );
}

export function getBlogPost(slug: string) {
  const db = getDb();
  return db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.published, true)))
    .get();
}

export function getOrderByNumber(orderNumber: string) {
  const db = getDb();
  const order = db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .get();
  if (!order) return null;
  const lines = db
    .select()
    .from(orderLines)
    .where(eq(orderLines.orderId, order.id))
    .all();
  return { ...order, lines };
}
