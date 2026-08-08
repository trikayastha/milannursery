import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { productVariants } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";
import { adjustStock, InventoryError } from "@/lib/inventory";

type RouteContext = { params: Promise<{ variantId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const { variantId } = await context.params;
    const body = (await request.json()) as {
      sizeLabel?: string;
      colorLabel?: string | null;
      colorHex?: string | null;
      price?: number;
      onHand?: number;
      stockReason?: string;
      published?: boolean;
    };

    const db = getDb();
    const existing = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();
    if (!existing) {
      return NextResponse.json({ error: "Variant not found" }, { status: 404 });
    }

    if (body.onHand !== undefined && body.onHand !== existing.onHand) {
      const delta = body.onHand - existing.onHand;
      const reason = body.stockReason?.trim() || "Manual stock set via product edit";
      adjustStock(db, {
        variantId,
        delta,
        reason,
        actorId: auth.session.adminId,
      });
    }

    db.update(productVariants)
      .set({
        ...(body.sizeLabel !== undefined
          ? { sizeLabel: body.sizeLabel.trim() }
          : {}),
        ...(body.colorLabel !== undefined
          ? { colorLabel: body.colorLabel?.trim() || null }
          : {}),
        ...(body.colorHex !== undefined
          ? { colorHex: body.colorHex?.trim() || null }
          : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.published !== undefined ? { published: body.published } : {}),
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(productVariants.id, variantId))
      .run();

    const variant = db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .get();

    return NextResponse.json({ variant });
  } catch (err) {
    if (err instanceof InventoryError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
