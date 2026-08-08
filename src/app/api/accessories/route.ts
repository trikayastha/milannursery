import { NextResponse } from "next/server";
import { getCheckoutAccessories } from "@/lib/catalog";

export async function GET() {
  return NextResponse.json({ accessories: getCheckoutAccessories(6) });
}
