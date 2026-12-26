"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  GraduationCap,
  Home,
  Library,
  MapPin,
  Megaphone,
  Menu,
  Newspaper,
  Phone,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const PROGRAMS = [
  {
    id: "akademik",
    icon: BookOpen,
    iconBg: "bg-[#EAF7F0] text-[#0B7A4B]",
    title: "Program Akademik",
    desc: "Kurikulum Merdeka, pembelajaran inovatif berbasis riset, dan pendampingan intensif menuju prestasi akademik.",
    action: "Pelajari",
    detail:
      "Kelas kecil dengan rasio guru-siswa terpantau, bimbingan olimpiade sains, serta evaluasi belajar bulanan untuk orang tua.",
  },
  {
    id: "ekskul",
    icon: Users,
    iconBg: "bg-amber-100 text-amber-700",
    title: "Ekstrakurikuler",
    desc: "Pilihan kegiatan pengembangan minat: olahraga, seni budaya, robotika & sains, jurnalistik, hingga kepemimpinan.",
    action: "Lihat Semua",
    detail:
      "Pembinaan rutin setiap pekan didampingi pelatih bersertifikat dengan jadwal teratur yang tidak mengganggu jam akademik.",
  },
  {
    id: "beasiswa",
    icon: GraduationCap,
    iconBg: "bg-emerald-100 text-[#0B7A4B]",
    title: "Beasiswa Prestasi",
    desc: "Program dukungan beasiswa bagi siswa berprestasi di bidang akademik, olahraga, seni, serta jalur afirmasi.",
    action: "Info Beasiswa",
    detail:
      "Potongan SPP & biaya masuk hingga 100% bagi peraih nilai rapor unggul atau juara kompetisi tingkat kota/provinsi/nasional (contoh program).",
  },
];

const FACILITIES = [
  {
    name: "Laboratorium Sains & Komputer",
    note: "Praktikum Biologi, Kimia, Fisika & Lab TIK terpadu.",
    image: "/images/website-cat03/facility-lab.jpg",
    badge: "Lab Terpadu",
  },
  {
    name: "Perpustakaan & Ruang Baca",
    note: "Koleksi buku cetak & pojok baca nyaman dengan pencahayaan alami.",
    image: "/images/website-cat03/facility-library.jpg",
    badge: "Literasi",
  },
  {
    name: "Lapangan Olahraga Multifungsi",
    note: "Area basket, futsal, dan aktivitas kebugaran luar ruangan.",
    image: "/images/website-cat03/facility-sport.jpg",
    badge: "Olahraga",
  },
  {
    name: "Aula & Ruang Kegiatan Siswa",
    note: "Ruang serbaguna untuk seminar orang tua, pentas seni, & wisuda.",
    image: "/images/website-cat03/students-hero.jpg",
    badge: "Kegiatan Sekolah",
  },
];

const ACHIEVEMENTS = [
  {
    level: "Tingkat Nasional · Contoh",
    title: "Juara 1 Olimpiade Sains Nasional",
    student: "Tim Fisika & Matematika — Contoh Profil",
    year: "2025",
  },
  {
    level: "Tingkat Provinsi · Contoh",
    title: "Medali Emas Debat Bahasa Inggris",
    student: "Klub Bahasa Cendekia — Contoh Profil",
    year: "2025",
  },
  {
    level: "Tingkat Kota · Contoh",
    title: "Juara Umum Karya Ilmiah Remaja",
    student: "Tim Riset Lingkungan — Contoh Profil",
    year: "2024",
  },
];

