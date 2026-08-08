import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/store/SiteHeader";
import { SiteFooter } from "@/components/store/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Milan Nursery",
    template: "%s | Milan Nursery",
  },
  description:
    "Mobile-first nursery shopping — plants, pots, soil, and expert seasonal care in Kathmandu Valley.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SiteHeader />
        <main className="min-h-[70vh]">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
