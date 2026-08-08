import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { z } from "zod";

const schema = z.object({
  type: z.enum([
    "out_of_valley",
    "landscaping_consultation",
    "monthly_gardener",
    "subscription",
    "availability",
  ]),
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  payload: z.record(z.any()).optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const id = uuid();
  getDb()
    .insert(leads)
    .values({
      id,
      type: data.type,
      status: "new",
      name: data.name,
      phone: data.phone || null,
      email: data.email || null,
      payloadJson: JSON.stringify(data.payload ?? {}),
    })
    .run();
  return NextResponse.json({ id, ok: true });
}
