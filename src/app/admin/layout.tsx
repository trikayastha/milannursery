import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { AdminLayoutClient } from "./AdminLayoutClient";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Milan Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getAdminSession();
  const plainSession = {
    adminId: session.adminId,
    email: session.email,
    name: session.name,
    isLoggedIn: Boolean(session.isLoggedIn),
  };

  return (
    <AdminLayoutClient session={plainSession}>{children}</AdminLayoutClient>
  );
}
