import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { branches } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      name?: string;
      address?: string;
      phone?: string;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const db = getDb();
    const id = uuid();
    const maxSort =
      db
        .select({ max: branches.sortOrder })
        .from(branches)
        .all()
        .reduce((m, r) => Math.max(m, r.max ?? 0), 0) + 1;

    db.insert(branches)
      .values({
        id,
        name: body.name.trim(),
        address: body.address?.trim() || null,
        phone: body.phone?.trim() || null,
        sortOrder: maxSort,
        published: true,
      })
      .run();

    const branch = db.select().from(branches).where(eq(branches.id, id)).get();
    return NextResponse.json({ branch }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      id?: string;
      published?: boolean;
    };
    if (!body.id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const db = getDb();
    if (body.published !== undefined) {
      db.update(branches)
        .set({ published: body.published })
        .where(eq(branches.id, body.id))
        .run();
    }

    const branch = db.select().from(branches).where(eq(branches.id, body.id)).get();
    return NextResponse.json({ branch });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
