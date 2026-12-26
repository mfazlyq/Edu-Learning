"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe,
  HardHat,
  MapPin,
  Menu,
  PhoneCall,
  Send,
  ShieldCheck,
  Star,
  Truck,
  Users,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const CORPORATE_STATS = [
  { value: "15+", label: "Tahun Pengalaman" },
  { value: "250+", label: "Proyek Selesai" },
  { value: "120+", label: "Klien & Mitra" },
  { value: "98%", label: "Tingkat Kepuasan Klien" },
];

const CORPORATE_SERVICES = [
  {
    id: "konstruksi",
    icon: HardHat,
    title: "Konstruksi",
    shortDesc:
      "Pembangunan gedung, infrastruktur, dan fasilitas industri dengan standar kualitas tinggi dan tepat waktu.",
    scope: [
      "Konstruksi bangunan komersial, gedung kantor, & kawasan industri",
      "Perencanaan struktur, MEP, serta pengawasan mutu & K3 lapangan",
      "Renovasi fasilitas terstandar dengan pelaporan progres berkala",
    ],
  },
  {
    id: "logistik",
    icon: Truck,
    title: "Logistik",
    shortDesc:
      "Layanan distribusi, pergudangan, dan manajemen rantai pasok yang efisien di seluruh Indonesia.",
    scope: [
      "Armada pengangkutan antar kota/pulau terjadwal untuk kebutuhan B2B",
      "Pengelolaan gudang distribusi dengan pencatatan stok terintegrasi",
      "Optimasi rute dan jadwal pengiriman lintas koridor industri",
    ],
  },
  {
    id: "konsultan",
    icon: BarChart3,
    title: "Konsultan Bisnis",
    shortDesc:
      "Pendampingan strategi, riset pasar, dan transformasi bisnis untuk pertumbuhan yang berkelanjutan.",
    scope: [
      "Audit proses bisnis, penyusunan SOP divisi, & manajemen proyek",
      "Studi kelayakan ekspansi kawasan serta pemetaan rantai pasok",
      "Pendampingan implementasi tata kelola perusahaan B2B",
    ],
  },
];

const FEATURED_PROJECTS = [
  {
    title: "Menara Perkantoran Sudirman Business Hub",
    division: "Konstruksi",
    location: "Jakarta Selatan — Contoh Proyek",
    image: "/images/website-cat02/project-construction.jpg",
    summary:
      "Pembangunan menara perkantoran 18 lantai berkonsep efisiensi energi dan sistem keamanan gedung modern.",
  },
  {
    title: "Kawasan Gudang & Distribusi Terpadu Cikarang",
    division: "Logistik",
    location: "Bekasi, Jawa Barat — Contoh Proyek",
    image: "/images/website-cat02/project-logistics.jpg",
    summary:
      "Pengembangan serta operasional hub pergudangan modern dengan 24 jalur loading dock untuk distribusi nasional.",
  },
  {
    title: "Kompleks Kantor Pusat & Tata Kelola Korporat",
    division: "Konsultan Bisnis",
    location: "Tangerang & Jakarta — Contoh Proyek",
    image: "/images/website-cat02/office-hq.jpg",
    summary:
      "Integrasi standar ISO 9001 dan sistem manajemen operasional lintas unit untuk perusahaan manufaktur & jasa.",
  },
];

const LEGAL_CREDENTIALS = [
  {
    icon: FileCheck2,
    tag: "Contoh tampilan",
    title: "NIB & Legalitas PT Contoh",
    detail:
      "Nomor Induk Berusaha (NIB Contoh: 0220001928374), Akta Pendirian Perseroan Terbatas, & Izin Usaha Jasa Konstruksi (IUJK).",
  },
  {
    icon: ShieldCheck,
    tag: "Contoh tampilan",
    title: "Sertifikasi Manajemen Mutu & K3",
    detail:
      "Simulasi penerapan ISO 9001:2015 (Sistem Manajemen Mutu) dan ISO 45001 (Keselamatan & Kesehatan Kerja).",
  },
  {
    icon: Award,
    tag: "Contoh tampilan",
    title: "Keanggotaan Asosiasi Industri",
    detail:
      "Ilustrasi keanggotaan kamar dagang dan asosiasi perusahaan konstruksi serta logistik nasional untuk kredibilitas tender B2B.",
  },
];

