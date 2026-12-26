"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Baby,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  HeartPulse,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Smile,
  Star,
  Stethoscope,
  Video,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const CLINIC_SERVICES = [
  {
    id: "umum",
    icon: Stethoscope,
    iconBg: "bg-[#E6F4F1] text-[#0E7C7B]",
    title: "Dokter Umum",
    desc: "Pemeriksaan umum, konsultasi & pengobatan harian keluarga.",
    detail:
      "Melayani pemeriksaan keluhan harian, kontrol tensi & gula darah, serta surat keterangan sehat.",
  },
  {
    id: "gigi",
    icon: Smile,
    iconBg: "bg-sky-50 text-sky-700",
    title: "Dokter Gigi",
    desc: "Perawatan gigi, pembersihan karang, behel & estetika.",
    detail:
      "Scaling nyaman, penambalan estetik, perawatan gigi anak, serta konsultasi ortodonti.",
  },
  {
    id: "anak",
    icon: Baby,
    iconBg: "bg-rose-50 text-rose-600",
    title: "Kesehatan Anak",
    desc: "Imunisasi dasar/lanjutan, tumbuh kembang & pediatri.",
    detail:
      "Ruang poli ramah anak dengan buku pantau imunisasi dan konsultasi gizi si kecil.",
  },
  {
    id: "lab",
    icon: FlaskConical,
    iconBg: "bg-violet-50 text-violet-700",
    title: "Laboratorium",
    desc: "Tes darah rutin, urine & panel pemeriksaan kesehatan lengkap.",
    detail:
      "Pengambilan sampel tertib dengan hasil ringkas yang mudah dikonsultasikan ke dokter.",
  },
];

const DOCTORS = [
  {
    id: "dr-andi",
    name: "dr. Andi Pratama",
    role: "Dokter Umum",
    schedule: "Senin – Jumat",
    status: "Tersedia Hari Ini",
    availableToday: true,
    photo: "/images/website-cat11/dr-andi.jpg",
  },
  {
    id: "dr-sinta",
    name: "dr. Sinta Maharani, drg.",
    role: "Dokter Gigi",
    schedule: "Senin – Sabtu",
    status: "Tersedia Hari Ini",
    availableToday: true,
    photo: "/images/website-cat11/dr-sinta.jpg",
  },
  {
    id: "dr-fitri",
    name: "dr. Fitri Rahmawati, Sp.A",
    role: "Dokter Anak",
    schedule: "Selasa – Sabtu",
    status: "Jadwal Besok",
    availableToday: false,
    photo: "/images/website-cat11/dr-fitri.jpg",
  },
  {
    id: "dr-rian",
    name: "dr. Rian Hidayat",
    role: "Dokter Umum",
    schedule: "Senin – Jumat",
    status: "Tersedia Hari Ini",
    availableToday: true,
    photo: "/images/website-cat11/dr-rian.jpg",
  },
];

const HEALTH_ARTICLES = [
  {
    tag: "Kesehatan Anak · Contoh",
    title: "Panduan Jadwal Imunisasi Dasar & Lanjutan untuk Balita",
    excerpt:
      "Ringkasan waktu kontrol rutin agar perlindungan kekebalan anak tetap terjaga.",
  },
  {
    tag: "Pencegahan · Contoh",
    title: "Kapan Keluarga Perlu Melakukan Pemeriksaan Lab Tahunan?",
    excerpt:
      "Mengenal parameter cek gula darah, kolesterol, dan fungsi dasar secara berkala.",
  },
  {
    tag: "Gigi & Mulut · Contoh",
    title: "Kebiasaan Merawat Kesehatan Gigi Sejak Usia Dini di Rumah",
    excerpt:
      "Tips memilih sikat gigi lembut serta jadwal kontrol tiap 6 bulan ke dokter gigi.",
  },
];

function KlinikSehatLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          light ? "bg-white/15 text-[#A8E6CF]" : "bg-[#E6F4F1] text-[#0E7C7B]"
        }`}
      >
        <HeartPulse className="h-4.5 w-4.5" />
      </span>
      <span className="leading-none">
        <span
          className={`block text-xs font-extrabold tracking-tight ${
            light ? "text-white" : "text-[#1B2A4E]"
          }`}
        >
          Klinik
        </span>
        <span
          className={`mt-0.5 block text-[10px] font-bold ${
            light ? "text-[#A8E6CF]" : "text-[#0E7C7B]"
          }`}
        >
          Sehat Keluarga
        </span>
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 11 (Klinik / Kesehatan — Klinik Sehat Keluarga).
 */
export function ClinicHealthCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#1B2A4E]"
    >
      {/* Mini Header */}
      <div className="flex items-center justify-between border-b border-teal-100 px-3 py-1.5">
        <KlinikSehatLogo />
        <span className="rounded-lg bg-[#0E7C7B] px-2 py-0.5 text-[7px] font-bold text-white">
          Buat Janji Temu
        </span>
      </div>

      {/* Hero Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-gradient-to-br from-[#E6F4F1]/70 via-white to-white px-3 py-2">
        <div className="col-span-7">
          <span className="inline-block rounded-full bg-[#E6F4F1] px-2 py-0.5 text-[6px] font-bold text-[#0E7C7B]">
            • Klinik Keluarga · Contoh
          </span>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.12] text-[#1B2A4E]">
            Kesehatan Keluarga Anda,{" "}
            <span className="text-[#0E7C7B]">Prioritas Kami</span>
          </p>
          <div className="mt-2 flex gap-1">
            <span className="rounded-full bg-[#0E7C7B] px-2 py-0.5 text-[6.5px] font-bold text-white">
              Pilih Dokter →
            </span>
          </div>
        </div>
        <div className="relative col-span-5 overflow-hidden rounded-xl border border-teal-100 shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/website-cat11/clinic-hero.jpg"
            alt="Contoh tampilan konsultasi dokter dan keluarga"
            className="h-24 w-full object-cover"
          />
          <span className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#0E7C7B]">
            ★ 4.9/5 · Contoh
          </span>
        </div>
      </div>

      {/* Mini 4 Layanan */}
      <div className="grid grid-cols-4 gap-1 border-t border-slate-100 bg-[#F8FAFC] px-2.5 py-2 text-center">
        {CLINIC_SERVICES.map((svc) => (
          <div
            key={svc.id}
            className="rounded-lg border border-teal-100 bg-white p-1"
          >
            <p className="truncate text-[6.5px] font-extrabold text-[#1B2A4E]">
              {svc.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Website Klinik Kesehatan Utuh (8 Section) untuk Kategori 11: Klinik / Kesehatan (Klinik Sehat Keluarga).
 * Responsif sungguhan di Desktop (hero 2 kolom, layanan & dokter grid 4 kolom) & Mobile (layanan grid 2 kolom, daftar dokter bertumpuk, CTA Buat Janji Temu lengket).
 */
export function ClinicHealthFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState(DOCTORS[0].name);
  const [selectedSlot, setSelectedSlot] = useState("Pagi · 09.00 WIB");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const idPrefix = `cat11-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleBooking = (e: FormEvent) => {
    e.preventDefault();
    setBookingConfirmed(true);
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#1B2A4E]"
    >
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-20 border-b border-teal-100 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-7">
          <KlinikSehatLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile Klinik Sehat Keluarga"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-100 bg-white text-[#0E7C7B]"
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
                  onClick={() => scrollToSection("beranda")}
                  className="border-b-2 border-[#0E7C7B] pb-0.5 font-bold text-[#1B2A4E]"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("layanan")}
                  className="transition hover:text-[#0E7C7B]"
                >
                  Layanan
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("dokter")}
                  className="transition hover:text-[#0E7C7B]"
                >
                  Dokter
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("fasilitas")}
                  className="transition hover:text-[#0E7C7B]"
                >
                  Tentang Kami
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("artikel")}
                  className="transition hover:text-[#0E7C7B]"
                >
                  Artikel
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("lokasi")}
                  className="transition hover:text-[#0E7C7B]"
                >
                  Kontak
                </button>
              </nav>

              <span className="hidden items-center gap-1 text-[10.5px] font-bold text-slate-600 lg:inline-flex">
                <Phone className="h-3 w-3 text-[#0E7C7B]" />
                (021) 555-0123
              </span>

              <button
                type="button"
                onClick={() => scrollToSection("janji")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E7C7B] px-3.5 py-2 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#0B6665]"
              >
                <Calendar className="h-3.5 w-3.5" />
                Buat Janji Temu
              </button>
            </div>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div className="border-t border-teal-100 bg-[#E6F4F1] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#1B2A4E]">
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Layanan Poli
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("dokter")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Temui Dokter
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("janji")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Buat Janji Temu
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("lokasi")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Lokasi &amp; Jam Buka
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO TENANG & TERPERCAYA */}
      <section
        id={`${idPrefix}-beranda`}
        className="bg-gradient-to-b from-[#E6F4F1]/75 via-[#F4FAF8] to-white px-4 pb-6 pt-5 sm:px-7 sm:pt-7"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Left Hero */}
          <div className={isMobile ? "" : "col-span-6"}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-white px-3 py-1 text-[10px] font-bold text-[#0E7C7B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#17A398]" />
              Klinik Keluarga Terpercaya · Contoh tampilan
            </span>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#1B2A4E] ${
                isMobile ? "text-2xl leading-[1.15]" : "text-[32px] leading-[1.12]"
              }`}
            >
              Kesehatan Keluarga Anda,
              <br />
              <span className="text-[#0E7C7B]">Prioritas Kami</span>
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              Memberikan layanan kesehatan yang komprehensif, mudah diakses, dan
              penuh kepedulian untuk seluruh anggota keluarga Anda.
            </p>

            {/* Dual CTAs */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("dokter")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E7C7B] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#0B6665]"
              >
                Pilih Dokter
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#1B2A4E] transition hover:border-[#0E7C7B]"
              >
                Lihat Layanan →
              </button>
            </div>

            {/* Statistik Contoh */}
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-teal-100 pt-4">
              <div>
                <p className="text-base font-black text-[#1B2A4E] sm:text-lg">
                  15+
                </p>
                <p className="text-[9.5px] text-slate-500">
                  Tahun Pengalaman · Contoh
                </p>
              </div>
              <div>
                <p className="text-base font-black text-[#1B2A4E] sm:text-lg">
                  20rb+
                </p>
                <p className="text-[9.5px] text-slate-500">
                  Pasien Terlayani · Contoh
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-base font-black text-[#1B2A4E] sm:text-lg">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  4.9/5
                </p>
                <p className="text-[9.5px] text-slate-500">
                  Rating · Contoh tampilan
                </p>
              </div>
            </div>
          </div>

          {/* Right Visual: Foto Dokter & Keluarga + Kartu Melayang */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative pt-1">
              <div className="overflow-hidden rounded-[26px] border-4 border-white bg-[#E6F4F1] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat11/clinic-hero.jpg"
                  alt="Contoh tampilan dokter memeriksa pasien keluarga dengan ramah"
                  className={`w-full object-cover ${
                    isMobile ? "h-44" : "h-56"
                  }`}
                />
              </div>

              {/* Floating Card 1: Konsultasi Online (Desktop) */}
              {!isMobile && (
                <div className="absolute -left-4 top-6 z-10 w-44 rounded-2xl border border-teal-100 bg-white/95 p-3 shadow-lg backdrop-blur">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0E7C7B]">
                    <Video className="h-3.5 w-3.5" />
                  </span>
                  <p className="mt-2 text-xs font-extrabold text-[#1B2A4E]">
                    Konsultasi Online
                  </p>
                  <p className="text-[9.5px] text-slate-500">
                    Bertemu dokter dari rumah
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-[#0E7C7B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Tersedia Sekarang · Contoh
                  </p>
                </div>
              )}

              {/* Floating Card 2: Rating Pasien Contoh */}
              <div
                className={`rounded-2xl border border-teal-100 bg-white/95 px-3 py-2 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-5 mx-3 z-10 inline-flex items-center gap-2"
                    : "absolute -bottom-3 right-3 z-10 flex items-center gap-2.5"
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F4F1] text-[#0E7C7B]">
                  <Stethoscope className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        className="h-2.5 w-2.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mt-0.5 text-xs font-black text-[#1B2A4E]">
                    4.9/5.0 ·{" "}
                    <span className="text-[9px] font-bold text-[#0E7C7B]">
                      Contoh tampilan
                    </span>
                  </p>
                  <p className="text-[9px] text-slate-500">
                    dari 2.480+ ulasan contoh
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LAYANAN KAMI (4 Kolom Desktop / 2 Kolom Mobile) */}
      <section
        id={`${idPrefix}-layanan`}
        className="border-t border-teal-50 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#1B2A4E] sm:text-lg">
              Layanan Kami
            </h2>
            <p className="text-[11px] text-slate-500">
              Layanan unggulan untuk kebutuhan kesehatan keluarga Anda
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("janji")}
            className="text-xs font-bold text-[#0E7C7B] hover:underline"
          >
            Buat Janji Poli →
          </button>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {CLINIC_SERVICES.map((svc) => {
            const Icon = svc.icon;
            const isOpen = expandedService === svc.id;
            return (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F9FCFB] p-4 shadow-2xs"
              >
                <div>
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${svc.iconBg}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-2.5 text-xs font-extrabold text-[#1B2A4E] sm:text-sm">
                    {svc.title}
                  </h3>
                  {!isMobile && (
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {svc.desc}
                    </p>
                  )}
                  {isOpen && (
                    <p className="mt-2 rounded-xl bg-white p-2 text-[10px] leading-relaxed text-[#0E7C7B] border border-teal-100">
                      {svc.detail}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedService(isOpen ? null : svc.id)}
                  className="mt-3 inline-flex items-center gap-1 text-left text-[11px] font-bold text-[#0E7C7B] hover:underline"
                >
                  {isOpen ? "Tutup" : "Pelajari →"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TEMUI DOKTER KAMI (4 Kolom Desktop / Bertumpuk Mobile) */}
      <section
        id={`${idPrefix}-dokter`}
        className="border-t border-teal-50 bg-[#F6FAF9] px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#1B2A4E] sm:text-lg">
              Temui Dokter Kami (Contoh Profil &amp; Jadwal)
            </h2>
            <p className="text-[11px] text-slate-500">
              Pilih dokter untuk langsung menjadwalkan kunjungan klinik
            </p>
          </div>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#0E7C7B] border border-teal-100">
            Contoh tampilan
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-4"
          }`}
        >
          {DOCTORS.map((doc) =>
            isMobile ? (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  setSelectedDoctor(doc.name);
                  scrollToSection("janji");
                }}
                className="flex items-center justify-between gap-3 rounded-2xl border border-teal-100 bg-white p-3 text-left shadow-2xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={doc.photo}
                    alt={doc.name}
                    className="h-11 w-11 shrink-0 rounded-full object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#1B2A4E]">
                      {doc.name}
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#0E7C7B]">
                      {doc.role}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-bold ${
                    doc.availableToday ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  • {doc.status}
                </span>
              </button>
            ) : (
              <div
                key={doc.id}
                className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-2xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={doc.photo}
                  alt={doc.name}
                  className="h-28 w-full object-cover object-top"
                />
                <div className="p-3.5">
                  <p className="truncate text-xs font-extrabold text-[#1B2A4E]">
                    {doc.name}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-bold text-[#0E7C7B]">
                    {doc.role}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-slate-100 pt-2 text-[9.5px]">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" />
                      {doc.schedule}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoctor(doc.name);
                        scrollToSection("janji");
                      }}
                      className={`font-extrabold ${
                        doc.availableToday
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {doc.status} →
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* 5. ALUR BUAT JANJI (Pilih Dokter -> Pilih Jadwal -> Konfirmasi) */}
      <section
        id={`${idPrefix}-janji`}
        className="border-t border-teal-50 bg-white px-4 py-8 sm:px-7"
      >
        <div className="rounded-3xl border border-teal-200/70 bg-[#E6F4F1]/45 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold text-[#0E7C7B] border border-teal-100">
                Alur Buat Janji 3 Langkah · Contoh tampilan
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-[#1B2A4E]">
                Pendaftaran Kunjungan Lebih Tertib Tanpa Antre Lama
              </h2>
            </div>
          </div>

          <div
            className={`mt-4 grid gap-3 ${
              isMobile ? "grid-cols-1" : "grid-cols-3"
            }`}
          >
            {[
              {
                num: "01",
                title: "Pilih Dokter / Poli",
                desc: "Sesuaikan dengan keluhan dan dokter pilihan Anda.",
              },
              {
                num: "02",
                title: "Pilih Jadwal Sesi",
                desc: "Tersedia slot pagi, siang, hingga malam hari.",
              },
              {
                num: "03",
                title: "Konfirmasi Kedatangan",
                desc: "Dapatkan nomor antrean langsung via WhatsApp klinik.",
              },
            ].map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-teal-100 bg-white p-3.5"
              >
                <span className="font-mono text-xs font-black text-[#0E7C7B]">
                  Langkah {s.num}
                </span>
                <p className="mt-1 text-xs font-extrabold text-[#1B2A4E]">
                  {s.title}
                </p>
                <p className="mt-0.5 text-[10.5px] text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>

          {bookingConfirmed ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-white p-4 text-xs text-emerald-900">
              <p className="inline-flex items-center gap-1.5 font-extrabold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Simulasi Janji Temu Tercatat (Contoh tampilan)
              </p>
              <p className="mt-1 text-slate-600">
                Dokter: <strong>{selectedDoctor}</strong> · Sesi:{" "}
                <strong>{selectedSlot}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setBookingConfirmed(false)}
                className="mt-2 font-bold text-[#0E7C7B] underline"
              >
                Ubah jadwal simulasi
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBooking}
              className="mt-4 grid gap-2.5 rounded-2xl border border-teal-100 bg-white p-4 sm:grid-cols-12"
            >
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#1B2A4E] sm:col-span-4"
              >
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.role})
                  </option>
                ))}
              </select>

              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#1B2A4E] sm:col-span-4"
              >
                <option>Pagi · 09.00 WIB</option>
                <option>Siang · 13.30 WIB</option>
                <option>Sore · 16.30 WIB</option>
              </select>

              <button
                type="submit"
                className="rounded-xl bg-[#0E7C7B] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#0B6665] sm:col-span-4"
              >
                Konfirmasi Janji Temu →
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 6. FASILITAS & ASURANSI MITRA CONTOH + 7. ARTIKEL & TESTIMONI */}
      <section
        id={`${idPrefix}-fasilitas`}
        className="border-t border-teal-50 bg-[#F6FAF9] px-4 py-7 sm:px-7"
      >
        <div
          className={`grid gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          <div className="rounded-2xl border border-teal-100 bg-white p-4">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0E7C7B]">
              <Building2 className="h-3.5 w-3.5" />
              Fasilitas &amp; Jaminan Mitra · Contoh tampilan
            </span>
            <p className="mt-1.5 text-sm font-extrabold text-[#1B2A4E]">
              Kenyamanan Ruang Klinik &amp; Dukungan Penjaminan
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[10.5px] font-bold text-[#1B2A4E]">
              {[
                "Ruang Tunggu Ramah Anak",
                "Instalasi Farmasi Resep",
                "Laboratorium Terpadu",
                "Asuransi Kesehatan Mitra (Contoh)",
              ].map((fac) => (
                <span
                  key={fac}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-1 text-[#0E7C7B]"
                >
                  <ShieldCheck className="h-3 w-3" />
                  {fac}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-teal-100 bg-white p-4">
            <span className="inline-block rounded bg-[#E6F4F1] px-2 py-0.5 text-[9.5px] font-bold text-[#0E7C7B]">
              Contoh tampilan · Testimoni Pasien
            </span>
            <p className="mt-2.5 text-xs italic text-[#1B2A4E]">
              &ldquo;Daftar antrean anak lewat web sangat menolong karena bisa
              datang pas mendekati jam praktik dokter tanpa menunggu terlalu
              lama.&rdquo;
            </p>
            <p className="mt-2 text-[10.5px] font-bold text-slate-500">
              — Ibu Ratna Sari (Pasien Contoh)
            </p>
          </div>
        </div>
      </section>

      <section
        id={`${idPrefix}-artikel`}
        className="border-t border-teal-50 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#0E7C7B]" />
          <h2 className="text-base font-extrabold text-[#1B2A4E] sm:text-lg">
            Artikel Edukasi Kesehatan (Contoh Tampilan)
          </h2>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {HEALTH_ARTICLES.map((art) => (
            <div
              key={art.title}
              className="rounded-2xl border border-slate-200 bg-[#F9FCFB] p-4"
            >
              <span className="text-[9.5px] font-extrabold text-[#0E7C7B]">
                {art.tag}
              </span>
              <h3 className="mt-1 text-xs font-extrabold leading-snug text-[#1B2A4E]">
                {art.title}
              </h3>
              <p className="mt-1 text-[10.5px] text-slate-600">{art.excerpt}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. CTA JANJI TEMU + LOKASI & JAM OPERASIONAL + FOOTER */}
      <section
        id={`${idPrefix}-lokasi`}
        className="border-t border-teal-50 bg-[#F6FAF9] px-4 py-7 sm:px-7"
      >
        <div className="grid gap-5 rounded-3xl bg-[#1B2A4E] p-5 text-white sm:grid-cols-12 sm:p-7">
          <div className="sm:col-span-7">
            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold text-[#A8E6CF]">
              Lokasi &amp; Jam Praktik · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold sm:text-2xl">
              Butuh Konsultasi Kesehatan Keluarga Hari Ini?
            </h2>
            <p className="mt-1.5 text-xs text-slate-300">
              Jl. Kesehatan Keluarga No. 12, Jakarta Selatan (Alamat Contoh) ·
              Buka Setiap Hari 07.00 – 21.00 WIB.
            </p>
            <button
              type="button"
              onClick={() => scrollToSection("janji")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#17A398] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#138A81]"
            >
              <Calendar className="h-3.5 w-3.5" />
              Buat Janji Temu Sekarang
            </button>
          </div>

          <div className="sm:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-4">
              <div className="flex items-center justify-between text-[10px] text-[#A8E6CF]">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Compass className="h-3.5 w-3.5" />
                  Peta Lokasi Klinik
                </span>
                <span>Maps Pasien</span>
              </div>
              <div className="my-2.5 flex h-16 items-center justify-center rounded-xl border border-dashed border-white/25 bg-black/20 text-[10.5px]">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-[#A8E6CF]" />
                Pin Lokasi Klinik (Contoh Tampilan)
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#111C35] px-4 py-5 text-[11px] text-slate-300 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <KlinikSehatLogo light />
          <span>
            © Klinik Sehat Keluarga (Klinik Contoh) — Contoh Tampilan · DigiLearn
            Web Studio
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: CTA "Buat Janji Temu" lengket di bawah */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-teal-100 bg-white/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(14,124,123,0.1)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("janji")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E7C7B] py-2.5 text-xs font-extrabold text-white shadow-sm"
          >
            <Calendar className="h-3.5 w-3.5 text-[#A8E6CF]" />
            Buat Janji Temu
          </button>
        </div>
      )}
    </div>
  );
}
