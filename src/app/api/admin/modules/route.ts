import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { homepageModules } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      modules?: { id: string; enabled?: boolean; sortOrder?: number }[];
    };
    if (!body.modules?.length) {
      return NextResponse.json({ error: "modules array required" }, { status: 400 });
    }

    const db = getDb();
    for (const mod of body.modules) {
      db.update(homepageModules)
        .set({
          ...(mod.enabled !== undefined ? { enabled: mod.enabled } : {}),
          ...(mod.sortOrder !== undefined ? { sortOrder: mod.sortOrder } : {}),
          updatedAt: sql`(datetime('now'))`,
        })
        .where(eq(homepageModules.id, mod.id))
        .run();
    }

    const modules = db
      .select()
      .from(homepageModules)
      .orderBy(homepageModules.sortOrder)
      .all();
    return NextResponse.json({ modules });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
