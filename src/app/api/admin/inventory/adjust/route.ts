import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { adjustStock, InventoryError } from "@/lib/inventory";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      variantId?: string;
      delta?: number;
      reason?: string;
    };
    if (!body.variantId || body.delta === undefined || !body.reason?.trim()) {
      return NextResponse.json(
        { error: "variantId, delta, and reason are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = adjustStock(db, {
      variantId: body.variantId,
      delta: Number(body.delta),
      reason: body.reason.trim(),
      actorId: auth.session.adminId,
    });
    return NextResponse.json({ variant: result });
  } catch (err) {
    if (err instanceof InventoryError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Adjust failed" }, { status: 500 });
  }
}