const NEWS_ARTICLES = [
  {
    tag: "Pengumuman PPDB",
    date: "Gelombang 1 · Contoh",
    title: "Jadwal Observasi & Pengenalan Sekolah untuk Orang Tua Calon Siswa",
    excerpt:
      "Orang tua dapat mengikuti sesi tur kampus, dialog kurikulum, serta konsultasi peminatan sebelum pendaftaran.",
  },
  {
    tag: "Kegiatan Akademik",
    date: "Agenda Semester · Contoh",
    title: "Pekan Proyek Sains & Literasi Digital Antar Kelas X dan XI",
    excerpt:
      "Siswa mempresentasikan hasil proyek terapan bersama guru pembimbing dan perwakilan komite orang tua.",
  },
  {
    tag: "Kesiswaan",
    date: "Prestasi · Contoh",
    title: "Pembukaan Pendaftaran Klub Robotika, Jurnalistik, & Paduan Suara",
    excerpt:
      "Kegiatan ekstrakurikuler terjadwal setiap Jumat dan Sabtu pagi di fasilitas olahraga serta ruang seni sekolah.",
  },
];

function SchoolCrestLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
          light
            ? "border-amber-300/40 bg-white/10 text-[#FACC15]"
            : "border-[#0B7A4B]/20 bg-[#EAF7F0] text-[#0B7A4B]"
        }`}
      >
        <GraduationCap className="h-4.5 w-4.5" />
      </span>
      <span className="leading-tight">
        <span
          className={`block text-[11px] font-black tracking-tight ${
            light ? "text-white" : "text-[#0F2A3D]"
          }`}
        >
          SMA{" "}
          <span className={light ? "text-[#FACC15]" : "text-[#0B7A4B]"}>
            Cendekia Bangsa
          </span>
        </span>
        <span
          className={`block text-[8px] font-semibold tracking-wide ${
            light ? "text-emerald-100" : "text-slate-500"
          }`}
        >
          Cerdas • Berkarakter • Unggul
        </span>
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 03 (Website Sekolah / Lembaga — SMA Cendekia Bangsa).
 */
export function SchoolPortalCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#0F2A3D]"
    >
      {/* Bar Pengumuman PPDB */}
      <div className="flex items-center justify-between bg-[#0B7A4B] px-3 py-1 text-[7px] font-bold text-white">
        <span className="flex items-center gap-1 truncate">
          <Megaphone className="h-2.5 w-2.5 shrink-0 text-[#FACC15]" />
          PPDB Tahun Ajaran Baru Dibuka · Contoh Tampilan
        </span>
        <span className="shrink-0 text-[#FACC15]">Info →</span>
      </div>

      {/* Mini Navbar */}
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5">
        <SchoolCrestLogo />
        <span className="rounded-full bg-[#0B7A4B] px-2.5 py-0.5 text-[7px] font-extrabold text-white">
          Daftar PPDB →
        </span>
      </div>

      {/* Hero 2 Kolom Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-gradient-to-br from-[#EAF7F0]/70 via-white to-white px-3 pb-2 pt-2.5">
        <div className="col-span-7">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[6.5px] font-bold text-[#0B7A4B]">
            ✦ Akreditasi A · Contoh
          </span>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.12] tracking-tight text-[#0F2A3D]">
            Tumbuh Cerdas,{" "}
            <span className="text-[#0B7A4B]">Berkarakter,</span> Siap Masa Depan
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="rounded-full bg-[#0B7A4B] px-2 py-0.5 text-[7px] font-bold text-white">
              Info PPDB →
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[7px] font-bold text-[#0F2A3D]">
              Program
            </span>
          </div>
        </div>

        <div className="relative col-span-5">
          <div className="relative h-24 overflow-hidden rounded-xl border border-emerald-100 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/website-cat03/students-hero.jpg"
              alt="Contoh tampilan siswa SMA Cendekia Bangsa"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute left-1 top-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#0B7A4B] shadow-xs">
              Akreditasi A
            </div>
            <div className="absolute bottom-1 right-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#0F2A3D] shadow-xs">
              🏆 Juara Sains
            </div>
          </div>
        </div>
      </div>

      {/* 3 Program Unggulan Mini */}
      <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 bg-[#F8FAFC] px-2.5 py-2">
        {PROGRAMS.map((prog) => (
          <div
            key={prog.id}
            className="rounded-lg border border-slate-200/80 bg-white p-1.5"
          >
            <span className="inline-block h-1 w-4 rounded-full bg-[#16A34A]" />
            <p className="mt-0.5 truncate text-[7px] font-extrabold text-[#0F2A3D]">
              {prog.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Desain lengkap 1 halaman utuh (9 section) untuk Kategori 03: Website Sekolah / Lembaga (SMA Cendekia Bangsa).
 * Responsif sungguhan di Desktop (browser lebar, hero 2 kolom, grid 3 kolom) & Mobile (1 kolom, bottom navigation bar 4 tab, sticky CTA Daftar PPDB).
 */
export function SchoolPortalFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedProg, setExpandedProg] = useState<string | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState<
    "beranda" | "profil" | "program" | "kontak"
  >("beranda");

  const idPrefix = `cat03-${deviceMode}`;

  const scrollToSection = (
    sectionSuffix: string,
    tab?: "beranda" | "profil" | "program" | "kontak"
  ) => {
    setMobileMenuOpen(false);
    if (tab) setActiveBottomTab(tab);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#0F2A3D]"
    >
      {/* 1. BAR PENGUMUMAN PPDB + NAVBAR */}
      <div className="sticky top-0 z-20 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0B7A4B] px-4 py-1.5 text-[10px] font-bold text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-2">
            <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" />
            <span className="truncate">
              PPDB Tahun Ajaran Baru Dibuka · Pendaftaran Gelombang 1 (Contoh
              Tampilan)
            </span>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("ppdb", "kontak")}
            className="inline-flex shrink-0 items-center gap-1 text-[#FACC15] hover:underline"
          >
            Info Selengkapnya
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <header
          className={`flex items-center justify-between border-b px-4 py-2.5 backdrop-blur sm:px-7 ${
            isMobile
              ? "border-emerald-900 bg-[#0B7A4B]/95 text-white"
              : "border-slate-200 bg-white/95 text-[#0F2A3D]"
          }`}
        >
          <SchoolCrestLogo light={isMobile} />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile SMA Cendekia Bangsa"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <nav className="flex items-center gap-3.5 text-[11px] font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => scrollToSection("beranda", "beranda")}
                  className="border-b-2 border-[#0B7A4B] pb-0.5 font-bold text-[#0F2A3D]"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("profil", "profil")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Profil
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("program", "program")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Akademik
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("fasilitas", "program")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Program
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("prestasi", "profil")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Prestasi
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("berita", "beranda")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Berita
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kontak", "kontak")}
                  className="transition hover:text-[#0B7A4B]"
                >
                  Kontak
                </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("ppdb", "kontak")}
                className="inline-flex items-center gap-1 rounded-full bg-[#0B7A4B] px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-emerald-800"
              >
                Daftar PPDB
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </header>

        {isMobile && mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-[#EAF7F0] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#0F2A3D]">
              <button
                type="button"
                onClick={() => scrollToSection("beranda", "beranda")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("profil", "profil")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Sambutan Kepsek
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("fasilitas", "program")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Fasilitas Sekolah
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("prestasi", "profil")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Prestasi &amp; Berita
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("ppdb", "kontak")}
                className="col-span-2 rounded-lg bg-[#0B7A4B] px-3 py-2 text-center text-white"
              >
                Info &amp; Alur PPDB →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. HERO CERAH */}
      <section
        id={`${idPrefix}-beranda`}
        className="relative overflow-hidden bg-gradient-to-b from-[#EAF7F0]/65 via-white to-white px-4 pb-6 pt-5 sm:px-8 sm:pt-8"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Left Hero */}
          <div className={isMobile ? "" : "col-span-6"}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#EAF7F0] px-3 py-1 text-[10px] font-extrabold text-[#0B7A4B]">
              <Sparkles className="h-3 w-3 text-[#16A34A]" />
              SMA Unggulan • Akreditasi A (Contoh tampilan)
            </span>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#0F2A3D] ${
                isMobile ? "text-2xl leading-[1.15]" : "text-[32px] leading-[1.12]"
              }`}
            >
              Tumbuh Cerdas,
              <br />
              <span className="relative inline-block text-[#0B7A4B]">
                Berkarakter,
                <svg
                  viewBox="0 0 180 12"
                  fill="none"
                  className="mt-0.5 block h-2 w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C55 3 125 3 177 8"
                    stroke="#FACC15"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              Siap Masa Depan
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              Membentuk generasi unggul dalam ilmu pengetahuan, akhlak, dan
              kepemimpinan melalui pembelajaran berkualitas serta lingkungan
              belajar yang aman dan inspiratif.
            </p>

            {/* Dual CTA */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("ppdb", "kontak")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0B7A4B] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Info PPDB
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("program", "program")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F2A3D] transition hover:border-[#0B7A4B]"
              >
                <PlayCircle className="h-3.5 w-3.5 text-[#0B7A4B]" />
                Lihat Program
              </button>
            </div>

            {/* Trust strip labeled Contoh tampilan */}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-3.5">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-[#FACC15]">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star
                      key={s}
                      className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]"
                    />
                  ))}
                </div>
                <span className="text-[10px] font-semibold text-slate-600">
                  Kepercayaan 1.200+ Orang Tua (Contoh) · Sejak 1998 (Contoh)
                </span>
              </div>
              <span className="rounded bg-[#EAF7F0] px-1.5 py-0.5 text-[9px] font-bold text-[#0B7A4B]">
                Contoh tampilan
              </span>
            </div>
          </div>

          {/* Right Hero: Foto Siswa + Kartu Melayang Akreditasi & Prestasi Contoh */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative pt-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-2 grid grid-cols-6 gap-1.5 opacity-40"
              >
                {Array.from({ length: 24 }).map((_, dot) => (
                  <span
                    key={dot}
                    className="h-1 w-1 rounded-full bg-[#0B7A4B]"
                  />
                ))}
              </div>

              <div className="overflow-hidden rounded-[28px] border-4 border-white bg-[#EAF7F0] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat03/students-hero.jpg"
                  alt="Contoh tampilan siswa siswi SMA Cendekia Bangsa"
                  className={`w-full object-cover object-top ${
                    isMobile ? "h-44" : "h-60"
                  }`}
                />
              </div>

              {/* Floating Card 1: Akreditasi A Contoh */}
              <div
                className={`rounded-2xl border border-emerald-100 bg-white/95 px-3 py-2 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-6 mx-3 z-10 inline-flex items-center gap-2"
                    : "absolute -left-4 top-6 z-10"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EAF7F0] text-[#0B7A4B]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[9px] font-bold text-slate-500">
                      Akreditasi · Contoh tampilan
                    </p>
                    <p className="text-xs font-black text-[#0B7A4B]">
                      A <span className="font-bold text-[#0F2A3D]">Unggul</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Card 2: Prestasi Olimpiade Contoh */}
              {!isMobile && (
                <div className="absolute -bottom-3 right-3 z-10 flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <Trophy className="h-5 w-5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-[#0F2A3D]">
                      Juara 1 Olimpiade Sains
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Tingkat Nasional · Contoh tampilan
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROGRAM UNGGULAN (3 Kartu) */}
      <section
        id={`${idPrefix}-program`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-7 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#0F2A3D] sm:text-xl">
              Program Unggulan
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Pendampingan akademik, pengembangan minat bakat, dan beasiswa
              siswa
            </p>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            const isOpen = expandedProg === prog.id;
            return (
              <div
                key={prog.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div>
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${prog.iconBg}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-2.5 text-sm font-extrabold text-[#0F2A3D] sm:text-base">
                    {prog.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {prog.desc}
                  </p>
                  {isOpen && (
                    <p className="mt-2.5 rounded-xl bg-[#EAF7F0]/70 p-2.5 text-[11px] leading-relaxed text-[#0F2A3D]">
                      {prog.detail}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedProg(isOpen ? null : prog.id)}
                  className="mt-3.5 inline-flex items-center gap-1 text-left text-xs font-extrabold text-[#0B7A4B] hover:underline"
                >
                  {isOpen ? "Tutup Ringkasan" : `${prog.action} >`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SAMBUTAN KEPALA SEKOLAH */}
      <section
        id={`${idPrefix}-profil`}
        className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8"
      >
        <div
          className={`grid items-center gap-6 rounded-3xl border border-emerald-100 bg-[#EAF7F0]/45 p-5 sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "flex justify-center" : "col-span-4"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/website-cat03/principal.jpg"
              alt="Kepala Sekolah SMA Cendekia Bangsa — contoh tampilan"
              className="h-44 w-44 rounded-2xl border-4 border-white object-cover object-top shadow-md sm:h-48 sm:w-full"
            />
          </div>

          <div className={isMobile ? "" : "col-span-8"}>
            <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold text-[#0B7A4B] border border-emerald-200">
              Sambutan Kepala Sekolah · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#0F2A3D] sm:text-xl">
              Pendidikan Holistik untuk Putra-Putri Anda
            </h2>
            <blockquote className="mt-2.5 text-xs italic leading-relaxed text-slate-700 sm:text-sm">
              &ldquo;Kami percaya setiap siswa memiliki potensi unik. Tugas kami
              bersama orang tua adalah menyediakan lingkungan belajar yang
              hangat, disiplin positif, dan fasilitas lengkap agar mereka siap
              melangkah ke perguruan tinggi terbaik.&rdquo;
            </blockquote>
            <p className="mt-3 text-xs font-extrabold text-[#0F2A3D]">
              Drs. Hendra Wijaya, M.Pd
            </p>
            <p className="text-[11px] text-slate-500">
              Kepala SMA Cendekia Bangsa (Profil Contoh)
            </p>
          </div>
        </div>
      </section>

      {/* 5. FASILITAS SEKOLAH */}
      <section
        id={`${idPrefix}-fasilitas`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7F0] px-3 py-0.5 text-[10px] font-extrabold text-[#0B7A4B]">
              <FlaskConical className="h-3 w-3" />
              Fasilitas Kampus
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#0F2A3D] sm:text-xl">
              Sarana Belajar Lengkap &amp; Nyaman
            </h2>
          </div>
          <span className="text-[10px] font-bold text-slate-500">
            Contoh tampilan galeri fasilitas
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {FACILITIES.map((fac) => (
            <div
              key={fac.name}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
            >
              <div className="relative h-28 overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fac.image}
                  alt={fac.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-[#0F2A3D]/85 px-2 py-0.5 text-[8.5px] font-bold text-[#FACC15]">
                  {fac.badge}
                </span>
              </div>
              <div className="p-3">
                <h3 className="text-xs font-extrabold leading-snug text-[#0F2A3D]">
                  {fac.name}
                </h3>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                  {fac.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. PRESTASI SISWA */}
      <section
        id={`${idPrefix}-prestasi`}
        className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-[10px] font-extrabold text-[#0F2A3D]">
              <Trophy className="h-3 w-3 text-amber-600" />
              Jejak Prestasi · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#0F2A3D] sm:text-xl">
              Prestasi Siswa Terbaru
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {ACHIEVEMENTS.map((ach) => (
            <div
              key={ach.title}
              className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#EAF7F0] px-2 py-0.5 text-[9.5px] font-bold text-[#0B7A4B]">
                  {ach.level}
                </span>
                <span className="font-mono text-[10px] font-bold text-slate-400">
                  {ach.year}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-[#0F2A3D]">
                {ach.title}
              </h3>
              <p className="mt-1 text-[11px] text-slate-600">{ach.student}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. BERITA & PENGUMUMAN */}
      <section
        id={`${idPrefix}-berita`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold text-[#0B7A4B] border border-slate-200">
              <Newspaper className="h-3 w-3" />
              Berita &amp; Pengumuman · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#0F2A3D] sm:text-xl">
              Kabar Sekolah &amp; Agenda Orang Tua
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {NEWS_ARTICLES.map((art) => (
            <article
              key={art.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-extrabold text-[#0B7A4B]">
                    {art.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3 w-3" />
                    {art.date}
                  </span>
                </div>
                <h3 className="mt-2 text-xs font-extrabold leading-snug text-[#0F2A3D] sm:text-sm">
                  {art.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                  {art.excerpt}
                </p>
              </div>
              <span className="mt-3 text-[11px] font-bold text-[#0B7A4B]">
                Baca Artikel →
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* 8. INFO PPDB (Gelombang, Syarat, Alur 3 Langkah) */}
      <section
        id={`${idPrefix}-ppdb`}
        className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8"
      >
        <div className="rounded-3xl border-2 border-[#0B7A4B]/20 bg-[#EAF7F0]/45 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-3 py-0.5 text-[10px] font-extrabold text-[#0F2A3D]">
                <ClipboardCheck className="h-3.5 w-3.5" />
                PPDB Online · Contoh tampilan
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-[#0F2A3D] sm:text-xl">
                Informasi Penerimaan Siswa Baru (PPDB)
              </h2>
            </div>
          </div>

          <div
            className={`mt-5 grid gap-4 ${
              isMobile ? "grid-cols-1" : "grid-cols-12"
            }`}
          >
            {/* Gelombang & Syarat */}
            <div
              className={`rounded-2xl border border-emerald-200/70 bg-white p-4 ${
                isMobile ? "" : "col-span-5"
              }`}
            >
              <p className="text-xs font-extrabold text-[#0B7A4B]">
                Gelombang &amp; Persyaratan Contoh
              </p>
              <p className="mt-1 text-[11px] font-bold text-[#0F2A3D]">
                Gelombang 1 (Contoh Jadwal): 1–30 Juni · Jalur Prestasi &amp;
                Reguler
              </p>
              <ul className="mt-3 space-y-1.5 text-[11px] text-slate-700">
                {[
                  "Salinan Akta Kelahiran & Kartu Keluarga",
                  "Fotokopi Rapor semester sebelumnya",
                  "Pas foto terbaru & surat keterangan aktif",
                ].map((req) => (
                  <li key={req} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B7A4B]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Alur 3 Langkah */}
            <div
              className={`rounded-2xl border border-emerald-200/70 bg-white p-4 ${
                isMobile ? "" : "col-span-7"
              }`}
            >
              <p className="text-xs font-extrabold text-[#0B7A4B]">
                Alur Pendaftaran 3 Langkah
              </p>
              <div
                className={`mt-3 grid gap-3 ${
                  isMobile ? "grid-cols-1" : "grid-cols-3"
                }`}
              >
                {[
                  {
                    step: "01",
                    title: "Isi Form Online",
                    desc: "Lengkapi data siswa & pilih jalur masuk PPDB.",
                  },
                  {
                    step: "02",
                    title: "Verifikasi & Observasi",
                    desc: "Pengecekan berkas serta wawancara orang tua/siswa.",
                  },
                  {
                    step: "03",
                    title: "Daftar Ulang",
                    desc: "Pengumuman kelulusan & aktivasi akun siswa baru.",
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3"
                  >
                    <span className="inline-block rounded-md bg-[#0B7A4B] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FACC15]">
                      {s.step}
                    </span>
                    <p className="mt-1.5 text-xs font-extrabold text-[#0F2A3D]">
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-600">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-semibold text-slate-600">
                  Butuh panduan orang tua langsung dari panitia?
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection("kontak", "kontak")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B7A4B] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-800"
                >
                  Daftar PPDB Sekarang
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CTA PENUTUP + FOOTER SEKOLAH */}
      <section className="px-4 pb-8 pt-2 sm:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#0B7A4B] to-[#0F2A3D] p-6 text-center text-white shadow-md sm:p-8">
          <h2 className="text-lg font-extrabold sm:text-2xl">
            Jadwalkan Kunjungan Sekolah atau Konsultasi PPDB
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs text-emerald-100">
            Sekretariat panitia siap melayani pertanyaan orang tua seputar
            kurikulum, beasiswa, dan syarat masuk secara ramah.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection("ppdb", "kontak")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-[#0F2A3D] hover:bg-yellow-300"
            >
              Daftar PPDB →
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("kontak", "kontak")}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Kontak Sekretariat
            </button>
          </div>
        </div>
      </section>

      <footer
        id={`${idPrefix}-kontak`}
        className="bg-[#0F2A3D] px-4 py-7 text-xs text-slate-300 sm:px-8"
      >
        <div
          className={`grid gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-5"}>
            <SchoolCrestLogo light />
            <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
              Jl. Pendidikan Raya No. 88, Kota Cendekia (Alamat Contoh
              Tampilan).
            </p>
            <p className="mt-1.5 text-[11px] text-[#FACC15]">
              Sekretariat &amp; PPDB: ppdb@smacendekiabangsa.sch.id (Contoh)
            </p>
          </div>

          <div className={isMobile ? "" : "col-span-3"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Menu Sekolah
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("profil", "profil")}
                  className="hover:text-[#FACC15]"
                >
                  Profil &amp; Kepala Sekolah
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("program", "program")}
                  className="hover:text-[#FACC15]"
                >
                  Program Akademik &amp; Beasiswa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("fasilitas", "program")}
                  className="hover:text-[#FACC15]"
                >
                  Fasilitas Kampus
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("ppdb", "kontak")}
                  className="hover:text-[#FACC15]"
                >
                  Informasi PPDB
                </button>
              </li>
            </ul>
          </div>

          <div className={isMobile ? "" : "col-span-4"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Peta Lokasi Sekolah
            </p>
            <div className="mt-2.5 rounded-xl border border-white/15 bg-white/5 p-3">
              <div className="flex items-center justify-between text-[10px] text-[#FACC15]">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Compass className="h-3.5 w-3.5" />
                  Kampus Terpadu
                </span>
                <span>Maps Sekolah</span>
              </div>
              <div className="mt-2 flex h-14 items-center justify-center rounded-lg border border-dashed border-white/20 bg-black/20 text-[10px] text-slate-300">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-[#16A34A]" />
                Pin Lokasi Kampus (Contoh Tampilan)
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[10px] text-slate-400">
          <span>
            © SMA Cendekia Bangsa (Sekolah Contoh) — Contoh Tampilan
          </span>
          <span>Kategori Website Sekolah / Lembaga · DigiLearn Web Studio</span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Sticky CTA Daftar PPDB + Bottom Navigation 4 Tab */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white shadow-[0_-4px_14px_rgba(15,42,61,0.1)]">
          <div className="px-3.5 pt-2">
            <button
              type="button"
              onClick={() => scrollToSection("ppdb", "kontak")}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0B7A4B] py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-800"
            >
              Daftar PPDB
              <ArrowRight className="h-3.5 w-3.5 text-[#FACC15]" />
            </button>
          </div>

          <nav className="mt-1 grid grid-cols-4 border-t border-slate-100 py-1.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => scrollToSection("beranda", "beranda")}
              className={`flex flex-col items-center gap-0.5 ${
                activeBottomTab === "beranda"
                  ? "text-[#0B7A4B]"
                  : "text-slate-500"
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("profil", "profil")}
              className={`flex flex-col items-center gap-0.5 ${
                activeBottomTab === "profil"
                  ? "text-[#0B7A4B]"
                  : "text-slate-500"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Profil</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("program", "program")}
              className={`flex flex-col items-center gap-0.5 ${
                activeBottomTab === "program"
                  ? "text-[#0B7A4B]"
                  : "text-slate-500"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              <span>Program</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("kontak", "kontak")}
              className={`flex flex-col items-center gap-0.5 ${
                activeBottomTab === "kontak"
                  ? "text-[#0B7A4B]"
                  : "text-slate-500"
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Kontak</span>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
