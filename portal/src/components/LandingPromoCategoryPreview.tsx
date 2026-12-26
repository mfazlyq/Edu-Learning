"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Layers,
  Menu,
  MessageSquare,
  PlayCircle,
  Sparkles,
  Star,
  Users,
  Video,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const CURRICULUM_MODULES = [
  {
    code: "Modul 01",
    title: "Fondasi Skill & Pola Pikir Industri",
    duration: "Minggu 1–2",
    topics: [
      "Pemetaan standar kerja praktisi dan ekspektasi rekruter",
      "Menyusun alur kerja terstruktur dari riset hingga eksekusi",
      "Latihan studi kasus dasar dengan template siap pakai",
    ],
  },
  {
    code: "Modul 02",
    title: "Riset Masalah & Strategi Produk/Kampanye",
    duration: "Minggu 3–5",
    topics: [
      "Membaca kebutuhan audiens dan merumuskan solusi tepat sasaran",
      "Kerangka menyusun penawaran, copywriting, & hierarki visual",
      "Sesi tanya-jawab live membahas studi kasus peserta",
    ],
  },
  {
    code: "Modul 03",
    title: "Praktik Eksekusi & Simulasi Proyek Nyata",
    duration: "Minggu 6–9",
    topics: [
      "Pengerjaan proyek nyata dengan skenario klien & tenggat kerja",
      "Review tugas mingguan langsung dari mentor praktisi",
      "Optimasi hasil akhir menggunakan metrik yang terukur",
    ],
  },
  {
    code: "Modul 04",
    title: "Proyek Akhir, Portofolio & Persiapan Karier",
    duration: "Minggu 10–12",
    topics: [
      "Menyusun studi kasus portofolio yang rapi dan mudah dipresentasikan",
      "Simulasi presentasi proyek di hadapan mentor",
      "Penerbitan sertifikat kelulusan & akses komunitas alumni",
    ],
  },
];

const MENTORS = [
  {
    name: "Rizky Pratama",
    role: "Mentor Product Designer",
    specialty: "Arsitektur User Flow & Design System",
    photo: "/images/website-cat01/mentor-rizky.jpg",
  },
  {
    name: "Nadia Kusuma",
    role: "Mentor Growth & Digital Marketing",
    specialty: "Strategi Konversi & Kampanye Konten",
    photo: "/images/website-cat01/mentor-nadia.jpg",
  },
  {
    name: "Dimas Wiratama",
    role: "Mentor Frontend & Web Strategy",
    specialty: "Optimasi Landing Page & Kecepatan Web",
    photo: "/images/website-cat01/mentor-dimas.jpg",
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: "Siti Aisyah",
    role: "Peserta Kelas UI/UX — Contoh Profil",
    avatar: "/images/website-cat01/kelasku-hero.jpg",
    quote:
      "Materinya runtut dari dasar. Tugas proyek tiap minggu langsung dikoreksi mentor, jadi hasil portofolio jauh lebih rapi saat melamar kerja.",
  },
  {
    name: "Fajar Ramadhan",
    role: "Peserta Digital Marketing — Contoh Profil",
    avatar: "/images/website-cat01/mentor-rizky.jpg",
    quote:
      "Jadwal video mandiri mudah diikuti sepulang kerja, lalu akhir pekan bisa tanya langsung kendala praktik di sesi live mentor.",
  },
  {
    name: "Rina Wijaya",
    role: "Peserta Career Switcher — Contoh Profil",
    avatar: "/images/website-cat01/mentor-nadia.jpg",
    quote:
      "Alur kurikulum 4 modulnya jelas sekali. Tidak bingung harus mulai dari mana karena setiap langkah ada contoh studi kasusnya.",
  },
];

const SAMPLE_FAQS = [
  {
    q: "Apakah pemula tanpa latar belakang khusus bisa mengikuti program ini?",
    a: "Bisa. Modul disusun bertahap mulai dari pengenalan konsep dasar hingga praktik proyek terarah dengan bahasa yang mudah dipahami.",
  },
  {
    q: "Bagaimana jika saya berhalangan hadir saat sesi live class berlangsung?",
    a: "Seluruh rekaman sesi live dan materi video tersimpan di dashboard belajar sehingga dapat diputar ulang kapan saja lewat laptop maupun HP.",
  },
  {
    q: "Apakah ada pendampingan saat mengerjakan tugas proyek akhir?",
    a: "Ya, peserta paket Intensif mendapatkan sesi review tugas langsung dari mentor praktisi serta ruang diskusi komunitas untuk berkonsultasi.",
  },
  {
    q: "Apakah peserta memperoleh sertifikat kelulusan di akhir kelas?",
    a: "Peserta yang menyelesaikan evaluasi dan proyek akhir akan menerima sertifikat digital kelulusan resmi dari penyelenggara program.",
  },
];

function KelasKuLogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`relative flex items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-xs ${
          compact ? "h-5 w-5" : "h-7 w-7"
        }`}
      >
        <BookOpen className={compact ? "h-3 w-3" : "h-4 w-4"} />
        <span
          className={`absolute -right-0.5 -top-0.5 rounded-full bg-[#F59E0B] ${
            compact ? "h-1.5 w-1.5" : "h-2 w-2"
          }`}
        />
      </span>
      <span
        className={`font-extrabold tracking-tight text-[#1E1B4B] ${
          compact ? "text-[11px]" : "text-sm"
        }`}
      >
        Kelas<span className="text-[#4F46E5]">Ku</span>
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 01 (Landing Page Promosi) untuk card di carousel.
 * Menggantikan kotak wireframe polos dengan mini desain KelasKu yang siap jual.
 */
export function LandingPromoCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-gradient-to-b from-[#F8FAFC] to-white text-slate-900"
    >
      {/* Mini Navbar */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white/95 px-3 py-1.5">
        <KelasKuLogoMark compact />
        <div className="hidden items-center gap-2 text-[7.5px] font-semibold text-slate-500 sm:flex">
          <span className="font-bold text-[#1E1B4B]">Program</span>
          <span>Testimoni</span>
          <span>FAQ</span>
        </div>
        <span className="rounded-md bg-[#F59E0B] px-2 py-0.5 text-[7.5px] font-extrabold text-[#1E1B4B]">
          Daftar Sekarang
        </span>
      </div>

      {/* Mini Hero 2 Kolom */}
      <div className="grid grid-cols-12 items-center gap-2 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF2FF] px-3 pt-2.5 pb-2">
        <div className="col-span-7">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[7px] font-bold text-[#4F46E5]">
            <span className="h-1 w-1 rounded-full bg-[#F59E0B]" />
            Batch Baru Dibuka
          </span>
          <p className="mt-1.5 text-[11px] font-extrabold leading-[1.15] tracking-tight text-[#1E1B4B]">
            Kuasai Skill Baru, Naik Level{" "}
            <span className="relative inline-block">
              Kariermu
              <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-[#F59E0B]" />
            </span>
          </p>
          <p className="mt-1 text-[7.5px] leading-snug text-slate-600">
            Belajar online dengan mentor praktisi &amp; kurikulum terstruktur.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F59E0B] px-2 py-0.5 text-[7.5px] font-extrabold text-[#1E1B4B] shadow-2xs">
              Ambil Kursi Saya →
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[7.5px] font-bold text-slate-700">
              Kurikulum
            </span>
          </div>
        </div>

        <div className="relative col-span-5 flex justify-center">
          <div className="relative h-24 w-full overflow-hidden rounded-2xl border border-indigo-100 bg-[#EEF2FF] shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/website-cat01/kelasku-hero.jpg"
              alt="Contoh tampilan peserta belajar online KelasKu"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute right-1 top-1 rounded-md border border-slate-100 bg-white/95 px-1.5 py-0.5 shadow-xs">
              <p className="text-[6.5px] font-extrabold text-[#1E1B4B]">
                ✓ 92% Selesai
              </p>
            </div>
            <div className="absolute bottom-1 left-1 rounded-md border border-slate-100 bg-white/95 px-1.5 py-0.5 shadow-xs">
              <p className="text-[6.5px] font-bold text-[#4F46E5]">
                Live Mentor
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Mini Kartu Keunggulan Bawah */}
      <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 bg-white px-2.5 py-2">
        <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-1.5">
          <span className="inline-block h-1.5 w-3 rounded-full bg-[#4F46E5]" />
          <p className="mt-0.5 truncate text-[7px] font-bold text-[#1E1B4B]">
            Mentor Praktisi
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-1.5">
          <span className="inline-block h-1.5 w-3 rounded-full bg-[#F59E0B]" />
          <p className="mt-0.5 truncate text-[7px] font-bold text-[#1E1B4B]">
            Belajar Fleksibel
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-1.5">
          <span className="inline-block h-1.5 w-3 rounded-full bg-emerald-500" />
          <p className="mt-0.5 truncate text-[7px] font-bold text-[#1E1B4B]">
            Sertifikat Resmi
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Desain lengkap satu halaman utuh (10 section) untuk Kategori 01: Landing Page Promosi (KelasKu).
 * Responsif sungguhan antara mode Desktop (browser lebar) dan Mobile (frame HP dengan hamburger & sticky CTA).
 */
export function LandingPromoFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openModule, setOpenModule] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [selectedPlan, setSelectedPlan] = useState<"reguler" | "intensif">(
    "intensif"
  );

  const idPrefix = `cat01-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#1E1B4B]"
    >
      {/* 1. NAVBAR MINI */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3 sm:px-7">
          <KelasKuLogoMark />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile KelasKu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#1E1B4B] transition hover:bg-slate-50"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-6">
              <nav className="flex items-center gap-5 text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => scrollToSection("program")}
                  className="border-b-2 border-[#F59E0B] pb-0.5 font-bold text-[#1E1B4B]"
                >
                  Program
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("mentor")}
                  className="transition hover:text-[#4F46E5]"
                >
                  Mentor
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("testimoni")}
                  className="transition hover:text-[#4F46E5]"
                >
                  Testimoni
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("harga")}
                  className="transition hover:text-[#4F46E5]"
                >
                  Harga
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("faq")}
                  className="transition hover:text-[#4F46E5]"
                >
                  FAQ
                </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("harga")}
                className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#1E1B4B] shadow-xs transition hover:bg-amber-400"
              >
                Daftar Sekarang
              </button>
            </div>
          )}
        </div>

        {/* Drawer menu mobile saat hamburger diklik */}
        {isMobile && mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-3">
            <div className="flex flex-col gap-2 text-xs font-bold text-[#1E1B4B]">
              <button
                type="button"
                onClick={() => scrollToSection("program")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Program &amp; Kurikulum
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("mentor")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Mentor Praktisi
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("testimoni")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                Testimoni (Contoh Tampilan)
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("faq")}
                className="rounded-lg bg-white px-3 py-2 text-left shadow-2xs"
              >
                FAQ
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION (2 Kolom Desktop / 1 Kolom Mobile) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-white to-[#F8FAFC] px-4 pb-8 pt-6 sm:px-8 sm:pb-10 sm:pt-9">
        {/* Soft background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-6 h-64 w-64 rounded-full bg-[#EEF2FF] blur-2xl"
        />

        <div
          className={`relative grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Left Copy Column */}
          <div className={isMobile ? "" : "col-span-6 pr-2"}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold text-[#4F46E5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              Batch Baru Dibuka
            </span>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#1E1B4B] ${
                isMobile ? "text-[26px] leading-[1.15]" : "text-[34px] leading-[1.12]"
              }`}
            >
              Kuasai Skill Baru,
              <br />
              Naik Level{" "}
              <span className="relative inline-block whitespace-nowrap">
                Kariermu
                <svg
                  viewBox="0 0 180 14"
                  fill="none"
                  className="mt-0.5 block h-2.5 w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C52 3 128 2 177 8.5"
                    stroke="#F59E0B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Belajar online dengan mentor praktisi, kurikulum terstruktur, dan
              sertifikat kelulusan — dirancang dari nol sampai siap mengerjakan
              proyek kerja dalam 12 minggu.
            </p>

            {/* Primary & Secondary CTAs */}
            <div
              className={`mt-5 flex gap-2.5 ${
                isMobile ? "grid grid-cols-2" : "flex-wrap items-center"
              }`}
            >
              <button
                type="button"
                onClick={() => scrollToSection("harga")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-[#1E1B4B] shadow-sm transition hover:bg-amber-400"
              >
                Ambil Kursi Saya
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("program")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#1E1B4B] shadow-2xs transition hover:border-indigo-200 hover:bg-[#EEF2FF]/60"
              >
                <PlayCircle className="h-3.5 w-3.5 text-[#4F46E5]" />
                Lihat Kurikulum
              </button>
            </div>

            {/* Social Proof & Trust Strip (Ditandai jelas sebagai Contoh Tampilan) */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-4">
              <div className="flex -space-x-2">
                {[
                  { src: "/images/website-cat01/kelasku-hero.jpg", alt: "Peserta 1" },
                  { src: "/images/website-cat01/mentor-rizky.jpg", alt: "Peserta 2" },
                  { src: "/images/website-cat01/mentor-nadia.jpg", alt: "Peserta 3" },
                  { src: "/images/website-cat01/mentor-dimas.jpg", alt: "Peserta 4" },
                ].map((av) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={av.alt}
                    src={av.src}
                    alt={av.alt}
                    className="h-7 w-7 rounded-full border-2 border-white object-cover object-top shadow-2xs"
                  />
                ))}
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-0.5 text-[#F59E0B]">
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]"
                    />
                  ))}
                </div>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-600">
                  4.9/5 dari alumni contoh ·{" "}
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-bold text-[#4F46E5]">
                    Contoh tampilan
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Column with Photo + Floating Cards */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative mx-auto max-w-[360px] pt-2">
              {/* Decorative lavender geometric circle + dots matching reference */}
              <div
                aria-hidden="true"
                className="absolute right-2 top-0 h-56 w-56 rounded-full bg-[#C7D2FE]/65"
              />
              <div
                aria-hidden="true"
                className="absolute left-4 top-2 grid grid-cols-6 gap-1.5 opacity-45"
              >
                {Array.from({ length: 24 }).map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className="h-1 w-1 rounded-full bg-[#4F46E5]"
                  />
                ))}
              </div>

              {/* Hero Student Image Frame */}
              <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-[#EEF2FF] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat01/kelasku-hero.jpg"
                  alt="Ilustrasi peserta belajar online di platform KelasKu"
                  className={`w-full object-cover object-top ${
                    isMobile ? "h-44" : "h-60"
                  }`}
                />
              </div>

              {/* Floating Card 1: Kelas Selesai 92% */}
              <div
                className={`rounded-2xl border border-slate-100 bg-white/95 p-2.5 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-6 mx-3 z-10"
                    : "absolute -right-2 top-3 z-10 w-44"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold text-[#1E1B4B]">
                      Kelas Selesai
                    </p>
                    <p className="text-[9.5px] font-medium text-slate-500">
                      Digital Marketing • 92%
                    </p>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[92%] rounded-full bg-[#4F46E5]" />
                </div>
              </div>

              {/* Floating Card 2: Mentor Live Class (shown cleanly on desktop, compact inline on mobile) */}
              {!isMobile && (
                <div className="absolute -bottom-3 -left-3 z-10 flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/website-cat01/mentor-rizky.jpg"
                    alt="Rizky Pratama"
                    className="h-8 w-8 rounded-full object-cover object-top"
                  />
                  <div className="leading-tight">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[11px] font-extrabold text-[#1E1B4B]">
                        Rizky Pratama
                      </p>
                      <Video className="h-3 w-3 text-[#4F46E5]" />
                    </div>
                    <p className="text-[9.5px] text-slate-500">
                      Mentor Product Designer
                    </p>
                    <span className="mt-1 inline-block rounded bg-[#EEF2FF] px-1.5 py-0.5 text-[8.5px] font-bold text-[#4F46E5]">
                      Live Class
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. STRIP KEPERCAYAAN / KEUNGGULAN UMUM (Pengganti logo perusahaan nyata) */}
        <div className="mt-7 rounded-2xl border border-indigo-100/80 bg-white px-4 py-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Pilar Keunggulan Program ·{" "}
              <span className="text-[#4F46E5]">Contoh Tampilan</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-[#1E1B4B]">
              <span className="rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-slate-200">
                Kurikulum Praktis
              </span>
              <span className="rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-slate-200">
                Akses Fleksibel 24/7
              </span>
              <span className="rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-slate-200">
                Review Proyek Mentor
              </span>
              <span className="rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-slate-200">
                Sertifikat Kelulusan
              </span>
            </div>
          </div>
        </div>

        {/* 3 Kartu Keunggulan Ikon (Mengikuti kartu bawah gambar visualisasi) */}
        <div
          className={`mt-5 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
              <Users className="h-4 w-4" />
            </span>
            <h2 className="mt-2.5 text-sm font-extrabold text-[#1E1B4B]">
              Mentor Berpengalaman
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Belajar langsung dari praktisi industri dengan panduan langkah demi
              langkah.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
            <h2 className="mt-2.5 text-sm font-extrabold text-[#1E1B4B]">
              Belajar Fleksibel
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Akses materi video dan latihan kapan saja, dari mana saja, via
              laptop maupun HP.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Award className="h-4 w-4" />
            </span>
            <h2 className="mt-2.5 text-sm font-extrabold text-[#1E1B4B]">
              Sertifikat &amp; Komunitas
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Dapatkan sertifikat kelulusan dan ruang diskusi alumni untuk tumbuh
              bersama.
            </p>
          </div>
        </div>
      </section>

      {/* 4. MASALAH -> SOLUSI */}
      <section className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8">
        <div className="max-w-xl">
          <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
            Masalah → Solusi Program
          </span>
          <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
            Kendala Belajar Mandiri yang Diselesaikan KelasKu
          </h2>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {[
            {
              icon: Layers,
              problem: "Materi acak dari internet bikin bingung mulai dari mana",
              solution: "Silabus terurut dari nol sampai proyek akhir",
            },
            {
              icon: MessageSquare,
              problem: "Mentok saat praktik dan tidak ada tempat bertanya",
              solution: "Live class interaktif & feedback langsung mentor",
            },
            {
              icon: GraduationCap,
              problem: "Sudah ikut banyak video tapi belum punya karya nyata",
              solution: "Studi kasus siap masuk portofolio kerja",
            },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.solution}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#4F46E5] shadow-2xs">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-2.5 text-[11px] font-semibold text-rose-700">
                    Masalah: {row.problem}
                  </p>
                </div>
                <div className="mt-3 border-t border-slate-200/80 pt-2.5">
                  <p className="text-xs font-extrabold text-[#1E1B4B]">
                    Solusi: {row.solution}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. KURIKULUM: ACCORDION 4 MODUL */}
      <section
        id={`${idPrefix}-program`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1E1B4B]">
              Kurikulum 12 Minggu
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
              4 Modul Praktis dari Dasar hingga Siap Kerja
            </h2>
          </div>
          <span className="text-[11px] font-bold text-[#4F46E5]">
            Klik modul untuk melihat materi
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {CURRICULUM_MODULES.map((mod, idx) => {
            const isOpen = openModule === idx;
            return (
              <div
                key={mod.code}
                className={`overflow-hidden rounded-2xl border bg-white transition ${
                  isOpen
                    ? "border-[#4F46E5] shadow-sm"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenModule(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 rounded-lg bg-[#EEF2FF] px-2 py-1 text-[10px] font-extrabold text-[#4F46E5]">
                      {mod.code}
                    </span>
                    <span className="truncate text-xs font-extrabold text-[#1E1B4B] sm:text-sm">
                      {mod.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!isMobile && (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {mod.duration}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition ${
                        isOpen ? "rotate-180 text-[#4F46E5]" : ""
                      }`}
                    />
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-indigo-50/30 px-4 py-3">
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. MENTOR */}
      <section
        id={`${idPrefix}-mentor`}
        className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
              Dibimbing Praktisi
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
              Profil Mentor KelasKu
            </h2>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
            Contoh profil mentor
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {MENTORS.map((m) => (
            <div
              key={m.name}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.photo}
                alt={m.name}
                className="h-14 w-14 shrink-0 rounded-2xl border border-white object-cover object-top shadow-xs"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#1E1B4B] sm:text-sm">
                  {m.name}
                </p>
                <p className="text-[11px] font-bold text-[#4F46E5]">{m.role}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-600">
                  {m.specialty}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. HARGA: 2 KARTU PAKET CONTOH (TANPA HARGA CORET/TIMER) */}
      <section
        id={`${idPrefix}-harga`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-8 sm:px-8"
      >
        <div className="text-center">
          <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1E1B4B]">
            Contoh Paket Belajar
          </span>
          <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
            Pilih Jalur Belajar Sesuai Kebutuhanmu
          </h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Contoh tampilan kartu paket contoh (tanpa harga coret atau timer
            hitungan mundur)
          </p>
        </div>

        <div
          className={`mx-auto mt-5 grid max-w-2xl gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {/* Paket Reguler */}
          <div
            onClick={() => setSelectedPlan("reguler")}
            className={`cursor-pointer rounded-2xl border bg-white p-5 transition ${
              selectedPlan === "reguler"
                ? "border-[#4F46E5] ring-2 ring-[#EEF2FF]"
                : "border-slate-200"
            }`}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Paket Mandiri
            </p>
            <p className="mt-2 text-2xl font-black text-[#1E1B4B]">
              Rp 249.000
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Contoh nominal · Akses belajar mandiri
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-700">
              {[
                "Akses seluruh video 4 modul",
                "Modul PDF & template latihan",
                "Kuis evaluasi mandiri",
                "Sertifikat kelulusan digital",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setSelectedPlan("reguler")}
              className="mt-5 w-full rounded-full border border-slate-200 bg-white py-2 text-xs font-bold text-[#1E1B4B] transition hover:bg-slate-50"
            >
              {selectedPlan === "reguler"
                ? "Dipilih di Simulasi ✓"
                : "Pilih Paket Mandiri"}
            </button>
          </div>

          {/* Paket Intensif (Paling Dipilih) */}
          <div
            onClick={() => setSelectedPlan("intensif")}
            className={`relative cursor-pointer rounded-2xl border-2 bg-white p-5 shadow-md transition ${
              selectedPlan === "intensif"
                ? "border-[#4F46E5] ring-4 ring-[#EEF2FF]"
                : "border-[#4F46E5]/60"
            }`}
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1E1B4B]">
              <Sparkles className="h-3 w-3" />
              Paling Dipilih
            </span>
            <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-[#4F46E5]">
              Paket Intensif + Mentor
            </p>
            <p className="mt-1.5 text-2xl font-black text-[#1E1B4B]">
              Rp 499.000
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Contoh nominal · Pendampingan penuh 12 minggu
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-700">
              {[
                "Semua materi Paket Mandiri",
                "6x Live Class tanya jawab mentor",
                "Review tugas & bedah portofolio 1-on-1",
                "Grup diskusi komunitas alumni",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setSelectedPlan("intensif")}
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F59E0B] py-2.5 text-xs font-extrabold text-[#1E1B4B] shadow-xs transition hover:bg-amber-400"
            >
              {selectedPlan === "intensif"
                ? "Ambil Paket Intensif ✓"
                : "Ambil Kursi Saya →"}
            </button>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONI CONTOH (BERLABEL JELAS "CONTOH TAMPILAN") */}
      <section
        id={`${idPrefix}-testimoni`}
        className="border-t border-slate-100 bg-white px-4 py-8 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-0.5 text-[10px] font-extrabold text-[#4F46E5]">
              Contoh tampilan · Testimoni Ilustrasi
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
              Cerita Peserta (Contoh Tampilan)
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {SAMPLE_TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-[#F59E0B]">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]"
                      />
                    ))}
                  </div>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200">
                    Contoh tampilan
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-3.5 flex items-center gap-2.5 border-t border-slate-200/70 pt-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="h-8 w-8 rounded-full object-cover object-top"
                />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-xs font-extrabold text-[#1E1B4B]">
                    {item.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">
                    {item.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FAQ ACCORDION (4 PERTANYAAN) */}
      <section
        id={`${idPrefix}-faq`}
        className="border-t border-slate-100 bg-[#F8FAFC] px-4 py-8 sm:px-8"
      >
        <div className="max-w-xl">
          <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 border border-slate-200">
            Pertanyaan Umum
          </span>
          <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#1E1B4B] sm:text-xl">
            FAQ Program KelasKu
          </h2>
        </div>

        <div className="mt-4 space-y-2">
          {SAMPLE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className={`overflow-hidden rounded-2xl border bg-white ${
                  isOpen ? "border-[#4F46E5]" : "border-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-extrabold text-[#1E1B4B]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                      isOpen ? "rotate-180 text-[#4F46E5]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. CTA PENUTUP BESAR + FOOTER MINI */}
      <section className="px-4 py-8 sm:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4F46E5] p-6 text-center text-white shadow-lg sm:p-8">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold text-amber-300">
            Contoh Desain Landing Page Promosi
          </span>
          <h2 className="mt-2.5 text-lg font-extrabold tracking-tight sm:text-2xl">
            Siap Kuasai Skill Baru &amp; Bangun Portofolio?
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-indigo-100">
            Amankan kursimu di batch terbaru KelasKu atau lihat kembali modul
            kurikulum sebelum mendaftar.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection("harga")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#1E1B4B] shadow-md transition hover:bg-amber-400"
            >
              Ambil Kursi Saya
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("program")}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Lihat Kurikulum
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-[#1E1B4B] px-4 py-5 text-[11px] text-indigo-200 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-white">
            KelasKu · Contoh Brand Edukasi
          </span>
          <span>
            Contoh tampilan Landing Page Promosi · DigiLearn Web Studio
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Sticky Bottom CTA Bar sesuai visualisasi */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("harga")}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] py-2.5 text-xs font-extrabold text-[#1E1B4B] shadow-sm transition hover:bg-amber-400"
          >
            Daftar Sekarang
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
