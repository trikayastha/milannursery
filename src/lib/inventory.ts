import { eq, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import type { AppDatabase } from "@/db";
import { productVariants, stockAdjustments } from "@/db/schema";

export function availableToSell(onHand: number, reserved: number) {
  return Math.max(0, onHand - reserved);
}

export function isOutOfStock(onHand: number, reserved: number) {
  return availableToSell(onHand, reserved) <= 0;
}

export function isLowStock(
  onHand: number,
  reserved: number,
  threshold: number
) {
  const available = availableToSell(onHand, reserved);
  return available > 0 && available <= threshold;
}

export class InventoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InventoryError";
  }
}

export function adjustStock(
  db: AppDatabase,
  input: {
    variantId: string;
    delta: number;
    reason: string;
    actorId?: string;
    referenceType?: string;
    referenceId?: string;
  }
) {
  return db.transaction((tx) => {
    const variant = tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, input.variantId))
      .get();
    if (!variant) throw new InventoryError("Variant not found");

    const nextOnHand = variant.onHand + input.delta;
    if (nextOnHand < 0) {
      throw new InventoryError("Stock cannot go below zero");
    }
    if (nextOnHand < variant.reserved) {
      throw new InventoryError(
        "On-hand cannot be less than reserved quantity"
      );
    }

    tx.update(productVariants)
      .set({
        onHand: nextOnHand,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(productVariants.id, input.variantId))
      .run();

    tx.insert(stockAdjustments)
      .values({
        id: uuid(),
        variantId: input.variantId,
        delta: input.delta,
        reason: input.reason,
        actorId: input.actorId,
        referenceType: input.referenceType,
        referenceId: input.referenceId,
      })
      .run();

    return {
      ...variant,
      onHand: nextOnHand,
      available: availableToSell(nextOnHand, variant.reserved),
    };
  });
}

/** Atomically reserve qty for checkout. Throws if insufficient. */
export function reserveStock(
  db: AppDatabase,
  variantId: string,
  quantity: number,
  referenceId?: string
) {
  if (quantity <= 0) throw new InventoryError("Quantity must be positive");

  return db.transaction((tx) => {
    const variant = tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();
    if (!variant) throw new InventoryError("Variant not found");

    const available = availableToSell(variant.onHand, variant.reserved);
    if (available < quantity) {
      throw new InventoryError(
        `Insufficient stock for ${variant.sku}. Available: ${available}`
      );
    }

    const nextReserved = variant.reserved + quantity;
    tx.update(productVariants)
      .set({
        reserved: nextReserved,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(productVariants.id, variantId))
      .run();

    tx.insert(stockAdjustments)
      .values({
        id: uuid(),
        variantId,
        delta: 0,
        reason: `reserve:${quantity}`,
        referenceType: "reservation",
        referenceId,
      })
      .run();

    return {
      variantId,
      reserved: nextReserved,
      available: availableToSell(variant.onHand, nextReserved),
    };
  });
}

export function releaseReservation(
  db: AppDatabase,
  variantId: string,
  quantity: number,
  referenceId?: string
) {
  return db.transaction((tx) => {
    const variant = tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();
    if (!variant) throw new InventoryError("Variant not found");

    const nextReserved = Math.max(0, variant.reserved - quantity);
    tx.update(productVariants)
      .set({
        reserved: nextReserved,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(productVariants.id, variantId))
      .run();

    tx.insert(stockAdjustments)
      .values({
        id: uuid(),
        variantId,
        delta: 0,
        reason: `release:${quantity}`,
        referenceType: "reservation_release",
        referenceId,
      })
      .run();

    return {
      variantId,
      reserved: nextReserved,
      available: availableToSell(variant.onHand, nextReserved),
    };
  });
}

/** Fulfill: decrement on_hand and reserved together. */
export function fulfillStock(
  db: AppDatabase,
  variantId: string,
  quantity: number,
  referenceId?: string
) {
  return db.transaction((tx) => {
    const variant = tx
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();
    if (!variant) throw new InventoryError("Variant not found");
    if (variant.reserved < quantity || variant.onHand < quantity) {
      throw new InventoryError("Cannot fulfill more than reserved/on-hand");
    }

    const nextOnHand = variant.onHand - quantity;
    const nextReserved = variant.reserved - quantity;
    tx.update(productVariants)
      .set({
        onHand: nextOnHand,
        reserved: nextReserved,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(productVariants.id, variantId))
      .run();

    tx.insert(stockAdjustments)
      .values({
        id: uuid(),
        variantId,
        delta: -quantity,
        reason: `fulfill:${quantity}`,
        referenceType: "fulfillment",
        referenceId,
      })
      .run();

    return {
      variantId,
      onHand: nextOnHand,
      reserved: nextReserved,
      available: availableToSell(nextOnHand, nextReserved),
    };
  });
}
