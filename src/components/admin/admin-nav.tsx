"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Package,
  ShoppingCart,
  Tags,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/ads", label: "Video ads", icon: Megaphone },
  { href: "/admin/wholesale", label: "Wholesale", icon: Users },
  { href: "/admin/customers", label: "Customers", icon: UserRound },
  { href: "/admin/branches", label: "Branches", icon: Building2 },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
];

export function AdminNav({ userName, pendingWholesale = 0 }: { userName: string; pendingWholesale?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  }

  const nav = (
    <>
      <Link href="/" className="flex items-center gap-2.5 px-2 py-1">
        <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-cream text-forest">
          <Package className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-saffron" />
        </span>
        <span className="leading-none">
          <span className="block font-display text-xl font-bold text-cream">{site.name}</span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-cream/40">
            Admin panel
          </span>
        </span>
      </Link>

      <nav className="mt-6 space-y-1">
        {links.map((link) => {
          const active = isActive(link.href, link.exact);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-cream text-forest" : "text-cream/70 hover:bg-white/10 hover:text-cream"
              )}
            >
              <link.icon className="h-4 w-4" />
              <span className="flex-1">{link.label}</span>
              {link.href === "/admin/wholesale" && pendingWholesale > 0 && (
                <span className="rounded-full bg-saffron px-2 py-0.5 text-[10px] font-black text-forest">
                  {pendingWholesale}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-1 border-t border-white/10 pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-cream/70 transition hover:bg-white/10 hover:text-cream"
        >
          <ExternalLink className="h-4 w-4" /> View store
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </form>
      </div>

      <div className="mt-auto hidden rounded-2xl bg-white/5 p-3 lg:block">
        <p className="text-[10px] uppercase tracking-wider text-cream/40">Signed in as</p>
        <p className="mt-1 truncate text-xs font-semibold text-cream">{userName}</p>
      </div>
    </>
  );

  return (
    <>
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-60 flex-col bg-deep p-4 lg:flex">{nav}</aside>

      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-cream">
            <Package className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold text-ink">{site.name} Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-ink"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <aside className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-deep p-4 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ms-auto grid h-10 w-10 place-items-center rounded-full bg-white/10 text-cream"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
          {nav}
        </aside>
      )}
    </>
  );
}
