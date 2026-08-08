import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

const ALLOWED_KEYS = [
  "owner_email",
  "low_stock_threshold",
  "youtube_url",
  "delivery_zone_label",
] as const;

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as Record<string, string>;
    const db = getDb();

    for (const key of ALLOWED_KEYS) {
      if (body[key] !== undefined) {
        const existing = db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, key))
          .get();
        if (existing) {
          db.update(siteSettings)
            .set({ value: String(body[key]) })
            .where(eq(siteSettings.key, key))
            .run();
        } else {
          db.insert(siteSettings)
            .values({ key, value: String(body[key]) })
            .run();
        }
      }
    }

    const settings = db.select().from(siteSettings).all();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = getDb();
  const settings = db.select().from(siteSettings).all();
  return NextResponse.json({ settings });
}
