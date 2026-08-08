import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session.isLoggedIn || !session.adminId) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session };
}
