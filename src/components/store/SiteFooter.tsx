"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-leaf-100 bg-leaf-950 text-leaf-50">
      <div className="container-page grid gap-8 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl">Milan Nursery</p>
          <p className="mt-3 max-w-sm text-sm text-leaf-100/80">
            Plants, pots, and calm guidance for valley homes. Cash on delivery.
            Grown with care.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Explore</p>
          <div className="mt-3 flex flex-col gap-2 text-leaf-100/80">
            <Link href="/shop">Shop</Link>
            <Link href="/landscaping">Landscaping</Link>
            <Link href="/subscriptions">Subscriptions</Link>
            <Link href="/blog">Care journal</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Visit</p>
          <p className="mt-3 text-leaf-100/80">
            Three nursery locations across Kathmandu Valley.
          </p>
          <Link href="/#nurseries" className="mt-3 inline-block text-leaf-200 underline">
            See locations
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-leaf-100/60">
        © {new Date().getFullYear()} Milan Nursery
      </div>
    </footer>
  );
}
