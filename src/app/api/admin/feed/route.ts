import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import { importProductFeed, type FeedRow } from "@/lib/product-feed";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      rows?: FeedRow[];
      dryRun?: boolean;
    };
    if (!body.rows || !Array.isArray(body.rows)) {
      return NextResponse.json({ error: "rows array is required" }, { status: 400 });
    }

    const db = getDb();
    const result = importProductFeed(db, body.rows, {
      dryRun: body.dryRun ?? true,
      actorId: auth.session.adminId,
    });
    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Import failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
