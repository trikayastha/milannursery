import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { requireAdminApi } from "@/lib/admin-api";
import {
  transitionOrderStatus,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/orders";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    const body = (await request.json()) as { status?: string };
    if (!body.status || !ORDER_STATUSES.includes(body.status as OrderStatus)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = getDb();
    const order = transitionOrderStatus(
      db,
      id,
      body.status as OrderStatus,
      auth.session.adminId
    );
    return NextResponse.json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
