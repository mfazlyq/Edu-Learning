"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import type { FeatureFlags } from "@/lib/features";

interface NavbarProps {
  businessName: string;
  features: FeatureFlags;
  user: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export default function Navbar({ businessName, features, user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const rawNavItems = [
    { href: "/", label: "Beranda", enabled: true },
    {
      href: "/solusi-it",
      label: "Web & Sistem",
      enabled: features.enableWebSolutions,
    },
    {
      href: "/lms",
      label: "Layanan LMS",
      enabled: features.enableLmsServices,
    },
    {
      href: "/toefl",
      label: "TOEFL Prediction",
      enabled: features.enableToefl,
    },
    {
      href: "/toefl/materi",
      label: "E-Book Materi",
      enabled: features.enableToefl,
    },
    {
      href: "/kelas",
      label: "Kelas Online",
      enabled: features.enableOnlineClasses,
    },
    { href: "/cek-pendaftaran", label: "Cek Status", enabled: true },
  ];

  // Untuk pengunjung umum & non-admin, hanya tampilkan menu yang diaktifkan.
  const navItems = rawNavItems.filter((item) => item.enabled || isAdmin);

  const canRegister = features.enableToefl || features.enableOnlineClasses;
  const registerHref =
    features.enableToefl && !features.enableOnlineClasses
      ? "/daftar?serviceType=TOEFL_PREDICTION"
      : "/daftar";
  const registerLabel =
    features.enableToefl && !features.enableOnlineClasses
      ? "Daftar TOEFL"
      : "Daftar Program";

  const isDenseNav = navItems.length > 5;
  const desktopFlexCls = isDenseNav ? "hidden xl:flex" : "hidden lg:flex";
  const mobileToggleCls = isDenseNav ? "xl:hidden" : "lg:hidden";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/digilearn-logo.jpg"
            alt={businessName}
            className="h-8 w-auto shrink-0 object-contain sm:h-9"
          />
          <div
            className={`hidden whitespace-nowrap border-l border-slate-200 pl-2.5 ${
              isDenseNav ? "2xl:block" : "sm:block"
            }`}
          >
            <span className="block text-xs font-bold tracking-tight text-slate-900">
              {businessName}
            </span>
            <span className="block text-[10px] font-medium text-slate-500">
              Digital Learning &amp; Certification
            </span>
          </div>
        </Link>

        <nav className={`${desktopFlexCls} min-w-0 items-center gap-0.5 xl:gap-1`}>
          {navItems.map((item) => {
            const active =
              item.href === "/" || item.href === "/toefl"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition xl:px-3 xl:text-sm ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span>{item.label}</span>
                {!item.enabled && isAdmin && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    Off
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className={`${desktopFlexCls} shrink-0 items-center gap-2`}>
          {(canRegister || isAdmin) && (
            <Link
              href={registerHref}
              className="whitespace-nowrap rounded-lg bg-brand-600 px-3 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-brand-700 xl:px-3.5 xl:text-sm"
            >
              {registerLabel}
            </Link>
          )}
          {user ? (
            <>
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/portal-saya"}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 xl:text-sm"
              >
                <LayoutDashboard className="h-4 w-4 text-brand-600" />
                {user.role === "ADMIN" ? "Admin" : "Portal Saya"}
              </Link>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 xl:text-sm"
            >
              Masuk
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className={`rounded-lg p-2 text-slate-600 hover:bg-slate-100 ${mobileToggleCls}`}
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          className={`border-t border-slate-200 bg-white px-4 py-3 ${mobileToggleCls}`}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <span>{item.label}</span>
                {!item.enabled && isAdmin && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    Nonaktif
                  </span>
                )}
              </Link>
            ))}
            {(canRegister || isAdmin) && (
              <Link
                href={registerHref}
                onClick={() => setOpen(false)}
                className="mt-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white"
              >
                {registerLabel}
              </Link>
            )}
            {user ? (
              <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-2">
                <Link
                  href={user.role === "ADMIN" ? "/admin" : "/portal-saya"}
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700"
                >
                  {user.role === "ADMIN" ? "Dashboard Admin" : "Portal Saya"}
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
