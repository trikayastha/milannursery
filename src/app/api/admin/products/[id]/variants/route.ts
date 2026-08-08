import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, productVariants } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";
import { adjustStock, InventoryError } from "@/lib/inventory";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const { id: productId } = await context.params;
    const body = (await request.json()) as {
      sizeLabel?: string;
      colorLabel?: string | null;
      colorHex?: string | null;
      price?: number;
      onHand?: number;
      published?: boolean;
    };

    if (!body.sizeLabel?.trim() || body.price === undefined) {
      return NextResponse.json(
        { error: "sizeLabel and price are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const product = db.select().from(products).where(eq(products.id, productId)).get();
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const variantId = uuid();
    const sku = `MN-${product.slug.toUpperCase().slice(0, 8)}-${Date.now().toString(36).toUpperCase()}`;
    const onHand = Number(body.onHand ?? 0);

    db.insert(productVariants)
      .values({
        id: variantId,
        productId,
        sku,
        sizeLabel: body.sizeLabel.trim(),
        colorLabel: body.colorLabel?.trim() || null,
        colorHex: body.colorHex?.trim() || null,
        price: Number(body.price),
        onHand: 0,
        reserved: 0,
        published: body.published ?? true,
      })
      .run();

    if (onHand > 0) {
      adjustStock(db, {
        variantId,
        delta: onHand,
        reason: "Initial stock on variant create",
        actorId: auth.session.adminId,
      });
    }

    const variant = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();

    return NextResponse.json({ variant }, { status: 201 });
  } catch (err) {
    if (err instanceof InventoryError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