function NusantaraKaryaLogo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        viewBox="0 0 36 36"
        className={compact ? "h-5 w-5 shrink-0" : "h-7 w-7 shrink-0"}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 29V9.5C4 7.8 5.4 6.5 7 6.5H10.5L21 21.5V6.5H27V26.5C27 28.2 25.6 29.5 24 29.5H20.5L10 14.5V29.5H4V29Z"
          fill={light ? "#FFFFFF" : "#0A1931"}
        />
        <path
          d="M19 6.5H29.5C31.2 6.5 32.5 7.8 32.5 9.5V29.5H26.5V14.5L19 6.5Z"
          fill="#0E9A8B"
        />
      </svg>
      <span className="leading-none">
        <span
          className={`block font-extrabold tracking-tight ${
            compact ? "text-[10px]" : "text-xs"
          } ${light ? "text-white" : "text-[#0A1931]"}`}
        >
          Nusantara Karya
        </span>
        <span
          className={`mt-0.5 block font-bold uppercase tracking-[0.22em] ${
            compact ? "text-[6.5px]" : "text-[8px]"
          } ${light ? "text-teal-300" : "text-[#0E9A8B]"}`}
        >
          GROUP
        </span>
      </span>
    </span>
  );
}

/**
 * Thumbnail berkarakter B2B korporat untuk Kategori 02 (Company Profile — Nusantara Karya Group).
 */
