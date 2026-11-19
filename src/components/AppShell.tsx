"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "./Logo";
import { logout } from "@/app/(app)/actions";
import type { Profile } from "@/lib/auth";

const MENU = [
  { href: "/dashboard", label: "Dashboard", owner: false },
  { href: "/barang", label: "Data Barang", owner: false },
  { href: "/barang-masuk", label: "Barang Masuk", owner: false },
  { href: "/barang-keluar", label: "Barang Keluar", owner: false },
  { href: "/supplier", label: "Supplier", owner: true },
  { href: "/user", label: "Kelola User", owner: true },
  { href: "/laporan", label: "Laporan", owner: true },
  { href: "/pengaturan", label: "Pengaturan", owner: true },
];

export default function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = MENU.filter((m) => !m.owner || profile.role === "owner");
  const title = items.find((m) => pathname === m.href || pathname.startsWith(m.href + "/"))?.label ?? "VelStock";

  return (
    <div className="min-h-screen">
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[230px] flex-col bg-nav text-[#C9D6EC] transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <LogoMark size={36} />
          <div>
            <div className="text-[21px] font-bold leading-none text-white">
              Vel<span className="text-[#7BA2F3]">Stock</span>
            </div>
            <div className="mt-1 text-[11px] text-[#8FA6CC]">Inventaris Toko Bangunan</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {items.map((m) => {
            const active = pathname === m.href || pathname.startsWith(m.href + "/");
            return (
              <Link
                key={m.href} href={m.href} onClick={() => setOpen(false)}
                className={`block rounded-lg border-l-[3px] px-3.5 py-2.5 text-sm font-medium ${
                  active
                    ? "border-[#7BA2F3] bg-[#1B3F7A] text-white"
                    : "border-transparent text-[#B6C6E3] hover:bg-[#13305F] hover:text-white"
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>
        <form action={logout} className="border-t border-[#1A3566] p-4">
          <button className="text-sm font-semibold text-white hover:underline">Keluar</button>
        </form>
      </aside>

      {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-[230px]">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-surface px-4 py-3 lg:px-7 lg:py-4">
          <button
            onClick={() => setOpen((o) => !o)} aria-label="Menu"
            className="grid size-9 place-items-center rounded-lg border border-line lg:hidden"
          >
            ☰
          </button>
          <h1 className="flex-1 text-xl font-bold">{title}</h1>
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right leading-tight sm:block">
              <div className="text-sm font-semibold">{profile.nama}</div>
              <div className="text-xs capitalize text-muted">{profile.role}</div>
            </div>
            <div className="grid size-9 place-items-center rounded-full bg-brand font-bold text-white">
              {profile.nama.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
