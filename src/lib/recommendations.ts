import { and, eq, ne, inArray } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  products,
  productVariants,
  relatedProductPins,
} from "@/db/schema";
import { availableToSell } from "@/lib/inventory";

export type SimilarProductCard = {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
  available: number;
};

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/**
 * Rule-based similar products with optional Admin pin override.
 * Pins win completely when present.
 */
export function getSimilarProducts(
  db: AppDatabase,
  productId: string,
  limit = 6
): SimilarProductCard[] {
  const product = db
    .select()
    .from(products)
    .where(eq(products.id, productId))
    .get();
  if (!product) return [];

  const pins = db
    .select()
    .from(relatedProductPins)
    .where(eq(relatedProductPins.productId, productId))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);

  let candidateIds: string[] = [];

  if (pins.length > 0) {
    candidateIds = pins.map((p) => p.relatedProductId);
  } else {
    const sourceTags = new Set(parseTags(product.tags));
    const others = db
      .select()
      .from(products)
      .where(
        and(eq(products.published, true), ne(products.id, productId))
      )
      .all();

    const scored = others
      .map((p) => {
        let score = 0;
        if (p.categoryId === product.categoryId) score += 10;
        const tags = parseTags(p.tags);
        for (const t of tags) if (sourceTags.has(t)) score += 3;
        return { id: p.id, score, sortOrder: p.sortOrder };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || a.sortOrder - b.sortOrder);

    candidateIds = scored.map((s) => s.id);
  }

  if (candidateIds.length === 0) return [];

  const candidates = db
    .select()
    .from(products)
    .where(and(inArray(products.id, candidateIds), eq(products.published, true)))
    .all();

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const ordered = candidateIds
    .map((id) => byId.get(id))
    .filter(Boolean) as typeof candidates;

  const cards: SimilarProductCard[] = [];
  for (const p of ordered) {
    if (cards.length >= limit) break;
    const variants = db
      .select()
      .from(productVariants)
      .where(
        and(
          eq(productVariants.productId, p.id),
          eq(productVariants.published, true)
        )
      )
      .all();

    const sellable = variants
      .map((v) => ({
        ...v,
        available: availableToSell(v.onHand, v.reserved),
      }))
      .filter((v) => v.available > 0);

    if (sellable.length === 0) continue;

    const cheapest = sellable.reduce((a, b) => (a.price <= b.price ? a : b));
    cards.push({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: cheapest.price,
      available: cheapest.available,
    });
  }

  return cards;
}
