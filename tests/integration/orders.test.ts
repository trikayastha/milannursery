import { beforeEach, describe, expect, it } from "vitest";
import { v4 as uuid } from "uuid";
import { createTestDb, type AppDatabase } from "@/db";
import { migrateDb } from "@/db/migrate";
import {
  categories,
  products,
  productVariants,
  combos,
  comboItems,
  siteSettings,
  orders,
  emailOutbox,
} from "@/db/schema";
import { createOrder, transitionOrderStatus, OrderError } from "@/lib/orders";
import { availableToSell } from "@/lib/inventory";
import { eq } from "drizzle-orm";

describe("checkout + inventory concurrency", () => {
  let db: AppDatabase;
  let variantId: string;
  let comboId: string;
  let comboVariantIds: string[];

  beforeEach(() => {
    const test = createTestDb(":memory:");
    db = test.db;
    migrateDb(db);

    db.insert(siteSettings)
      .values({ key: "owner_email", value: "owner@test.com" })
      .run();

    const cat = uuid();
    db.insert(categories)
      .values({ id: cat, name: "Indoor", slug: "indoor" })
      .run();

    const productId = uuid();
    variantId = uuid();
    db.insert(products)
      .values({
        id: productId,
        name: "Last Unit Plant",
        slug: "last-unit",
        categoryId: cat,
      })
      .run();
    db.insert(productVariants)
      .values({
        id: variantId,
        productId,
        sku: "LAST-1",
        price: 1500,
        onHand: 1,
        reserved: 0,
        published: true,
      })
      .run();

    // combo components
    comboVariantIds = [];
    comboId = uuid();
    for (let i = 0; i < 2; i++) {
      const pid = uuid();
      const vid = uuid();
      comboVariantIds.push(vid);
      db.insert(products)
        .values({
          id: pid,
          name: `Combo Part ${i}`,
          slug: `combo-part-${i}`,
          categoryId: cat,
        })
        .run();
      db.insert(productVariants)
        .values({
          id: vid,
          productId: pid,
          sku: `COMBO-P-${i}`,
          price: 500,
          onHand: 5,
          reserved: 0,
          published: true,
        })
        .run();
    }
    db.insert(combos)
      .values({
        id: comboId,
        name: "Test Combo",
        slug: "test-combo",
        sellPrice: 900,
        published: true,
      })
      .run();
    for (const vid of comboVariantIds) {
      db.insert(comboItems)
        .values({ id: uuid(), comboId, variantId: vid, quantity: 1 })
        .run();
    }
  });

  it("places COD order, reserves stock, emails owner", () => {
    const order = createOrder(db, {
      customerName: "Sita",
      customerPhone: "9800000000",
      customerEmail: "sita@example.com",
      deliveryAddress: "Kathmandu",
      marketingConsent: true,
      marketingEmail: "sita@example.com",
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    expect(order.paymentMethod).toBe("cod");
    expect(order.total).toBe(1500);
    const v = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get()!;
    expect(v.reserved).toBe(1);
    expect(availableToSell(v.onHand, v.reserved)).toBe(0);
    const emails = db.select().from(emailOutbox).all();
    expect(emails.some((e) => e.toAddress === "owner@test.com")).toBe(true);
    expect(emails.some((e) => e.toAddress === "sita@example.com")).toBe(true);
  });

  it("prevents oversell of last unit", () => {
    createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    expect(() =>
      createOrder(db, {
        customerName: "B",
        customerPhone: "2",
        deliveryAddress: "Y",
        lines: [{ type: "variant", variantId, quantity: 1 }],
      })
    ).toThrow();
  });

  it("is idempotent with same key", () => {
    const key = "idem-1";
    const a = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      idempotencyKey: key,
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    const b = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      idempotencyKey: key,
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    expect(a.id).toBe(b.id);
    expect(db.select().from(orders).all()).toHaveLength(1);
  });

  it("releases reservation on cancel", () => {
    const order = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    transitionOrderStatus(db, order.id, "cancelled");
    const v = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get()!;
    expect(v.reserved).toBe(0);
    expect(v.onHand).toBe(1);
  });

  it("fulfills stock on ready_dispatched", () => {
    // restock for this test
    db.update(productVariants)
      .set({ onHand: 2, reserved: 0 })
      .where(eq(productVariants.id, variantId))
      .run();
    const order = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    transitionOrderStatus(db, order.id, "confirmed");
    transitionOrderStatus(db, order.id, "preparing");
    transitionOrderStatus(db, order.id, "ready_dispatched");
    const v = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get()!;
    expect(v.onHand).toBe(1);
    expect(v.reserved).toBe(0);
  });

  it("purchases combo at open price and reserves components", () => {
    const order = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      lines: [{ type: "combo", comboId, quantity: 1 }],
    });
    expect(order.total).toBe(900);
    for (const vid of comboVariantIds) {
      const v = db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, vid))
        .get()!;
      expect(v.reserved).toBe(1);
    }
  });

  it("rejects invalid status transition", () => {
    const order = createOrder(db, {
      customerName: "A",
      customerPhone: "1",
      deliveryAddress: "X",
      lines: [{ type: "variant", variantId, quantity: 1 }],
    });
    expect(() =>
      transitionOrderStatus(db, order.id, "completed")
    ).toThrow(OrderError);
  });
});
