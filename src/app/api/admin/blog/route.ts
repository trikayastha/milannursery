import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import slugify from "slugify";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { requireAdminApi } from "@/lib/admin-api";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      title?: string;
      body?: string;
      excerpt?: string;
      coverImageUrl?: string;
      coverImageAlt?: string;
      seoTitle?: string;
      seoDescription?: string;
      tags?: string;
      published?: boolean;
    };

    if (!body.title?.trim() || !body.body?.trim()) {
      return NextResponse.json(
        { error: "title and body are required" },
        { status: 400 }
      );
    }

    const tagsArray = body.tags
      ? body.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const db = getDb();
    const id = uuid();
    const slug = slugify(body.title, { lower: true, strict: true });
    const published = Boolean(body.published);

    db.insert(blogPosts)
      .values({
        id,
        title: body.title.trim(),
        slug: `${slug}-${id.slice(0, 6)}`,
        body: body.body.trim(),
        excerpt: body.excerpt?.trim() || null,
        coverImageUrl: body.coverImageUrl?.trim() || null,
        coverImageAlt: body.coverImageAlt?.trim() || null,
        seoTitle: body.seoTitle?.trim() || null,
        seoDescription: body.seoDescription?.trim() || null,
        tags: JSON.stringify(tagsArray),
        published,
        publishedAt: published ? new Date().toISOString() : null,
      })
      .run();

    const post = db.select().from(blogPosts).where(eq(blogPosts.id, id)).get();
    return NextResponse.json({ post }, { status: 201 });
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
    db.update(blogPosts)
      .set({
        ...(body.published !== undefined
          ? {
              published: body.published,
              publishedAt: body.published ? new Date().toISOString() : null,
            }
          : {}),
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(blogPosts.id, body.id))
      .run();
    const post = db.select().from(blogPosts).where(eq(blogPosts.id, body.id)).get();
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
