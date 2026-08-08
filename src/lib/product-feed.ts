import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import slugify from "slugify";
import type { AppDatabase } from "@/db";
import {
  categories,
  products,
  productVariants,
  productImportJobs,
} from "@/db/schema";

export type FeedRow = {
  sku: string;
  name?: string;
  status?: string;
  category?: string;
  description?: string;
  care_light?: string;
  care_water?: string;
  care_temperature?: string;
  price?: string | number;
  size?: string;
  color?: string;
  stock_qty?: string | number;
  tags?: string;
  image_url?: string;
  seo_title?: string;
  seo_description?: string;
  publish?: string | boolean;
};

export type FeedResult = {
  created: number;
  updated: number;
  failed: number;
  errors: { row: number; sku?: string; message: string }[];
};

function toNumber(value: string | number | undefined, field: string) {
  if (value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) throw new Error(`Invalid number for ${field}`);
  return n;
}

function toBool(value: string | boolean | undefined, defaultValue = true) {
  if (value === undefined || value === "") return defaultValue;
  if (typeof value === "boolean") return value;
  const v = String(value).toLowerCase();
  if (["1", "true", "yes", "y"].includes(v)) return true;
  if (["0", "false", "no", "n"].includes(v)) return false;
  return defaultValue;
}

function ensureCategory(db: AppDatabase, name: string) {
  const slug = slugify(name, { lower: true, strict: true });
  const existing = db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .get();
  if (existing) return existing;
  const row = {
    id: uuid(),
    name,
    slug,
    published: true,
    sortOrder: 0,
    showOnHomepage: false,
    homepageSortOrder: 0,
  };
  db.insert(categories).values(row).run();
  return db.select().from(categories).where(eq(categories.id, row.id)).get()!;
}

function upsertRow(db: AppDatabase, row: FeedRow, seen: Set<string>) {
  if (!row.sku?.trim()) throw new Error("SKU is required");
  const sku = row.sku.trim().toUpperCase();
  if (seen.has(sku)) throw new Error(`Duplicate SKU in file: ${sku}`);
  seen.add(sku);

  const price = toNumber(row.price, "price");
  const stock = toNumber(row.stock_qty, "stock_qty");
  if (price === null) throw new Error("price is required");
  if (price < 0) throw new Error("price cannot be negative");
  if (stock !== null && stock < 0) throw new Error("stock_qty cannot be negative");

  const existingVariant = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.sku, sku))
    .get();

  if (existingVariant) {
    const nextOnHand =
      stock !== null
        ? Math.max(stock, existingVariant.reserved)
        : existingVariant.onHand;

    db.update(productVariants)
      .set({
        price,
        sizeLabel: row.size?.trim() || existingVariant.sizeLabel,
        colorLabel:
          row.color !== undefined
            ? row.color.trim() || null
            : existingVariant.colorLabel,
        onHand: nextOnHand,
        published: toBool(row.publish, existingVariant.published),
      })
      .where(eq(productVariants.id, existingVariant.id))
      .run();

    const product = db
      .select()
      .from(products)
      .where(eq(products.id, existingVariant.productId))
      .get();
    if (product) {
      const tags = row.tags
        ? JSON.stringify(
            row.tags
              .split("|")
              .map((t) => t.trim())
              .filter(Boolean)
          )
        : product.tags;
      db.update(products)
        .set({
          name: row.name?.trim() || product.name,
          description: row.description ?? product.description,
          careLight: row.care_light ?? product.careLight,
          careWater: row.care_water ?? product.careWater,
          careTemperature: row.care_temperature ?? product.careTemperature,
          seoTitle: row.seo_title ?? product.seoTitle,
          seoDescription: row.seo_description ?? product.seoDescription,
          tags,
          published: toBool(row.publish, product.published),
          colorEnabled: Boolean(row.color?.trim() || product.colorEnabled),
        })
        .where(eq(products.id, product.id))
        .run();
    }
    return "updated" as const;
  }

  if (!row.name?.trim()) throw new Error("name is required for new products");
  if (!row.category?.trim())
    throw new Error("category is required for new products");

  const category = ensureCategory(db, row.category.trim());
  const productId = uuid();
  const productSlug = slugify(`${row.name}-${sku}`, {
    lower: true,
    strict: true,
  });
  const tags = row.tags
    ? JSON.stringify(
        row.tags
          .split("|")
          .map((t) => t.trim())
          .filter(Boolean)
      )
    : "[]";

  db.insert(products)
    .values({
      id: productId,
      name: row.name.trim(),
      slug: productSlug,
      description: row.description ?? null,
      careLight: row.care_light ?? null,
      careWater: row.care_water ?? null,
      careTemperature: row.care_temperature ?? null,
      categoryId: category.id,
      tags,
      colorEnabled: Boolean(row.color?.trim()),
      published: toBool(row.publish, true),
      seoTitle: row.seo_title ?? null,
      seoDescription: row.seo_description ?? null,
    })
    .run();

  db.insert(productVariants)
    .values({
      id: uuid(),
      productId,
      sku,
      sizeLabel: row.size?.trim() || "Default",
      colorLabel: row.color?.trim() || null,
      price,
      onHand: stock ?? 0,
      reserved: 0,
      published: toBool(row.publish, true),
    })
    .run();

  return "created" as const;
}

