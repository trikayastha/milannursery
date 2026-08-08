import { beforeEach, describe, expect, it } from "vitest";
import { v4 as uuid } from "uuid";
import { createTestDb, type AppDatabase } from "@/db";
import { migrateDb } from "@/db/migrate";
import {
  categories,
  products,
  productVariants,
  siteSettings,
} from "@/db/schema";
import {
  adjustStock,
  reserveStock,
  releaseReservation,
  InventoryError,
  availableToSell,
} from "@/lib/inventory";

describe("inventory operations", () => {
  let db: AppDatabase;
  let variantId: string;

  beforeEach(() => {
    const test = createTestDb(":memory:");
    db = test.db;
    migrateDb(db);
    const cat = uuid();
    const productId = uuid();
    variantId = uuid();
    db.insert(categories)
      .values({ id: cat, name: "Indoor", slug: "indoor" })
      .run();
    db.insert(products)
      .values({
        id: productId,
        name: "Plant",
        slug: "plant",
        categoryId: cat,
      })
      .run();
    db.insert(productVariants)
      .values({
        id: variantId,
        productId,
        sku: "PLANT-1",
        price: 1000,
        onHand: 5,
        reserved: 0,
      })
      .run();
  });

  it("adjusts stock up and down", () => {
    adjustStock(db, {
      variantId,
      delta: 3,
      reason: "receive",
    });
    let v = db.select().from(productVariants).all()[0];
    expect(v.onHand).toBe(8);

    adjustStock(db, {
      variantId,
      delta: -2,
      reason: "offline_sale",
    });
    v = db.select().from(productVariants).all()[0];
    expect(v.onHand).toBe(6);
  });

  it("reserves and releases without overselling", () => {
    reserveStock(db, variantId, 5);
    expect(() => reserveStock(db, variantId, 1)).toThrow(InventoryError);
    releaseReservation(db, variantId, 2);
    const v = db.select().from(productVariants).all()[0];
    expect(v.reserved).toBe(3);
    expect(availableToSell(v.onHand, v.reserved)).toBe(2);
  });

  it("blocks negative on-hand", () => {
    expect(() =>
      adjustStock(db, { variantId, delta: -10, reason: "bad" })
    ).toThrow(InventoryError);
  });
});
