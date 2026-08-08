import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

const LEAD_STATUSES = ["new", "contacted", "closed"] as const;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    const body = (await request.json()) as { status?: string };
    if (!body.status || !LEAD_STATUSES.includes(body.status as (typeof LEAD_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = getDb();
    const existing = db.select().from(leads).where(eq(leads.id, id)).get();
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    db.update(leads)
      .set({
        status: body.status,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(leads.id, id))
      .run();

    const lead = db.select().from(leads).where(eq(leads.id, id)).get();
    return NextResponse.json({ lead });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
