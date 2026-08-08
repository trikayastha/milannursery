import { beforeEach, describe, expect, it } from "vitest";
import { v4 as uuid } from "uuid";
import { createTestDb } from "@/db";
import { migrateDb } from "@/db/migrate";
import {
  categories,
  products,
  productVariants,
  relatedProductPins,
} from "@/db/schema";
import { getSimilarProducts } from "@/lib/recommendations";
import type { AppDatabase } from "@/db";

describe("similar products", () => {
  let db: AppDatabase;

  beforeEach(() => {
    const test = createTestDb(":memory:");
    db = test.db;
    migrateDb(db);

    const cat = uuid();
    db.insert(categories)
      .values({ id: cat, name: "Indoor", slug: "indoor", published: true })
      .run();

    const ids = [uuid(), uuid(), uuid(), uuid()];
    const names = ["A", "B", "C", "D"];
    ids.forEach((id, i) => {
      db.insert(products)
        .values({
          id,
          name: names[i],
          slug: `p-${i}`,
          categoryId: cat,
          tags: JSON.stringify(i < 3 ? ["leafy"] : ["other"]),
          published: true,
        })
        .run();
      db.insert(productVariants)
        .values({
          id: uuid(),
          productId: id,
          sku: `SKU-${i}`,
          price: 100 + i,
          onHand: i === 2 ? 0 : 5,
          reserved: 0,
          published: true,
        })
        .run();
    });

    // pin override on A -> D only
    db.insert(relatedProductPins)
      .values({
        id: uuid(),
        productId: ids[0],
        relatedProductId: ids[3],
        sortOrder: 0,
      })
      .run();

    (global as unknown as { __ids: string[] }).__ids = ids;
  });

  it("uses pins when present and skips OOS", () => {
    const ids = (global as unknown as { __ids: string[] }).__ids;
    const similar = getSimilarProducts(db, ids[0], 6);
    expect(similar.map((s) => s.id)).toEqual([ids[3]]);
  });

  it("falls back to category/tags and excludes OOS", () => {
    const ids = (global as unknown as { __ids: string[] }).__ids;
    // product B has no pins
    const similar = getSimilarProducts(db, ids[1], 6);
    expect(similar.find((s) => s.id === ids[2])).toBeUndefined(); // OOS
    expect(similar.some((s) => s.id === ids[0])).toBe(true);
  });
});
