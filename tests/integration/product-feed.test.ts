import { beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type AppDatabase } from "@/db";
import { migrateDb } from "@/db/migrate";
import { categories, productVariants, products } from "@/db/schema";
import { importProductFeed } from "@/lib/product-feed";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

describe("product feed", () => {
  let db: AppDatabase;

  beforeEach(() => {
    const test = createTestDb(":memory:");
    db = test.db;
    migrateDb(db);
  });

  it("dry-run validates without writing", () => {
    const result = importProductFeed(
      db,
      [
        {
          sku: "NEW-1",
          name: "Fern",
          category: "Indoor",
          price: 800,
          stock_qty: 10,
        },
      ],
      { dryRun: true }
    );
    expect(result.created).toBe(1);
    expect(result.failed).toBe(0);
    expect(db.select().from(products).all()).toHaveLength(0);
  });

  it("upserts by SKU on commit", () => {
    const first = importProductFeed(
      db,
      [
        {
          sku: "FERN-1",
          name: "Fern",
          category: "Indoor",
          price: 800,
          stock_qty: 10,
          tags: "indoor|green",
        },
      ],
      { dryRun: false }
    );
    expect(first.created).toBe(1);

    const second = importProductFeed(
      db,
      [
        {
          sku: "FERN-1",
          name: "Fern Deluxe",
          price: 900,
          stock_qty: 12,
        },
      ],
      { dryRun: false }
    );
    expect(second.updated).toBe(1);
    const variant = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.sku, "FERN-1"))
      .get()!;
    expect(variant.price).toBe(900);
    expect(variant.onHand).toBe(12);
    const product = db
      .select()
      .from(products)
      .where(eq(products.id, variant.productId))
      .get()!;
    expect(product.name).toBe("Fern Deluxe");
  });

  it("isolates row failures and reports them", () => {
    const result = importProductFeed(
      db,
      [
        {
          sku: "OK-1",
          name: "Ok",
          category: "Pots",
          price: 100,
          stock_qty: 1,
        },
        { sku: "BAD", price: -5 },
      ],
      { dryRun: false }
    );
    expect(result.created).toBe(1);
    expect(result.failed).toBe(1);
    expect(result.errors[0].message).toMatch(/negative|required/i);
  });

  it("detects duplicate SKUs in file on dry-run", () => {
    const result = importProductFeed(
      db,
      [
        { sku: "DUP", name: "A", category: "X", price: 1, stock_qty: 1 },
        { sku: "DUP", name: "B", category: "X", price: 2, stock_qty: 1 },
      ],
      { dryRun: true }
    );
    expect(result.failed).toBe(1);
    expect(result.errors[0].message).toMatch(/Duplicate SKU/);
  });
});
