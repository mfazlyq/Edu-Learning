"use client";

import { useState } from "react";
import {
  ArrowRight,
  BarChart2,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileCheck2,
  FileText,
  FolderKanban,
  Home,
  LayoutDashboard,
  MoreHorizontal,
  Search,
  Settings,
  Sparkles,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

type SidebarMenu =
  | "Dashboard"
  | "Karyawan"
  | "Keuangan"
  | "Proyek"
  | "Dokumen"
  | "Laporan"
  | "Pengaturan";

type ApprovalStatus = "Disetujui" | "Menunggu" | "Perlu Ditinjau";

interface ApprovalItem {
  id: string;
  title: string;
  code: string;
  requester: string;
  avatar: string;
  date: string;
  status: ApprovalStatus;
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: "cuti-1",
    title: "Pengajuan Cuti Karyawan",
    code: "CT-2481 · HR",
    requester: "Sari Wulandari",
    avatar: "/images/website-cat01/mentor-nadia.jpg",
    date: "12 Mei 2025",
    status: "Disetujui",
  },
  {
    id: "fin-1",
    title: "Laporan Keuangan Q1",
    code: "FIN-2025-089 · Keuangan",
    requester: "Budi Santoso",
    avatar: "/images/website-cat01/mentor-rizky.jpg",
    date: "11 Mei 2025",
    status: "Menunggu",
  },
  {
    id: "prj-1",
    title: "Permintaan Anggaran Proyek",
    code: "PRJ-2025-032 · Proyek",
    requester: "Dewi Lestari",
    avatar: "/images/website-cat01/kelasku-hero.jpg",
    date: "11 Mei 2025",
    status: "Menunggu",
  },
  {
    id: "vnd-1",
    title: "Pembaruan Kontrak Vendor",
    code: "VND-2025-041 · Pengadaan",
    requester: "Rizky Ramadhan",
    avatar: "/images/website-cat01/mentor-dimas.jpg",
    date: "10 Mei 2025",
    status: "Perlu Ditinjau",
  },
];

const PROJECT_PROGRESS = [
  {
    name: "Revitalisasi Gudang Jakarta",
    meta: "PRJ-2025-014 · Tim Logistik",
    percent: 82,
    icon: Truck,
  },
  {
    name: "Aplikasi Mobile Layanan",
    meta: "PRJ-2025-021 · Tim IT",
    percent: 64,
    icon: Briefcase,
  },
  {
    name: "Rebranding & Website Korporat",
    meta: "PRJ-2025-008 · Tim Marketing",
    percent: 47,
    icon: Building2,
  },
  {
    name: "Ekspansi Kantor Surabaya",
    meta: "PRJ-2025-027 · Tim Operasional",
    percent: 29,
    icon: FolderKanban,
  },
];

const BUDGET_SERIES = {
  "2025": [
    { month: "Jan", pct: 26, value: "Rp 1,82 M" },
    { month: "Feb", pct: 34, value: "Rp 2,38 M" },
    { month: "Mar", pct: 58, value: "Rp 4,06 M" },
    { month: "Apr", pct: 64, value: "Rp 4,48 M" },
    { month: "Mei", pct: 68, value: "Rp 4,76 M" },
  ],
  "2024": [
    { month: "Jan", pct: 21, value: "Rp 1,35 M" },
    { month: "Feb", pct: 31, value: "Rp 2,01 M" },
    { month: "Mar", pct: 46, value: "Rp 2,99 M" },
    { month: "Apr", pct: 55, value: "Rp 3,57 M" },
    { month: "Mei", pct: 61, value: "Rp 3,96 M" },
  ],
} as const;

function SatuSistemLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-[#8B1E2F] shadow-xs">
        <span className="text-[13px] font-black tracking-tighter text-[#FAF6EF]">
          S
        </span>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-extrabold tracking-tight text-white ${
            compact ? "text-[13px]" : "text-[14px]"
          }`}
        >
          SatuSistem
        </span>
        {!compact && (
          <span className="block text-[9.5px] font-medium text-[#F5D6D9]/80">
            Sistem Informasi Perusahaan
          </span>
        )}
      </div>
    </div>
  );
}

function getStatusBadgeClass(status: ApprovalStatus) {
  switch (status) {
    case "Disetujui":
      return "bg-[#E6F7EE] text-[#15803D] ring-1 ring-[#BBF7D0]";
    case "Menunggu":
      return "bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#FDE68A]";
    case "Perlu Ditinjau":
      return "bg-[#FFE4E6] text-[#9F1239] ring-1 ring-[#FECDD3]";
  }
}

/**
 * Thumbnail kartu Kategori 07 (Sistem Informasi - SatuSistem V5 Maroon).
 */
export function SimpleSisfoCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="flex h-full w-full overflow-hidden bg-[#FAF6EF] text-[#2B2B2E] select-none"
    >
      {/* Left Maroon Sidebar */}
      <aside className="flex w-[76px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#6B0F1A] to-[#4F0912] p-2 text-white">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 px-0.5">
            <span className="flex h-4 w-4 items-center justify-center rounded-md bg-[#8B1E2F] text-[8px] font-black ring-1 ring-white/25">
              S
            </span>
            <span className="truncate text-[8px] font-extrabold">SatuSistem</span>
          </div>
          <div className="space-y-1 text-[7px] font-semibold text-white/75">
            <div className="flex items-center gap-1 rounded-md bg-[#8B1E2F] px-1.5 py-1 text-white shadow-xs">
              <LayoutDashboard className="h-2.5 w-2.5" />
              <span>Dashboard</span>
            </div>
            <div className="flex items-center gap-1 px-1.5 py-0.5">
              <Users className="h-2.5 w-2.5" />
              <span>Karyawan</span>
            </div>
            <div className="flex items-center gap-1 px-1.5 py-0.5">
              <CreditCard className="h-2.5 w-2.5" />
              <span>Keuangan</span>
            </div>
            <div className="flex items-center gap-1 px-1.5 py-0.5">
              <FolderKanban className="h-2.5 w-2.5" />
              <span>Proyek</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white/10 p-1 text-[6.5px] text-[#FAF6EF]">
          <p className="font-bold truncate">Andi Pratama</p>
          <p className="text-[5.5px] opacity-75 truncate">Administrator</p>
        </div>
      </aside>

      {/* Main Content Miniature */}
      <div className="flex flex-1 flex-col justify-between p-2.5 gap-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9.5px] font-extrabold text-[#2B2B2E]">
              Ringkasan Operasional
            </p>
            <p className="text-[6.5px] text-[#6B7280]">
              Andi Pratama · Contoh tampilan
            </p>
          </div>
          <span className="rounded-md border border-[#E6DACB] bg-white px-1.5 py-0.5 text-[6px] font-semibold text-[#6B0F1A]">
            Mei 2025
          </span>
        </div>

        {/* 4 KPI boxes */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: "Karyawan", value: "248" },
            { label: "Proyek", value: "36" },
            { label: "Anggaran", value: "68%" },
            { label: "Dokumen", value: "14" },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-lg border border-[#EAE0D3] bg-white px-1.5 py-1.5"
            >
              <p className="text-[6px] font-semibold text-[#78716C]">{k.label}</p>
              <p className="text-[9.5px] font-extrabold text-[#2B2B2E]">{k.value}</p>
            </div>
          ))}
        </div>

        {/* Middle Chart + Donut */}
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-7 rounded-lg border border-[#EAE0D3] bg-white p-1.5">
            <div className="flex items-center justify-between text-[6.5px] font-bold">
              <span>Realisasi Anggaran</span>
              <span className="rounded bg-[#6B0F1A] px-1 text-[5.5px] text-white">
                Rp 4,76 M
              </span>
            </div>
            <svg viewBox="0 0 140 44" className="mt-1 h-9 w-full">
              <defs>
                <linearGradient id="thumbMaroonArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6B0F1A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#6B0F1A" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="14"
                x2="140"
                y2="14"
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              <path
                d="M 4 36 C 28 32, 42 26, 65 20 C 86 15, 108 16, 136 10 L 136 44 L 4 44 Z"
                fill="url(#thumbMaroonArea)"
              />
              <path
                d="M 4 36 C 28 32, 42 26, 65 20 C 86 15, 108 16, 136 10"
                fill="none"
                stroke="#6B0F1A"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          <div className="col-span-5 flex items-center justify-center gap-1.5 rounded-lg border border-[#EAE0D3] bg-white p-1.5">
            <div className="relative h-9 w-9 shrink-0">
              <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="13"
                  fill="none"
                  stroke="#F1E8DF"
                  strokeWidth="5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="13"
                  fill="none"
                  stroke="#6B0F1A"
                  strokeWidth="5"
                  strokeDasharray="76 100"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="13"
                  fill="none"
                  stroke="#C9A86A"
                  strokeWidth="5"
                  strokeDasharray="6 100"
                  strokeDashoffset="-76"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[7px] font-extrabold text-[#2B2B2E]">
                94%
              </span>
            </div>
            <div className="text-[6px] leading-tight">
              <p className="font-bold text-[#2B2B2E]">Kehadiran</p>
              <p className="text-[#6B7280]">233 Hadir</p>
            </div>
          </div>
        </div>

        {/* Footer progress + approval mini */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-lg border border-[#EAE0D3] bg-white p-1.5">
            <div className="flex items-center justify-between text-[6px] font-bold">
              <span>Gudang Jakarta</span>
              <span className="text-[#6B0F1A]">82%</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[#EFE6DB]">
              <div className="h-full w-[82%] rounded-full bg-[#6B0F1A]" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#EAE0D3] bg-white p-1.5 text-[6px]">
            <span className="truncate font-bold">Laporan Keuangan Q1</span>
            <span className="shrink-0 rounded bg-[#FEF3C7] px-1 py-0.2 font-bold text-[#B45309]">
              Menunggu
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Full-page preview interaktif Kategori 07 (Sistem Informasi - SatuSistem V5 Maroon)
 * Mendukung mode Desktop dan Mobile secara responsif.
 */
export function SimpleSisfoFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";

  const [activeMenu, setActiveMenu] = useState<SidebarMenu>("Dashboard");
  const [selectedYear, setSelectedYear] = useState<"2025" | "2024">("2025");
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(4);
  const [searchQuery, setSearchQuery] = useState("");
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [mobileTab, setMobileTab] = useState<
    "Beranda" | "Karyawan" | "Proyek" | "Dokumen" | "Lainnya"
  >("Beranda");

  const yearPoints = BUDGET_SERIES[selectedYear];
  const activePoint = yearPoints[activeMonthIdx] ?? yearPoints[4];

  const handleToggleApprove = (id: string) => {
    setApprovals((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: row.status === "Disetujui" ? "Menunggu" : "Disetujui",
            }
          : row
      )
    );
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredProjects = PROJECT_PROGRESS.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.meta.toLowerCase().includes(q)
  );
  const filteredApprovals = approvals.filter(
    (a) =>
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.requester.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q)
  );

  // Mobile Layout matching V5 Phone frame
  if (isMobile) {
    return (
      <div
        style={{ fontFamily: JAKARTA_FONT_FAMILY }}
        className="relative flex min-h-full w-full flex-col bg-[#FAF6EF] text-[#2B2B2E] antialiased"
      >
        {/* Top Maroon Header */}
        <header className="bg-gradient-to-br from-[#6B0F1A] via-[#7A1322] to-[#560913] px-4 pt-4 pb-10 text-white">
          <div className="flex items-center justify-between">
            <SatuSistemLogo compact />
            <button
              type="button"
              aria-label="Notifikasi"
              className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C9A86A]" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-[#F5D6D9]/85">
                Selamat pagi,
              </p>
              <h1 className="text-[18px] font-extrabold tracking-tight text-white">
                Andi Pratama
              </h1>
              <span className="mt-1 inline-block rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-[#FDE68A]">
                Contoh tampilan
              </span>
            </div>
            <img
              src="/images/website-cat01/mentor-rizky.jpg"
              alt="Andi Pratama Administrator"
              className="h-11 w-11 rounded-full border-2 border-[#C9A86A] object-cover object-top shadow-sm"
            />
          </div>
        </header>

        {/* Floating 2-column KPIs overlapping header */}
        <div className="-mt-6 px-4 space-y-3 pb-20">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#78716C]">
                <Users className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>Total Karyawan</span>
              </div>
              <p className="mt-1.5 text-[22px] font-extrabold leading-none text-[#2B2B2E]">
                248
              </p>
              <p className="mt-1 text-[10px] font-bold text-[#15803D]">
                ▲ 12 bulan ini
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#78716C]">
                <Briefcase className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>Proyek Berjalan</span>
              </div>
              <p className="mt-1.5 text-[22px] font-extrabold leading-none text-[#2B2B2E]">
                36
              </p>
              <p className="mt-1 text-[10px] font-bold text-[#15803D]">
                ▲ 8 baru
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#78716C]">
                <Wallet className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>Anggaran</span>
              </div>
              <p className="mt-1 text-[18px] font-extrabold text-[#2B2B2E]">68%</p>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFE6DB]">
                <div className="h-full w-[68%] rounded-full bg-[#6B0F1A]" />
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#78716C]">
                <FileText className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>Dokumen</span>
              </div>
              <p className="mt-1 text-[18px] font-extrabold text-[#2B2B2E]">14</p>
              <p className="mt-0.5 text-[9.5px] font-semibold text-[#B45309]">
                6 perlu ditinjau
              </p>
            </div>
          </div>

          {/* Mobile Mini Chart: Realisasi Anggaran */}
          <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-extrabold text-[#2B2B2E]">
                  Realisasi Anggaran
                </h2>
                <p className="text-[10px] font-medium text-[#78716C]">
                  Januari — Mei {selectedYear} · Contoh tampilan
                </p>
              </div>
              <span className="rounded-lg bg-[#6B0F1A] px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                {activePoint.pct}%
              </span>
            </div>

            <svg viewBox="0 0 280 86" className="mt-2 h-20 w-full">
              <defs>
                <linearGradient id="mobMaroonFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6B0F1A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#6B0F1A" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="26"
                x2="280"
                y2="26"
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              <path
                d="M 10 66 C 55 58, 86 48, 138 34 C 188 24, 224 26, 268 18 L 268 82 L 10 82 Z"
                fill="url(#mobMaroonFill)"
              />
              <path
                d="M 10 66 C 55 58, 86 48, 138 34 C 188 24, 224 26, 268 18"
                fill="none"
                stroke="#6B0F1A"
                strokeWidth="2.5"
              />
              <circle cx="268" cy="18" r="4" fill="#6B0F1A" stroke="#fff" strokeWidth="1.5" />
            </svg>
            <div className="flex justify-between text-[9.5px] font-semibold text-[#78716C] px-1">
              {yearPoints.map((pt) => (
                <span key={pt.month}>{pt.month}</span>
              ))}
            </div>
          </div>

          {/* Mobile Kehadiran Ringkas */}
          <div className="flex items-center justify-between rounded-2xl border border-[#EAE0D3] bg-white p-3.5 shadow-xs">
            <div>
              <h2 className="text-[12.5px] font-extrabold text-[#2B2B2E]">
                Kehadiran Karyawan
              </h2>
              <p className="text-[10px] text-[#78716C]">
                233 Hadir · 9 Izin · 6 Terlambat (Contoh)
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 border-[#6B0F1A] bg-[#FAF6EF] text-[11px] font-extrabold text-[#6B0F1A]">
              94%
            </div>
          </div>

          {/* Mobile Persetujuan Menunggu */}
          <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-extrabold text-[#2B2B2E]">
                Persetujuan Menunggu
              </h2>
              <span className="text-[10.5px] font-bold text-[#6B0F1A]">
                Ketuk untuk ubah →
              </span>
            </div>

            <div className="mt-2.5 space-y-2">
              {approvals.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleApprove(item.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#F1E8DD] bg-[#FAF6EF]/60 p-2.5 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAE0D3] bg-white text-[#6B0F1A]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-extrabold text-[#2B2B2E]">
                        {item.title}
                      </p>
                      <p className="truncate text-[9.5px] font-medium text-[#78716C]">
                        {item.requester} · {item.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[9.5px] font-bold ${getStatusBadgeClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Progres Proyek */}
          <div className="rounded-2xl border border-[#EAE0D3] bg-white p-3.5 shadow-xs">
            <h2 className="text-[13px] font-extrabold text-[#2B2B2E]">
              Progres Proyek Utama
            </h2>
            <div className="mt-2.5 space-y-2.5">
              {PROJECT_PROGRESS.slice(0, 3).map((prj) => (
                <div key={prj.name}>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="truncate">{prj.name}</span>
                    <span className="text-[#6B0F1A]">{prj.percent}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-[#EFE6DB]">
                    <div
                      style={{ width: `${prj.percent}%` }}
                      className="h-full rounded-full bg-[#6B0F1A]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky 5-Tab Bottom Navigation */}
        <nav className="sticky bottom-0 z-20 grid grid-cols-5 border-t border-[#E6DACB] bg-white px-2 py-2 text-center shadow-[0_-6px_20px_rgba(43,43,46,0.06)]">
          {[
            { id: "Beranda" as const, icon: Home },
            { id: "Karyawan" as const, icon: Users },
            { id: "Proyek" as const, icon: FolderKanban },
            { id: "Dokumen" as const, icon: FileText },
            { id: "Lainnya" as const, icon: MoreHorizontal },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 text-[9.5px] font-bold ${
                  active ? "text-[#6B0F1A]" : "text-[#78716C]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.id}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // DESKTOP VIEW
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="flex min-h-full w-full bg-[#FAF6EF] text-[#2B2B2E] antialiased"
    >
      {/* 1. SIDEBAR MAROON */}
      <aside className="flex w-[218px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#6B0F1A] via-[#600D17] to-[#4A0911] p-4 text-white">
        <div>
          <div className="pb-4 border-b border-white/10">
            <SatuSistemLogo />
          </div>

          <nav className="mt-4 space-y-1">
            {(
              [
                { label: "Dashboard" as const, icon: LayoutDashboard },
                { label: "Karyawan" as const, icon: Users },
                { label: "Keuangan" as const, icon: CreditCard },
                { label: "Proyek" as const, icon: FolderKanban },
                { label: "Dokumen" as const, icon: FileText },
                { label: "Laporan" as const, icon: BarChart2 },
                { label: "Pengaturan" as const, icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveMenu(item.label)}
                  className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12.5px] transition-all ${
                    isActive
                      ? "bg-[#8B1E2F] font-extrabold text-white shadow-sm"
                      : "font-semibold text-[#F5D6D9]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#C9A86A]" />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4">
          <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#C9A86A]" />
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-white">Butuh Bantuan?</p>
                <p className="text-[9.5px] text-[#F5D6D9]/75">
                  Lihat panduan penggunaan
                </p>
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-white/60" />
          </div>

          <div className="flex items-center justify-between rounded-xl border-t border-white/10 pt-3 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/images/website-cat01/mentor-rizky.jpg"
                alt="Andi Pratama"
                className="h-8 w-8 shrink-0 rounded-full border border-[#C9A86A] object-cover object-top"
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11.5px] font-extrabold text-white">
                  Andi Pratama
                </p>
                <p className="truncate text-[9.5px] text-[#F5D6D9]/75">
                  Administrator · Contoh
                </p>
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-white/60" />
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* 2. TOPBAR & 3. GREETING */}
        <header className="border-b border-[#EAE0D3] bg-[#FCF9F4] px-6 py-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-extrabold tracking-tight text-[#2B2B2E]">
                  Ringkasan Operasional Perusahaan
                </h1>
                <span className="rounded-full border border-[#E5D7C6] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#6B0F1A]">
                  Contoh tampilan
                </span>
              </div>
              <p className="mt-1 text-[12px] font-medium text-[#6B7280]">
                Selamat datang kembali, Andi. Berikut ringkasan aktivitas perusahaan hari ini ({activeMenu}).
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE0D3] bg-white px-3 py-1.5 text-[11px] font-bold text-[#2B2B2E] shadow-2xs">
                  <Calendar className="h-3.5 w-3.5 text-[#6B0F1A]" />
                  Senin, 12 Mei 2025
                </span>
                <button
                  type="button"
                  aria-label="Notifikasi"
                  className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[#EAE0D3] bg-white text-[#2B2B2E] hover:bg-[#FAF6EF]"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#6B0F1A]" />
                </button>
                <div className="flex items-center gap-2 rounded-xl border border-[#EAE0D3] bg-white px-2.5 py-1 shadow-2xs">
                  <img
                    src="/images/website-cat01/mentor-rizky.jpg"
                    alt="Andi Pratama"
                    className="h-6 w-6 rounded-full object-cover object-top"
                  />
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#2B2B2E]">
                      Andi Pratama
                    </p>
                    <p className="text-[9px] font-medium text-[#78716C]">
                      Administrator
                    </p>
                  </div>
                  <ChevronDown className="h-3 w-3 text-[#78716C]" />
                </div>
              </div>

              <div className="flex w-64 items-center justify-between gap-2 rounded-xl border border-[#EAE0D3] bg-white px-3 py-1.5 shadow-2xs">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari data, karyawan, proyek..."
                    className="w-full bg-transparent text-[11px] font-medium text-[#2B2B2E] outline-none placeholder:text-[#9CA3AF]"
                  />
                </div>
                <kbd className="rounded bg-[#FAF6EF] px-1.5 py-0.5 text-[9.5px] font-bold text-[#78716C] ring-1 ring-[#EAE0D3]">
                  ⌘K
                </kbd>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}
        <div className="flex-1 space-y-5 p-6">
          {/* 4. KPI 4 KOLOM */}
          <div className="grid grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF0EE] text-[#6B0F1A]">
                  <Users className="h-4 w-4" />
                </span>
                <span className="text-[11.5px] font-bold text-[#57534E]">
                  Total Karyawan
                </span>
              </div>
              <p className="mt-2.5 text-[28px] font-extrabold leading-none tracking-tight text-[#2B2B2E]">
                248
              </p>
              <p className="mt-2 text-[10.5px] font-bold text-[#15803D]">
                ▲ 12 dari bulan lalu
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF0EE] text-[#6B0F1A]">
                  <Briefcase className="h-4 w-4" />
                </span>
                <span className="text-[11.5px] font-bold text-[#57534E]">
                  Proyek Berjalan
                </span>
              </div>
              <p className="mt-2.5 text-[28px] font-extrabold leading-none tracking-tight text-[#2B2B2E]">
                36
              </p>
              <p className="mt-2 text-[10.5px] font-bold text-[#15803D]">
                ▲ 8 proyek baru
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF0EE] text-[#6B0F1A]">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-[11.5px] font-bold text-[#57534E]">
                  Anggaran Terpakai
                </span>
              </div>
              <p className="mt-2.5 text-[28px] font-extrabold leading-none tracking-tight text-[#2B2B2E]">
                68%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE6DB]">
                <div className="h-full w-[68%] rounded-full bg-[#6B0F1A]" />
              </div>
              <p className="mt-1.5 text-[10px] font-semibold text-[#78716C]">
                Rp 4,76 M dari Rp 7 M
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF0EE] text-[#6B0F1A]">
                  <FileCheck2 className="h-4 w-4" />
                </span>
                <span className="text-[11.5px] font-bold text-[#57534E]">
                  Dokumen Menunggu
                </span>
              </div>
              <p className="mt-2.5 text-[28px] font-extrabold leading-none tracking-tight text-[#2B2B2E]">
                14
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[10.5px] font-bold text-[#B45309]">
                <span className="h-2 w-2 rounded-full bg-[#D97706]" />
                6 perlu ditinjau hari ini
              </p>
            </div>
          </div>

          {/* 5. REALISASI ANGGARAN + KEHADIRAN KARYAWAN */}
          <div className="grid grid-cols-12 gap-4">
            {/* Realisasi Anggaran Chart */}
            <div className="col-span-7 rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-extrabold text-[#2B2B2E]">
                    Realisasi Anggaran
                  </h2>
                  <p className="text-[11px] font-medium text-[#78716C]">
                    Januari — Mei {selectedYear} · Contoh tampilan
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-3 text-[10.5px] font-semibold text-[#57534E]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#6B0F1A]" />
                      Realisasi
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-3 border-t border-dashed border-[#9CA3AF]" />
                      Target
                    </span>
                  </div>
                  <select
                    aria-label="Pilih tahun realisasi anggaran"
                    value={selectedYear}
                    onChange={(e) =>
                      setSelectedYear(e.target.value as "2025" | "2024")
                    }
                    className="rounded-lg border border-[#EAE0D3] bg-[#FAF6EF] px-2 py-1 text-[11px] font-bold text-[#2B2B2E] outline-none"
                  >
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </select>
                </div>
              </div>

              <div className="relative mt-4">
                <svg viewBox="0 0 420 155" className="h-[155px] w-full overflow-visible">
                  <defs>
                    <linearGradient id="maroonAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6B0F1A" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#6B0F1A" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>

                  {/* Y grid */}
                  {[
                    { y: 20, label: "100%" },
                    { y: 50, label: "75%" },
                    { y: 80, label: "50%" },
                    { y: 110, label: "25%" },
                    { y: 140, label: "0%" },
                  ].map((grid) => (
                    <g key={grid.label}>
                      <line
                        x1="34"
                        y1={grid.y}
                        x2="412"
                        y2={grid.y}
                        stroke="#F1EAE1"
                        strokeWidth="1"
                      />
                      <text
                        x="28"
                        y={grid.y + 3}
                        textAnchor="end"
                        className="fill-[#78716C] text-[9px] font-medium"
                      >
                        {grid.label}
                      </text>
                    </g>
                  ))}

                  {/* Target dashed horizontal line (~60%) */}
                  <line
                    x1="34"
                    y1="68"
                    x2="412"
                    y2="68"
                    stroke="#9CA3AF"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />

                  {/* Dynamic area curve from yearPoints */}
                  {(() => {
                    const coords = yearPoints.map((p, idx) => ({
                      x: 56 + idx * 84,
                      y: 140 - (p.pct / 100) * 120,
                    }));
                    const lineD = coords
                      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`)
                      .join(" ");
                    const areaD = `${lineD} L ${coords[coords.length - 1].x} 140 L ${coords[0].x} 140 Z`;

                    const selCoord = coords[activeMonthIdx] ?? coords[4];
                    return (
                      <>
                        <path d={areaD} fill="url(#maroonAreaGrad)" />
                        <path
                          d={lineD}
                          fill="none"
                          stroke="#6B0F1A"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {coords.map((c, idx) => (
                          <g key={yearPoints[idx].month}>
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r={idx === activeMonthIdx ? 5.5 : 3.5}
                              fill={idx === activeMonthIdx ? "#6B0F1A" : "#fff"}
                              stroke="#6B0F1A"
                              strokeWidth="2"
                              className="cursor-pointer"
                              onClick={() => setActiveMonthIdx(idx)}
                            />
                            <text
                              x={c.x}
                              y="153"
                              textAnchor="middle"
                              className="fill-[#57534E] text-[9.5px] font-bold cursor-pointer"
                              onClick={() => setActiveMonthIdx(idx)}
                            >
                              {yearPoints[idx].month}
                            </text>
                          </g>
                        ))}
                        {/* Callout badge */}
                        <g
                          transform={`translate(${Math.min(selCoord.x - 42, 300)}, ${Math.max(
                            selCoord.y - 46,
                            6
                          )})`}
                        >
                          <rect
                            width="96"
                            height="38"
                            rx="7"
                            fill="#4A0911"
                            className="shadow-md"
                          />
                          <text
                            x="9"
                            y="12"
                            className="fill-[#F5D6D9] text-[8px] font-semibold"
                          >
                            {activePoint.month}
                          </text>
                          <text
                            x="9"
                            y="24"
                            className="fill-white text-[10.5px] font-extrabold"
                          >
                            {activePoint.value}
                          </text>
                          <text
                            x="9"
                            y="34"
                            className="fill-[#FDE68A] text-[7.5px] font-semibold"
                          >
                            {activePoint.pct}% dari target
                          </text>
                        </g>
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>

            {/* Kehadiran Karyawan Donut */}
            <div className="col-span-5 flex flex-col justify-between rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[14.5px] font-extrabold text-[#2B2B2E]">
                    Kehadiran Karyawan
                  </h2>
                  <p className="text-[11px] font-medium text-[#78716C]">
                    Hari ini · Contoh tampilan
                  </p>
                </div>
                <MoreHorizontal className="h-4 w-4 text-[#78716C]" />
              </div>

              <div className="my-2 flex items-center justify-between gap-3">
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="36"
                      fill="none"
                      stroke="#F1E8DF"
                      strokeWidth="13"
                    />
                    {/* 94% Hadir */}
                    <circle
                      cx="50"
                      cy="50"
                      r="36"
                      fill="none"
                      stroke="#6B0F1A"
                      strokeWidth="13"
                      strokeDasharray="165 226.2"
                    />
                    {/* Gold slice Terlambat/Izin accent */}
                    <circle
                      cx="50"
                      cy="50"
                      r="36"
                      fill="none"
                      stroke="#C9A86A"
                      strokeWidth="13"
                      strokeDasharray="46 226.2"
                      strokeDashoffset="-165"
                    />
                    {/* Soft Rose slice */}
                    <circle
                      cx="50"
                      cy="50"
                      r="36"
                      fill="none"
                      stroke="#E2B4B9"
                      strokeWidth="13"
                      strokeDasharray="15.2 226.2"
                      strokeDashoffset="-211"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                    <span className="text-[20px] font-extrabold text-[#2B2B2E]">
                      94%
                    </span>
                    <span className="text-[10px] font-semibold text-[#78716C]">
                      Hadir
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#57534E]">
                      <span className="h-2 w-2 rounded-full bg-[#6B0F1A]" />
                      Hadir
                    </span>
                    <span className="font-extrabold text-[#2B2B2E]">233</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#57534E]">
                      <span className="h-2 w-2 rounded-full bg-[#E2B4B9]" />
                      Izin / Sakit
                    </span>
                    <span className="font-extrabold text-[#2B2B2E]">9</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#57534E]">
                      <span className="h-2 w-2 rounded-full bg-[#C9A86A]" />
                      Terlambat
                    </span>
                    <span className="font-extrabold text-[#2B2B2E]">6</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#F2E9DF] pt-2.5 text-[11px]">
                <span className="font-bold text-[#2B2B2E]">
                  Total 248 karyawan
                </span>
                <button
                  type="button"
                  onClick={() => setActiveMenu("Karyawan")}
                  className="inline-flex items-center gap-1 font-bold text-[#6B0F1A] hover:underline"
                >
                  Lihat Detail <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          {/* 6. PROGRES PROYEK + ANTRIAN PERSETUJUAN */}
          <div className="grid grid-cols-12 gap-4">
            {/* Progres Proyek */}
            <div className="col-span-5 rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-[14.5px] font-extrabold text-[#2B2B2E]">
                  Progres Proyek
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveMenu("Proyek")}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B0F1A] hover:underline"
                >
                  Lihat Semua <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-3.5 space-y-3.5">
                {filteredProjects.map((project) => {
                  const Icon = project.icon;
                  return (
                    <div key={project.name} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#EAE0D3] bg-[#FAF6EF] text-[#6B0F1A]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[12px] font-extrabold text-[#2B2B2E]">
                            {project.name}
                          </p>
                          <span className="text-[11px] font-extrabold text-[#2B2B2E]">
                            {project.percent}%
                          </span>
                        </div>
                        <p className="text-[9.5px] font-medium text-[#78716C]">
                          {project.meta}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFE6DB]">
                            <div
                              style={{ width: `${project.percent}%` }}
                              className="h-full rounded-full bg-[#6B0F1A]"
                            />
                          </div>
                          <span className="text-[9.5px] font-semibold text-[#78716C]">
                            {project.percent}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Antrian Persetujuan */}
            <div className="col-span-7 rounded-2xl border border-[#EAE0D3] bg-white p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-extrabold text-[#2B2B2E]">
                    Antrian Persetujuan
                  </h2>
                  <p className="text-[10.5px] font-medium text-[#78716C]">
                    Dokumen yang memerlukan tindakan Anda (klik badge untuk simulasi setujui)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMenu("Dokumen")}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B0F1A] hover:underline"
                >
                  Lihat Semua <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#EAE0D3] text-[10px] font-bold text-[#78716C]">
                      <th className="py-2 pr-2">Dokumen</th>
                      <th className="py-2 px-2">Pengaju</th>
                      <th className="py-2 px-2">Tanggal</th>
                      <th className="py-2 pl-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3ECE3] text-[11px]">
                    {filteredApprovals.map((row) => (
                      <tr key={row.id} className="hover:bg-[#FAF6EF]/60">
                        <td className="py-2.5 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#EAE0D3] bg-[#FAF6EF] text-[#6B0F1A]">
                              <FileText className="h-3 w-3" />
                            </span>
                            <div>
                              <p className="font-extrabold text-[#2B2B2E]">
                                {row.title}
                              </p>
                              <p className="text-[9.5px] font-medium text-[#78716C]">
                                {row.code}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-1.5">
                            <img
                              src={row.avatar}
                              alt={row.requester}
                              className="h-5 w-5 rounded-full object-cover object-top"
                            />
                            <span className="font-semibold text-[#2B2B2E] whitespace-nowrap">
                              {row.requester}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap font-medium text-[#57534E]">
                          {row.date}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleApprove(row.id)}
                            className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold transition-transform hover:scale-105 ${getStatusBadgeClass(
                              row.status
                            )}`}
                          >
                            {row.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
