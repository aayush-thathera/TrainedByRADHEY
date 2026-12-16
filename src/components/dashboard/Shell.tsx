"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClawMark, Close, Logout, Menu } from "@/components/ui/icons";
import { cn } from "@/lib/format";

export interface ShellNavItem {
  href: string;
  label: string;
  badge?: number;
}

export function Shell({
  area,
  brand,
  user,
  nav,
  children,
  banner,
}: {
  area: "Member" | "Admin";
  brand: string;
  user: { name: string; email: string };
  nav: ShellNavItem[];
  children: React.ReactNode;
  banner?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.assign("/");
  }

  const isActive = (href: string) => (href === "/dashboard" || href === "/admin" ? pathname === href : pathname.startsWith(href));

  const sidebar = (
    <nav aria-label={`${area} navigation`} className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-6 py-6">
        <ClawMark size={26} className="text-ember" />
        <span className="font-display text-xl font-extrabold tracking-[0.06em]">{brand}</span>
      </Link>
      <p className="px-6 pb-3 text-[0.62rem] font-bold uppercase tracking-[0.24em] text-mute">{area}</p>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {nav.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              className={cn(
                "flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive(n.href) ? "bg-ember text-black" : "text-white/75 hover:bg-white/5 hover:text-white",
              )}
            >
              {n.label}
              {!!n.badge && (
                <span className={cn("min-w-6 rounded-full px-2 py-0.5 text-center text-[0.65rem] font-bold", isActive(n.href) ? "bg-black text-ember" : "bg-ember text-black")}>{n.badge}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-bold">{user.name}</p>
        <p className="truncate text-xs text-mute">{user.email}</p>
        <div className="mt-3 flex gap-2">
          <Link href="/" className="flex-1 border border-white/15 px-3 py-2 text-center text-[0.65rem] font-bold uppercase tracking-[0.14em] hover:border-white/40">
            Website
          </Link>
          <button onClick={logout} className="flex flex-1 items-center justify-center gap-1.5 border border-white/15 px-3 py-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] hover:border-ember hover:text-ember">
            <Logout size={14} /> Log out
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-ink lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-white/[0.07] bg-coal lg:block">{sidebar}</aside>
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-coal px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <ClawMark size={22} className="text-ember" />
          <span className="font-display text-lg font-extrabold">{brand}</span>
        </Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center">
          <Menu size={22} />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-coal">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-5 right-3 grid h-9 w-9 place-items-center">
              <Close size={20} />
            </button>
            {sidebar}
          </div>
        </div>
      )}
      <main id="main" className="min-w-0">
        {banner}
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">{children}</div>
      </main>
    </div>
  );
}
