"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut, LayoutDashboard, ChevronDown, ShieldCheck } from "lucide-react";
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
    { href: "/kategori", label: "Kategori", enabled: true },
    {
      href: "/pembuatan-website",
      label: "Jasa Pembuatan Website",
      enabled: features.enableWebsiteService,
    },
    { href: "/cek-sertifikat", label: "Cek Sertifikat", enabled: true },
    { href: "/cek-pendaftaran", label: "Cek Status", enabled: true },
  ];

  const categoryQuickItems = [
    {
      href: "/toefl",
      label: "TOEFL ITP Prediction Test",
      enabled: features.enableToefl,
    },
    {
      href: "/kursus-excel",
      label: "Kursus Excel untuk Tes Kerja",
      enabled: features.enableExcelCourse,
    },
    {
      href: "/pembuatan-website",
      label: "Jasa Pembuatan Website",
      enabled: features.enableWebsiteService,
    },
    {
      href: "/solusi-it",
      label: "Sistem Informasi & IT",
      enabled: features.enableWebSolutions,
    },
    {
      href: "/lms",
      label: "Layanan LMS",
      enabled: features.enableLmsServices,
    },
    {
      href: "/kelas",
      label: "Kelas Online",
      enabled: features.enableOnlineClasses,
    },
  ].filter((item) => item.enabled || isAdmin);

  // Untuk pengunjung umum & non-admin, hanya tampilkan menu yang diaktifkan.
  const navItems = rawNavItems.filter((item) => item.enabled || isAdmin);

  const canRegister =
    features.enableToefl ||
    features.enableExcelCourse ||
    features.enableOnlineClasses;
  const registerHref = "/daftar";
  const registerLabel = "Daftar";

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

        <nav className={`${desktopFlexCls} min-w-0 items-center gap-1`}>
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/kategori"
                  ? pathname.startsWith("/kategori") ||
                    pathname.startsWith("/toefl") ||
                    pathname.startsWith("/kursus-excel") ||
                    pathname.startsWith("/kelas") ||
                    pathname.startsWith("/lms") ||
                    pathname.startsWith("/pembuatan-website") ||
                    pathname.startsWith("/solusi-it")
                  : pathname.startsWith(item.href);

            if (item.href === "/kategori") {
              return (
                <div key={item.href} className="group relative">
                  <Link
                    href="/kategori"
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span>Kategori</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition group-hover:rotate-180" />
                  </Link>

                  <div className="pointer-events-none invisible absolute left-0 top-full z-50 translate-y-1 pt-1.5 opacity-0 transition-all duration-200 ease-out group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none">
                    <div className="w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                      <Link
                        href="/kategori"
                        className="block rounded-xl px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-50"
                      >
                        Program &amp; Layanan &rarr;
                      </Link>
                      <div className="my-1 border-t border-slate-100" />
                      {categoryQuickItems.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                        >
                          <span>{sub.label}</span>
                          {!sub.enabled && isAdmin && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Off
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.href === "/cek-sertifikat" && (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                )}
                <span>{item.label}</span>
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
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 ${mobileToggleCls}`}
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        aria-hidden={!open}
        className={`dl-accordion-panel border-t bg-white ${mobileToggleCls} ${
          open
            ? "pointer-events-auto border-slate-200"
            : "pointer-events-none border-transparent"
        }`}
        data-open={open ? "true" : "false"}
      >
        <div className="dl-accordion-inner">
          <div
            className={`px-4 py-3 transition-transform duration-200 ease-out motion-reduce:transition-none ${
              open ? "translate-y-0" : "-translate-y-1.5"
            }`}
          >
            <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <div key={item.href}>
                <Link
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
                {item.href === "/kategori" && categoryQuickItems.length > 0 && (
                  <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-slate-200 pl-3">
                    {categoryQuickItems.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <span>{sub.label}</span>
                        {!sub.enabled && isAdmin && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Off
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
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
        </div>
      </div>
    </header>
  );
}
