import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { banners } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

const BANNER_STATUSES = ["draft", "scheduled", "live", "ended"] as const;
const BANNER_PLACEMENTS = ["hero", "promo"] as const;

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = getDb();
  const allBanners = db.select().from(banners).all();
  return NextResponse.json({ banners: allBanners });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      name?: string;
      headline?: string;
      subcopy?: string | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
      desktopImageUrl?: string;
      mobileImageUrl?: string | null;
      placement?: string;
      status?: string;
      startsAt?: string | null;
      endsAt?: string | null;
      sortOrder?: number;
    };

    if (!body.name?.trim() || !body.headline?.trim() || !body.desktopImageUrl?.trim()) {
      return NextResponse.json(
        { error: "name, headline, and desktopImageUrl are required" },
        { status: 400 }
      );
    }

    const placement = body.placement ?? "hero";
    if (!BANNER_PLACEMENTS.includes(placement as (typeof BANNER_PLACEMENTS)[number])) {
      return NextResponse.json({ error: "Invalid placement" }, { status: 400 });
    }

    const status = body.status ?? "draft";
    if (!BANNER_STATUSES.includes(status as (typeof BANNER_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = getDb();
    const id = uuid();

    db.insert(banners)
      .values({
        id,
        name: body.name.trim(),
        headline: body.headline.trim(),
        subcopy: body.subcopy?.trim() || null,
        ctaLabel: body.ctaLabel?.trim() || null,
        ctaHref: body.ctaHref?.trim() || null,
        desktopImageUrl: body.desktopImageUrl.trim(),
        mobileImageUrl: body.mobileImageUrl?.trim() || null,
        placement,
        status,
        startsAt: body.startsAt?.trim() || null,
        endsAt: body.endsAt?.trim() || null,
        sortOrder: Number(body.sortOrder ?? 0),
      })
      .run();

    const banner = db.select().from(banners).where(eq(banners.id, id)).get();
    return NextResponse.json({ banner }, { status: 201 });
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
      name?: string;
      headline?: string;
      subcopy?: string | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
      desktopImageUrl?: string;
      mobileImageUrl?: string | null;
      placement?: string;
      status?: string;
      startsAt?: string | null;
      endsAt?: string | null;
      sortOrder?: number;
    };
    if (!body.id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const db = getDb();
    const existing = db.select().from(banners).where(eq(banners.id, body.id)).get();
    if (!existing) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    }

    if (body.status !== undefined) {
      if (!BANNER_STATUSES.includes(body.status as (typeof BANNER_STATUSES)[number])) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
    }
    if (body.placement !== undefined) {
      if (!BANNER_PLACEMENTS.includes(body.placement as (typeof BANNER_PLACEMENTS)[number])) {
        return NextResponse.json({ error: "Invalid placement" }, { status: 400 });
      }
    }

    db.update(banners)
      .set({
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.headline !== undefined ? { headline: body.headline.trim() } : {}),
        ...(body.subcopy !== undefined ? { subcopy: body.subcopy?.trim() || null } : {}),
        ...(body.ctaLabel !== undefined ? { ctaLabel: body.ctaLabel?.trim() || null } : {}),
        ...(body.ctaHref !== undefined ? { ctaHref: body.ctaHref?.trim() || null } : {}),
        ...(body.desktopImageUrl !== undefined
          ? { desktopImageUrl: body.desktopImageUrl.trim() }
          : {}),
        ...(body.mobileImageUrl !== undefined
          ? { mobileImageUrl: body.mobileImageUrl?.trim() || null }
          : {}),
        ...(body.placement !== undefined ? { placement: body.placement } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.startsAt !== undefined ? { startsAt: body.startsAt?.trim() || null } : {}),
        ...(body.endsAt !== undefined ? { endsAt: body.endsAt?.trim() || null } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(banners.id, body.id))
      .run();
    const banner = db.select().from(banners).where(eq(banners.id, body.id)).get();
    return NextResponse.json({ banner });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const db = getDb();
    const existing = db.select().from(banners).where(eq(banners.id, body.id)).get();
    if (!existing) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    }

    db.delete(banners).where(eq(banners.id, body.id)).run();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