/** Validate a single row without writing (still checks category/name rules). */
function validateRow(db: AppDatabase, row: FeedRow, seen: Set<string>) {
  if (!row.sku?.trim()) throw new Error("SKU is required");
  const sku = row.sku.trim().toUpperCase();
  if (seen.has(sku)) throw new Error(`Duplicate SKU in file: ${sku}`);
  seen.add(sku);

  const price = toNumber(row.price, "price");
  const stock = toNumber(row.stock_qty, "stock_qty");
  if (price === null) throw new Error("price is required");
  if (price < 0) throw new Error("price cannot be negative");
  if (stock !== null && stock < 0) throw new Error("stock_qty cannot be negative");

  const existingVariant = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.sku, sku))
    .get();

  if (!existingVariant) {
    if (!row.name?.trim()) throw new Error("name is required for new products");
    if (!row.category?.trim())
      throw new Error("category is required for new products");
    return "created" as const;
  }
  return "updated" as const;
}

export function importProductFeed(
  db: AppDatabase,
  rows: FeedRow[],
  options: { dryRun?: boolean; actorId?: string } = {}
): FeedResult {
  const dryRun = options.dryRun ?? true;
  const errors: FeedResult["errors"] = [];
  let created = 0;
  let updated = 0;
  const seen = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    try {
      if (dryRun) {
        const result = validateRow(db, rows[i], seen);
        if (result === "created") created += 1;
        else updated += 1;
      } else {
        // Per-row transaction: failures do not corrupt other SKUs
        const result = db.transaction((tx) =>
          upsertRow(tx as unknown as AppDatabase, rows[i], seen)
        );
        if (result === "created") created += 1;
        else updated += 1;
      }
    } catch (err) {
      errors.push({
        row: i + 2,
        sku: rows[i]?.sku,
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  db.insert(productImportJobs)
    .values({
      id: uuid(),
      status: "completed",
      dryRun,
      createdCount: created,
      updatedCount: updated,
      failedCount: errors.length,
      reportJson: JSON.stringify({ errors }),
      actorId: options.actorId,
    })
    .run();

  return { created, updated, failed: errors.length, errors };
}

export const PRODUCT_FEED_TEMPLATE_HEADERS = [
  "sku",
  "name",
  "status",
  "category",
  "description",
  "care_light",
  "care_water",
  "care_temperature",
  "price",
  "size",
  "color",
  "stock_qty",
  "tags",
  "image_url",
  "seo_title",
  "seo_description",
  "publish",
] as const;
