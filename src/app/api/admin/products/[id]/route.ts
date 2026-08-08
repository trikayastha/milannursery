import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { products, productVariants, categories } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = getDb();
  const product = db.select().from(products).where(eq(products.id, id)).get();
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const variants = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, id))
    .all();
  const category = db
    .select()
    .from(categories)
    .where(eq(categories.id, product.categoryId))
    .get();

  return NextResponse.json({ product, variants, category });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      categoryId?: string;
      published?: boolean;
      colorEnabled?: boolean;
      seoTitle?: string | null;
      seoDescription?: string | null;
      videoUrl?: string | null;
      careLight?: string | null;
      careWater?: string | null;
      careTemperature?: string | null;
    };

    const db = getDb();
    const existing = db.select().from(products).where(eq(products.id, id)).get();
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    db.update(products)
      .set({
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.description !== undefined
          ? { description: body.description?.trim() || null }
          : {}),
        ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
        ...(body.published !== undefined ? { published: body.published } : {}),
        ...(body.colorEnabled !== undefined
          ? { colorEnabled: body.colorEnabled }
          : {}),
        ...(body.seoTitle !== undefined
          ? { seoTitle: body.seoTitle?.trim() || null }
          : {}),
        ...(body.seoDescription !== undefined
          ? { seoDescription: body.seoDescription?.trim() || null }
          : {}),
        ...(body.videoUrl !== undefined
          ? { videoUrl: body.videoUrl?.trim() || null }
          : {}),
        ...(body.careLight !== undefined
          ? { careLight: body.careLight?.trim() || null }
          : {}),
        ...(body.careWater !== undefined
          ? { careWater: body.careWater?.trim() || null }
          : {}),
        ...(body.careTemperature !== undefined
          ? { careTemperature: body.careTemperature?.trim() || null }
          : {}),
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(products.id, id))
      .run();

    const product = db.select().from(products).where(eq(products.id, id)).get();
    return NextResponse.json({ product });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
