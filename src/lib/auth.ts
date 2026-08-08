import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  sessionOptions,
  type AdminSessionData,
} from "@/lib/session";

export type { AdminSessionData };
export { sessionOptions };

export async function getAdminSession() {
  return getIronSession<AdminSessionData>(await cookies(), sessionOptions);
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session.isLoggedIn || !session.adminId) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function loginAdmin(email: string, password: string) {
  const db = getDb();
  const user = db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email.toLowerCase().trim()))
    .get();
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  const session = await getAdminSession();
  session.adminId = user.id;
  session.email = user.email;
  session.name = user.name;
  session.isLoggedIn = true;
  await session.save();
  return user;
}

export async function logoutAdmin() {
  const session = await getAdminSession();
  session.destroy();
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
