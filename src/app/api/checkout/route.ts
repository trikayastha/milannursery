import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { createOrder, OrderError } from "@/lib/orders";
import { InventoryError } from "@/lib/inventory";
import { z } from "zod";

const schema = z.object({
  customerName: z.string().min(1),
  customerPhone: z.string().min(1),
  customerEmail: z.string().email().optional().or(z.literal("")),
  marketingEmail: z.string().email().optional().or(z.literal("")),
  marketingConsent: z.boolean().optional(),
  deliveryAddress: z.string().min(1),
  deliveryNotes: z.string().optional(),
  couponCode: z.string().optional(),
  idempotencyKey: z.string().optional(),
  lines: z
    .array(
      z.union([
        z.object({
          type: z.literal("variant"),
          variantId: z.string(),
          quantity: z.number().int().positive(),
        }),
        z.object({
          type: z.literal("combo"),
          comboId: z.string(),
          quantity: z.number().int().positive(),
        }),
      ])
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const order = createOrder(getDb(), {
      ...data,
      customerEmail: data.customerEmail || undefined,
      marketingEmail: data.marketingEmail || undefined,
    });
    return NextResponse.json({
      orderNumber: order.orderNumber,
      id: order.id,
      total: order.total,
    });
  } catch (err) {
    const message =
      err instanceof OrderError || err instanceof InventoryError
        ? err.message
        : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