export function CompanyProfileCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-[#F7F9FB] text-[#0A1931]"
    >
      {/* Mini Corporate Navbar */}
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-3 py-1.5">
        <NusantaraKaryaLogo compact />
        <div className="hidden items-center gap-2 text-[7px] font-semibold text-slate-500 sm:flex">
          <span className="border-b border-[#0E9A8B] font-bold text-[#0A1931]">
            Beranda
          </span>
          <span>Layanan</span>
          <span>Proyek</span>
        </div>
        <span className="rounded-md bg-[#0A1931] px-2 py-0.5 text-[7px] font-bold text-white">
          Hubungi Kami →
        </span>
      </div>

      {/* Hero 2 Kolom Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-white px-3 pt-2.5 pb-2">
        <div className="col-span-7">
          <p className="text-[6.5px] font-extrabold uppercase tracking-wider text-[#0E9A8B]">
            PERUSAHAAN INDONESIA • SEJAK 2009
          </p>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.15] tracking-tight text-[#0A1931]">
            Membangun Kepercayaan,{" "}
            <span className="text-[#0E9A8B]">Menggerakkan Industri</span>{" "}
            Indonesia
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className="rounded-full bg-[#0A1931] px-2 py-0.5 text-[7px] font-bold text-white">
              Lihat Layanan →
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[7px] font-bold text-[#0A1931]">
              Profil PT
            </span>
          </div>
        </div>

        <div className="relative col-span-5">
          <div className="relative h-24 overflow-hidden rounded-xl border border-slate-200 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/website-cat02/office-hq.jpg"
              alt="Contoh tampilan gedung kantor pusat Nusantara Karya Group"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-1 left-1 h-9 w-12 overflow-hidden rounded-md border border-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/website-cat02/team-meeting.jpg"
                alt="Rapat tim eksekutif"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-1 right-1 rounded-md border border-slate-100 bg-white/95 px-1.5 py-0.5 shadow-xs">
              <p className="text-[6px] font-extrabold text-[#0A1931]">
                ✓ ISO 9001:2015
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Strip Statistik + 3 Kartu Layanan */}
      <div className="border-t border-slate-100 bg-[#F7F9FB] px-2.5 py-2">
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-200/80 bg-white px-2 py-1 text-center">
          {CORPORATE_STATS.map((st) => (
            <div key={st.label}>
              <p className="text-[8.5px] font-black text-[#0A1931]">
                {st.value}
              </p>
              <p className="truncate text-[6px] text-slate-500">{st.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {CORPORATE_SERVICES.map((svc) => (
            <div
              key={svc.id}
              className="rounded-lg border border-slate-200/80 bg-white p-1.5"
            >
              <span className="inline-block h-1 w-4 rounded-full bg-[#0E9A8B]" />
              <p className="mt-0.5 truncate text-[7px] font-bold text-[#0A1931]">
                {svc.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Desain lengkap 1 halaman utuh (8 section) untuk Kategori 02: Company Profile (Nusantara Karya Group).
 * Responsif sungguhan di Desktop (browser lebar, hero 2 kolom, stats 4 kolom, grid 3 kolom) & Mobile (1 kolom, hamburger, stats 2 kolom, sticky bottom CTA).
 */
export function CompanyProfileFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const idPrefix = `cat02-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    setInquirySubmitted(true);
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-[#F7F9FB] text-[#0A1931]"
    >
      {/* 1. NAVBAR KORPORAT */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3 sm:px-7">
          <NusantaraKaryaLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile Nusantara Karya Group"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0A1931] transition hover:bg-slate-50"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-5">
              <nav className="flex items-center gap-4 text-[11px] font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => scrollToSection("beranda")}
                  className="border-b-2 border-[#0E9A8B] pb-0.5 font-bold text-[#0A1931]"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("tentang")}
                  className="transition hover:text-[#0E9A8B]"
                >
                  Tentang Kami
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("layanan")}
                  className="transition hover:text-[#0E9A8B]"
                >
                  Layanan
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("proyek")}
                  className="transition hover:text-[#0E9A8B]"
                >
                  Proyek
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("karier")}
                  className="transition hover:text-[#0E9A8B]"
                >
                  Karier
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kontak")}
                  className="transition hover:text-[#0E9A8B]"
                >
                  Kontak
                </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("kontak")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A1931] px-4 py-2 text-[11px] font-bold text-white shadow-xs transition hover:bg-slate-800"
              >
                Hubungi Kami
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        {isMobile && mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-[#F7F9FB] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#0A1931]">
              <button
                type="button"
                onClick={() => scrollToSection("beranda")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("tentang")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Tentang Kami
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Layanan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("proyek")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Proyek Pilihan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("karier")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Karier
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kontak")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Kontak B2B
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO KORPORAT (2 Kolom Desktop / 1 Kolom Mobile) */}
      <section
        id={`${idPrefix}-beranda`}
        className="relative overflow-hidden bg-gradient-to-b from-white to-[#F7F9FB] px-4 pb-6 pt-6 sm:px-8 sm:pt-8"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Hero Left */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-[2px] w-6 bg-[#0E9A8B]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0E9A8B]">
                Perusahaan Indonesia • Sejak 2009
              </span>
              <span className="rounded bg-[#E6F4F2] px-1.5 py-0.5 text-[9px] font-bold text-[#0E9A8B]">
                Contoh tampilan
              </span>
            </div>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#0A1931] ${
                isMobile ? "text-2xl leading-[1.15]" : "text-[31px] leading-[1.13]"
              }`}
            >
              Membangun Kepercayaan,{" "}
              <span className="text-[#0E9A8B]">Menggerakkan Industri</span>{" "}
              Indonesia
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-[#5A6B84] sm:text-[13px]">
              Nusantara Karya Group adalah perusahaan holding bisnis Indonesia
              yang menghadirkan solusi terintegrasi di bidang konstruksi,
              logistik, dan konsultan bisnis untuk mendukung pertumbuhan
              industri nasional yang berkelanjutan.
            </p>

            {/* Dual CTA */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A1931] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                Lihat Layanan
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("tentang")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0A1931] transition hover:border-[#0E9A8B]"
              >
                <Building2 className="h-3.5 w-3.5 text-[#5A6B84]" />
                Profil Perusahaan
              </button>
            </div>

            {/* Trust note (Desktop visual balance, clearly marked Contoh tampilan) */}
            {!isMobile && (
              <div className="mt-5 flex items-center gap-3 pt-1">
                <div className="flex -space-x-2">
                  {[
                    "/images/website-cat01/mentor-rizky.jpg",
                    "/images/website-cat01/mentor-nadia.jpg",
                    "/images/website-cat01/mentor-dimas.jpg",
                    "/images/website-cat01/kelasku-hero.jpg",
                  ].map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt={`Mitra contoh ${i + 1}`}
                      className="h-7 w-7 rounded-full border-2 border-white object-cover object-top"
                    />
                  ))}
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        className="h-3 w-3 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mt-0.5 text-[10px] text-[#5A6B84]">
                    Ilustrasi mitra B2B &amp; instansi ·{" "}
                    <strong className="text-[#0E9A8B]">Contoh tampilan</strong>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Hero Right Visual: Gedung + Tim Meeting + Kartu Sertifikasi Contoh */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative">
              {/* Decorative dot pattern */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 right-2 grid grid-cols-7 gap-1.5 opacity-45"
              >
                {Array.from({ length: 28 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-1 w-1 rounded-full bg-[#0E9A8B]"
                  />
                ))}
              </div>

              {/* Gedung Kantor */}
              <div className="overflow-hidden rounded-[28px] border-4 border-white bg-slate-200 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat02/office-hq.jpg"
                  alt="Contoh tampilan gedung perkantoran Nusantara Karya Group"
                  className={`w-full object-cover ${
                    isMobile ? "h-44" : "h-60"
                  }`}
                />
              </div>

              {/* Inset Foto Tim Meeting */}
              {!isMobile && (
                <div className="absolute -bottom-3 -left-4 w-44 overflow-hidden rounded-2xl border-4 border-white shadow-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/website-cat02/team-meeting.jpg"
                    alt="Contoh tampilan kolaborasi tim eksekutif"
                    className="h-28 w-full object-cover"
                  />
                </div>
              )}

              {/* Floating Sertifikasi ISO Contoh */}
              <div
                className={`flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white/95 px-3 py-2 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-5 mx-3 z-10"
                    : "absolute -bottom-2 right-3 z-10"
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F2] text-[#0E9A8B]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[11px] font-extrabold text-[#0A1931]">
                      ISO 9001:2015
                    </p>
                    <span className="rounded bg-[#E6F4F2] px-1.5 py-0.5 text-[8px] font-bold text-[#0E9A8B]">
                      Contoh tampilan
                    </span>
                  </div>
                  <p className="text-[9.5px] text-[#5A6B84]">
                    Terstandarisasi &amp; Terpercaya
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. STRIP STATISTIK CONTOH (4 Kolom Desktop / 2 Kolom Mobile) */}
        <div className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2 text-[10px]">
            <span className="font-bold uppercase tracking-wider text-[#5A6B84]">
              Ringkasan Skala Perusahaan
            </span>
            <span className="rounded-full bg-[#E6F4F2] px-2 py-0.5 font-bold text-[#0E9A8B]">
              Contoh tampilan (data fiktif)
            </span>
          </div>

          <div
            className={`grid divide-slate-100 text-center ${
              isMobile ? "grid-cols-2 gap-3" : "grid-cols-4 divide-x"
            }`}
          >
            {CORPORATE_STATS.map((stat) => (
              <div key={stat.label} className="px-2 py-1">
                <p
                  className={`font-black tracking-tight text-[#0A1931] ${
                    isMobile ? "text-xl" : "text-2xl"
                  }`}
                >
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#5A6B84]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LAYANAN KAMI (3 KARTU: KONSTRUKSI, LOGISTIK, KONSULTAN BISNIS) */}
      <section
        id={`${idPrefix}-layanan`}
        className="px-4 py-7 sm:px-8 sm:py-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl">
              Layanan Kami
            </h2>
            <p className="mt-0.5 text-xs text-[#5A6B84]">
              Solusi komprehensif untuk kebutuhan bisnis dan proyek B2B Anda
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("proyek")}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0E9A8B] hover:underline"
          >
            Lihat Proyek Terkait
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          className={`mt-4 grid gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {CORPORATE_SERVICES.map((svc) => {
            const Icon = svc.icon;
            const isExpanded = expandedService === svc.id;
            return (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-[#0E9A8B]/50"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4F2] text-[#0E9A8B]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-base font-extrabold text-[#0A1931]">
                    {svc.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5A6B84]">
                    {svc.shortDesc}
                  </p>

                  {isExpanded && (
                    <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-[#0A1931]">
                      {svc.scope.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E9A8B]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setExpandedService(isExpanded ? null : svc.id)
                  }
                  className="mt-4 inline-flex items-center gap-1 text-left text-xs font-extrabold text-[#0E9A8B] hover:text-[#0A1931]"
                >
                  {isExpanded ? "Tutup Ringkasan" : "Selengkapnya"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. TENTANG KAMI (Foto + Profil + Visi Misi + Strip Karier) */}
      <section
        id={`${idPrefix}-tentang`}
        className="border-t border-slate-200/70 bg-white px-4 py-8 sm:px-8"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-5"}>
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/website-cat02/team-meeting.jpg"
                alt="Tim manajemen Nusantara Karya Group — contoh tampilan"
                className="h-52 w-full object-cover"
              />
            </div>
          </div>

          <div className={isMobile ? "" : "col-span-7"}>
            <span className="inline-block rounded-full bg-[#E6F4F2] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0E9A8B]">
              Tentang Kami · Contoh Tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl">
              Mitra Strategis Pertumbuhan Infrastruktur &amp; Usaha Nasional
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5A6B84]">
              Sejak 2009 (contoh profil), Nusantara Karya Group berkomitmen
              menyatukan ketepatan teknik konstruksi, keandalan logistik, dan
              analisis bisnis guna memberikan nilai jangka panjang bagi setiap
              mitra korporat.
            </p>

            <div
              className={`mt-4 grid gap-3 ${
                isMobile ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              <div className="rounded-xl border border-slate-200 bg-[#F7F9FB] p-3.5">
                <p className="text-xs font-extrabold text-[#0A1931]">Visi</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5A6B84]">
                  Menjadi grup usaha terdepan berstandar keselamatan &amp; mutu
                  tinggi dalam penggerak industri Indonesia.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F7F9FB] p-3.5">
                <p className="text-xs font-extrabold text-[#0A1931]">Misi</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5A6B84]">
                  Menghadirkan proyek tepat waktu, manajemen rantai pasok
                  efisien, dan kemitraan B2B yang transparan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Strip Karier ringkas sesuai menu Navbar */}
        <div
          id={`${idPrefix}-karier`}
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0E9A8B]/25 bg-[#E6F4F2]/55 px-5 py-4"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0E9A8B] shadow-2xs">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#0A1931]">
                Karier di Nusantara Karya Group (Contoh Tampilan)
              </p>
              <p className="text-[11px] text-[#5A6B84]">
                Menampilkan informasi peluang talenta teknik sipil, manajemen
                gudang, &amp; konsultan operasional.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("kontak")}
            className="rounded-full bg-[#0A1931] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
          >
            Info Rekrutmen →
          </button>
        </div>
      </section>

      {/* 6. PROYEK PILIHAN (3 Kartu dengan Foto) */}
      <section
        id={`${idPrefix}-proyek`}
        className="border-t border-slate-200/70 bg-[#F7F9FB] px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0A1931] border border-slate-200">
              Proyek Pilihan
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl">
              Portofolio Divisi Perusahaan (Contoh Tampilan)
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {FEATURED_PROJECTS.map((proj) => (
            <div
              key={proj.title}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative h-36 overflow-hidden bg-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proj.image}
                  alt={proj.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0A1931]/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {proj.division}
                </span>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold text-[#0E9A8B]">
                  {proj.location}
                </p>
                <h3 className="mt-1 text-sm font-extrabold leading-snug text-[#0A1931]">
                  {proj.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#5A6B84]">
                  {proj.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. LEGALITAS & KEPERCAYAAN (NIB, Sertifikasi, Asosiasi - Contoh Tampilan) */}
      <section className="border-t border-slate-200/70 bg-white px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#E6F4F2] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0E9A8B]">
              Kepatuhan &amp; Tata Kelola
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl">
              Legalitas &amp; Kepercayaan Bisnis (Contoh Tampilan)
            </h2>
          </div>
          <span className="rounded-full border border-slate-200 bg-[#F7F9FB] px-2.5 py-0.5 text-[10px] font-bold text-[#5A6B84]">
            Ilustrasi dokumen resmi perusahaan
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {LEGAL_CREDENTIALS.map((cred) => {
            const Icon = cred.icon;
            return (
              <div
                key={cred.title}
                className="rounded-2xl border border-slate-200 bg-[#F7F9FB] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#0E9A8B] shadow-2xs">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[9px] font-bold text-[#0E9A8B] border border-slate-200">
                    {cred.tag}
                  </span>
                </div>
                <h3 className="mt-2.5 text-xs font-extrabold text-[#0A1931] sm:text-sm">
                  {cred.title}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5A6B84]">
                  {cred.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. CTA PENUTUP + FORMULIR KONTAK B2B SINGKAT */}
      <section
        id={`${idPrefix}-kontak`}
        className="border-t border-slate-200/70 bg-[#F7F9FB] px-4 py-8 sm:px-8"
      >
        <div
          className={`grid gap-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-5"}>
            <span className="inline-block rounded-full bg-[#E6F4F2] px-3 py-0.5 text-[10px] font-extrabold text-[#0E9A8B]">
              Permintaan Penawaran B2B
            </span>
            <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl">
              Diskusikan Kebutuhan Perusahaan Anda
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5A6B84]">
              Contoh formulir kontak untuk menerima undangan tender, permintaan
              company profile PDF, atau jadwal survei lokasi langsung dari
              mitra korporat.
            </p>
            <div className="mt-4 space-y-2 text-[11px] text-[#0A1931]">
              <p className="flex items-center gap-2 font-semibold">
                <Globe className="h-3.5 w-3.5 text-[#0E9A8B]" />
                www.nusantarakarya.co.id (Contoh Domain)
              </p>
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="h-3.5 w-3.5 text-[#0E9A8B]" />
                Kawasan Bisnis Sudirman, Jakarta Selatan
              </p>
            </div>
          </div>

          <div className={isMobile ? "" : "col-span-7"}>
            {inquirySubmitted ? (
              <div className="flex h-full flex-col items-start justify-center rounded-2xl border border-[#0E9A8B]/30 bg-[#E6F4F2]/50 p-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#0E9A8B]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Simulasi Form Terkirim
                </span>
                <p className="mt-2 text-sm font-extrabold text-[#0A1931]">
                  Terima kasih — contoh formulir B2B berfungsi baik!
                </p>
                <p className="mt-1 text-xs text-[#5A6B84]">
                  Pada website jadi milik perusahaan Anda, data ini langsung
                  masuk ke email resmi PT atau notifikasi WhatsApp PIC.
                </p>
                <button
                  type="button"
                  onClick={() => setInquirySubmitted(false)}
                  className="mt-3 text-xs font-bold text-[#0E9A8B] underline"
                >
                  Uji kirim ulang contoh form
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3">
                <div
                  className={`grid gap-3 ${
                    isMobile ? "grid-cols-1" : "grid-cols-2"
                  }`}
                >
                  <input
                    type="text"
                    required
                    placeholder="Nama Perusahaan / Instansi"
                    className="w-full rounded-xl border border-slate-200 bg-[#F7F9FB] px-3 py-2 text-xs text-[#0A1931] outline-hidden focus:border-[#0E9A8B] focus:bg-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Korporat (PIC)"
                    className="w-full rounded-xl border border-slate-200 bg-[#F7F9FB] px-3 py-2 text-xs text-[#0A1931] outline-hidden focus:border-[#0E9A8B] focus:bg-white"
                  />
                </div>
                <select
                  defaultValue="Konstruksi"
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F9FB] px-3 py-2 text-xs font-semibold text-[#0A1931] outline-hidden focus:border-[#0E9A8B] focus:bg-white"
                >
                  <option value="Konstruksi">Divisi Tujuan: Konstruksi</option>
                  <option value="Logistik">Divisi Tujuan: Logistik</option>
                  <option value="Konsultan Bisnis">
                    Divisi Tujuan: Konsultan Bisnis
                  </option>
                </select>
                <textarea
                  rows={2}
                  placeholder="Ringkasan kebutuhan proyek atau permintaan jadwal pertemuan..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F9FB] px-3 py-2 text-xs text-[#0A1931] outline-hidden focus:border-[#0E9A8B] focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0A1931] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" />
                  Kirim Permintaan Penawaran
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER LENGKAP DENGAN ALAMAT, PETA LOKASI & TAUTAN */}
      <footer className="bg-[#0A1931] px-4 py-7 text-xs text-slate-300 sm:px-8">
        <div
          className={`grid gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-5"}>
            <NusantaraKaryaLogo light />
            <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
              Menara Nusantara Lt. 18, Jl. Jend. Sudirman Kav. 52, Jakarta
              Selatan 12190 (Alamat Contoh Tampilan).
            </p>
            <p className="mt-1.5 text-[11px] text-teal-300">
              korporat@nusantarakarya.co.id · Contoh Company Profile
            </p>
          </div>

          <div className={isMobile ? "" : "col-span-3"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Tautan Cepat
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("tentang")}
                  className="hover:text-teal-300"
                >
                  Tentang Perusahaan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("layanan")}
                  className="hover:text-teal-300"
                >
                  Konstruksi, Logistik &amp; Konsultan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("proyek")}
                  className="hover:text-teal-300"
                >
                  Proyek Pilihan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("karier")}
                  className="hover:text-teal-300"
                >
                  Karier &amp; Rekrutmen
                </button>
              </li>
            </ul>
          </div>

          {/* Kartu Peta Lokasi Contoh */}
          <div className={isMobile ? "" : "col-span-4"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Peta Lokasi Kantor Pusat
            </p>
            <div className="mt-2.5 overflow-hidden rounded-xl border border-white/15 bg-slate-900 p-3">
              <div className="flex items-center justify-between text-[10px] text-teal-300">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Compass className="h-3.5 w-3.5" />
                  SCBD · Jakarta Selatan
                </span>
                <span>Google Maps Slot</span>
              </div>
              <div className="mt-2 flex h-14 items-center justify-center rounded-lg border border-dashed border-white/20 bg-white/5 text-[10px] text-slate-300">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-[#0E9A8B]" />
                Pin Lokasi Interaktif (Contoh Tampilan)
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[10px] text-slate-400">
          <span>
            © Nusantara Karya Group (Contoh Perusahaan) — Contoh Tampilan
          </span>
          <span>Kategori Company Profile · DigiLearn Web Studio</span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Sticky Bottom CTA Bar "Hubungi Kami" sesuai visualisasi */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(10,25,49,0.1)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("kontak")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1931] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-slate-800"
          >
            <span>Hubungi Kami</span>
            <PhoneCall className="h-3.5 w-3.5 text-teal-300" />
          </button>
        </div>
      )}
    </div>
  );
}
