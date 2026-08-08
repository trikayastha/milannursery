import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import slugify from "slugify";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, productVariants } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      categoryId?: string;
      price?: number;
      size?: string;
      color?: string;
      stock?: number;
      description?: string;
    };

    if (!body.name?.trim() || !body.categoryId || body.price === undefined) {
      return NextResponse.json(
        { error: "name, categoryId, and price are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const productId = uuid();
    const slug =
      body.slug?.trim() ||
      slugify(body.name, { lower: true, strict: true });
    const sku = `MN-${slug.toUpperCase().slice(0, 8)}-${Date.now().toString(36).toUpperCase()}`;

    db.insert(products)
      .values({
        id: productId,
        name: body.name.trim(),
        slug,
        description: body.description?.trim() || null,
        categoryId: body.categoryId,
        colorEnabled: Boolean(body.color?.trim()),
        published: true,
      })
      .run();

    const variantId = uuid();
    db.insert(productVariants)
      .values({
        id: variantId,
        productId,
        sku,
        sizeLabel: body.size?.trim() || "Default",
        colorLabel: body.color?.trim() || null,
        price: Number(body.price),
        onHand: Number(body.stock ?? 0),
        reserved: 0,
        published: true,
      })
      .run();

    const product = db.select().from(products).where(eq(products.id, productId)).get();
    const variant = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();

    return NextResponse.json({ product, variant }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
