"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/marketing", label: "Marketing" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/feed", label: "Product Feed" },
  { href: "/admin/settings", label: "Settings" },
];

type AdminSidebarProps = {
  email?: string;
  open?: boolean;
  onClose?: () => void;
  mobile?: boolean;
};

export function AdminSidebar({
  email,
  open = false,
  onClose,
  mobile = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function handleNavClick() {
    onClose?.();
  }

  const content = (
    <>
      <div className="border-b border-leaf-100 px-4 py-5">
        <Link
          href="/admin"
          className="font-display text-lg font-semibold text-leaf-800"
          onClick={handleNavClick}
        >
          Milan Admin
        </Link>
        {email && (
          <p className="mt-1 truncate text-xs text-soil-700/60">{email}</p>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className={cn(
                "mb-0.5 block rounded-md px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-leaf-100 text-leaf-900"
                  : "text-soil-700/80 hover:bg-leaf-50 hover:text-leaf-800"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-leaf-100 p-3">
        <Link
          href="/"
          onClick={handleNavClick}
          className="mb-2 block px-3 py-2 text-sm text-soil-700/70 hover:text-leaf-700"
        >
          View storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-md px-3 py-2 text-left text-sm text-soil-700/70 hover:bg-leaf-50 hover:text-leaf-800"
        >
          Log out
        </button>
      </div>
    </>
  );

  if (mobile) {
    return (
      <>
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={onClose}
            aria-hidden
          />
        )}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-leaf-200 bg-white shadow-lg transition-transform duration-200 ease-out md:hidden",
            open ? "translate-x-0" : "-translate-x-full pointer-events-none"
          )}
        >
          {content}
        </aside>
      </>
    );
  }

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-leaf-200 bg-white/80 md:flex">
      {content}
    </aside>
  );
}
