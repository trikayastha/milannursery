import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { subscriptionPlans } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      price?: number;
      published?: boolean;
    };
    if (!body.id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const db = getDb();
    db.update(subscriptionPlans)
      .set({
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.published !== undefined ? { published: body.published } : {}),
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(subscriptionPlans.id, body.id))
      .run();

    const plan = db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, body.id))
      .get();
    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
