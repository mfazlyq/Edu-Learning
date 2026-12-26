"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Download,
  Layers,
  Layout,
  Mail,
  Menu,
  Palette,
  Send,
  Sparkles,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const PORTFOLIO_WORKS = [
  {
    id: "finpay",
    title: "Finpay — Mobile App",
    category: "UI/UX Design",
    tags: "UI/UX Design, Mobile App",
    year: "2025",
    image: "/images/website-cat08/work-finpay.jpg",
    summary:
      "Perancangan ulang alur transfer & ringkasan keuangan personal agar lebih cepat dipindai di layar HP (Studi kasus contoh).",
  },
  {
    id: "kala-coffee",
    title: "Kala Coffee — Branding",
    category: "Branding",
    tags: "Brand Identity, Packaging",
    year: "2024",
    image: "/images/website-cat08/work-kala.jpg",
    summary:
      "Identitas visual modern kontras hitam-lime serta sistem kemasan kopi spesialti dan kartu member (Studi kasus contoh).",
  },
  {
    id: "lumina",
    title: "Lumina — Website Redesign",
    category: "Web Design",
    tags: "Web Design, UX Research",
    year: "2024",
    image: "/images/website-cat08/work-lumina.jpg",
    summary:
      "Tata ulang editorial situs merek fashion lokal untuk memperjelas navigasi koleksi & meningkatkan konversi katalog (Contoh).",
  },
  {
    id: "nusantara",
    title: "Nusantara — Photography Series",
    category: "Fotografi",
    tags: "Fotografi, Editorial",
    year: "2025",
    image: "/images/website-cat08/work-nusantara.jpg",
    summary:
      "Dokumentasi lanskap pegunungan dan kisah perjalanan alam Indonesia untuk publikasi majalah digital (Contoh).",
  },
];

const SERVICES = [
  {
    num: "01",
    icon: Layers,
    title: "UI/UX Design",
    desc: "Riset pengalaman pengguna, wireframe alur produk, hingga sistem antarmuka aplikasi web & mobile siap dikembangkan.",
  },
  {
    num: "02",
    icon: Layout,
    title: "Web Design",
    desc: "Desain website editorial, landing page produk, dan company profile berhierarki tipografi kuat di Desktop maupun HP.",
  },
  {
    num: "03",
    icon: Camera,
    title: "Fotografi",
    desc: "Pemotretan produk komersial, potret profil profesional, serta seri editorial visual merek.",
  },
  {
    num: "04",
    icon: Palette,
    title: "Branding",
    desc: "Penyusunan logo, palet warna khas, tipografi, dan panduan identitas visual yang konsisten di media digital.",
  },
];

const CLIENT_TESTIMONIALS = [
  {
    name: "Sarah Wijaya",
    role: "Product Lead · Startup Fintech (Contoh)",
    quote:
      "Raka mampu menerjemahkan fitur keuangan yang kompleks menjadi antarmuka mobile yang sangat ringan dipahami pengguna baru.",
  },
  {
    name: "Bima Nugraha",
    role: "Founder Brand Kopi Lokal (Contoh)",
    quote:
      "Identitas visual dan panduan warna yang dibuat membuat kemasan serta website kami langsung terasa berbeda dan mudah diingat.",
  },
];

function RpMonogramLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-0.5 leading-none">
      <span
        className={`text-lg font-black tracking-tighter ${
          light ? "text-white" : "text-[#0A0A0A]"
        }`}
      >
        RP
      </span>
      <span className="h-2 w-2 rounded-full bg-[#C8F31D]" />
    </span>
  );
}

/**
 * Thumbnail editorial Kategori 08 (Portofolio Pribadi — Raka Pradana).
 */
export function PersonalPortfolioCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#0A0A0A]"
    >
      {/* Mini Header */}
      <div className="flex items-center justify-between border-b border-stone-200 px-3 py-1.5">
        <RpMonogramLogo />
        <div className="hidden items-center gap-2 text-[7px] font-semibold text-stone-500 sm:flex">
          <span>Karya</span>
          <span>Tentang</span>
          <span>Layanan</span>
        </div>
        <span className="rounded-full bg-[#0A0A0A] px-2.5 py-0.5 text-[7px] font-bold text-white">
          Hire Saya ↗
        </span>
      </div>

      {/* Editorial Hero Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-[#F4F4F2]/50 px-3 py-2">
        <div className="col-span-7">
          <p className="text-[6px] font-bold uppercase tracking-wider text-stone-500">
            UI DESIGNER &amp; PHOTOGRAPHER
          </p>
          <p className="mt-1 text-[11px] font-black leading-[1.08] tracking-tight text-[#0A0A0A]">
            Saya Merancang Pengalaman Digital yang Berkesan{" "}
            <span className="text-[#94B800]">✻</span>
          </p>
          <div className="mt-2 flex items-center gap-1">
            <span className="rounded-full bg-[#0A0A0A] px-2 py-0.5 text-[6.5px] font-bold text-white">
              Lihat Karya →
            </span>
            <span className="rounded-full border border-stone-300 bg-white px-2 py-0.5 text-[6.5px] font-bold text-[#0A0A0A]">
              Unduh CV
            </span>
          </div>
        </div>

        <div className="relative col-span-5 flex justify-center">
          <div className="relative h-24 w-full overflow-hidden rounded-2xl bg-[#E8E8E3]">
            <span
              aria-hidden="true"
              className="absolute -bottom-3 -left-3 h-16 w-16 rounded-full bg-[#C8F31D]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/website-cat08/raka-portrait.jpg"
              alt="Contoh tampilan potret Raka Pradana"
              className="relative z-10 h-full w-full object-cover object-top"
            />
            <span className="absolute right-1 top-1 z-20 rounded-full bg-[#0A0A0A] px-1.5 py-0.5 text-[5.5px] font-bold text-[#C8F31D]">
              OPEN TO WORK
            </span>
          </div>
        </div>
      </div>

      {/* Mini Stats + 4 Karya Grid */}
      <div className="border-t border-stone-200 bg-white px-2.5 py-2">
        <div className="grid grid-cols-4 gap-1.5">
          {PORTFOLIO_WORKS.map((w) => (
            <div
              key={w.id}
              className="overflow-hidden rounded-lg border border-stone-200 bg-[#F4F4F2]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={w.image}
                alt={w.title}
                className="h-9 w-full object-cover"
              />
              <p className="truncate p-1 text-[6px] font-bold text-[#0A0A0A]">
                {w.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Portofolio Editorial Utuh (8 Section) untuk Kategori 08: Portofolio Pribadi (Raka Pradana).
 * Responsif sungguhan di Desktop (tipografi raksasa 2 kolom, grid karya 4 kolom) & Mobile (headline besar, statistik 3 kolom, karya geser horizontal, CTA Hire Saya lengket).
 */
export function PersonalPortfolioFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);
  const [cvFeedback, setCvFeedback] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const idPrefix = `cat08-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactSent(true);
  };

  const filteredWorks =
    activeFilter === "Semua"
      ? PORTFOLIO_WORKS
      : PORTFOLIO_WORKS.filter((w) => w.category === activeFilter);

  const activeWork = PORTFOLIO_WORKS.find((w) => w.id === selectedWorkId);

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#0A0A0A]"
    >
      {/* 1. NAVBAR EDITORIAL */}
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3 sm:px-7">
          <RpMonogramLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile RP."
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-[#0A0A0A]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-6">
              <nav className="flex items-center gap-5 text-[11px] font-semibold text-stone-600">
                <button
                  type="button"
                  onClick={() => scrollToSection("karya")}
                  className="inline-flex items-center gap-1 font-bold text-[#0A0A0A]"
                >
                  Karya
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C8F31D]" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("tentang")}
                  className="transition hover:text-[#0A0A0A]"
                >
                  Tentang
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("layanan")}
                  className="transition hover:text-[#0A0A0A]"
                >
                  Layanan
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kontak")}
                  className="transition hover:text-[#0A0A0A]"
                >
                  Kontak
                </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("kontak")}
                className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0A] px-4 py-1.5 text-[11px] font-bold text-white transition hover:bg-neutral-800"
              >
                Hire Saya
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C8F31D]" />
              </button>
            </div>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div className="border-t border-stone-200 bg-[#F4F4F2] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => scrollToSection("karya")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Karya Pilihan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Layanan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("tentang")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Tentang Saya
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kontak")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Kontak Kolaborasi
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO EDITORIAL + 3. STATISTIK CONTOH */}
      <section className="bg-gradient-to-b from-[#F4F4F2]/50 to-white px-4 pb-6 pt-5 sm:px-7 sm:pt-8">
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Left Massive Editorial Headline */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#6B6B6B]">
                — UI DESIGNER &amp; PHOTOGRAPHER, JAKARTA
              </span>
              <span className="rounded bg-[#F4F4F2] px-1.5 py-0.5 text-[9px] font-bold text-[#0A0A0A] border border-stone-200">
                Contoh tampilan
              </span>
            </div>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#0A0A0A] ${
                isMobile ? "text-[26px] leading-[1.08]" : "text-[36px] leading-[1.06]"
              }`}
            >
              Saya Merancang Pengalaman Digital yang{" "}
              <span className="relative inline-block">
                Berkesan
                <span className="ml-1.5 inline-block text-[#A3CC00]">✻</span>
              </span>
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-[#6B6B6B] sm:text-[13px]">
              Halo, saya Raka Pradana — desainer UI &amp; fotografer berbasis di
              Jakarta yang membantu brand dan startup menciptakan produk
              digital yang fungsional, estetis, dan berdampak (Profil contoh).
            </p>

            {/* Dual CTA */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("karya")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800"
              >
                Lihat Karya
                <ArrowRight className="h-3.5 w-3.5 text-[#C8F31D]" />
              </button>
              <button
                type="button"
                onClick={() => setCvFeedback((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-[#0A0A0A] transition hover:border-[#0A0A0A]"
              >
                <span>Unduh CV</span>
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {cvFeedback && (
              <p className="mt-2 text-[11px] font-bold text-emerald-700">
                ✓ Simulasi unduh file CV PDF portofolio (Contoh tampilan).
              </p>
            )}

            {/* Social Links Strip */}
            {!isMobile && (
              <div className="mt-5 flex items-center gap-2.5 text-[11px] text-[#6B6B6B]">
                <span className="font-semibold">Ikuti Saya</span>
                {["IG", "Dr", "Be", "in"].map((soc) => (
                  <button
                    key={soc}
                    type="button"
                    onClick={() => scrollToSection("kontak")}
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-stone-200 bg-[#F4F4F2] text-[9.5px] font-bold text-[#0A0A0A] hover:border-[#0A0A0A]"
                  >
                    {soc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Portrait + Lime Organic Backdrop + Badge Open to Work */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative mx-auto max-w-[330px] pt-2">
              {/* Lime dotted accents */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 top-0 grid grid-cols-5 gap-1.5"
              >
                {Array.from({ length: 20 }).map((_, d) => (
                  <span
                    key={d}
                    className="h-1 w-1 rounded-full bg-[#B5DE00]"
                  />
                ))}
              </div>

              <div className="relative overflow-hidden rounded-[28px] border border-stone-200 bg-[#EAEAE6] shadow-sm">
                {/* Bold Organic Lime Shapes behind subject */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-[#C8F31D]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-8 bottom-8 h-32 w-28 rotate-12 rounded-[40%] bg-[#C8F31D]"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat08/raka-portrait.jpg"
                  alt="Contoh potret kreator Raka Pradana"
                  className={`relative z-10 mx-auto w-auto object-cover object-top ${
                    isMobile ? "h-52" : "h-64"
                  }`}
                />

                {/* Badge Open to Work */}
                <div className="absolute right-3 top-3 z-20 flex h-12 w-12 flex-col items-center justify-center rounded-full bg-[#0A0A0A] text-center shadow-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C8F31D]" />
                  <span className="mt-0.5 text-[6px] font-extrabold leading-tight tracking-wider text-white">
                    OPEN TO
                    <br />
                    WORK
                  </span>
                </div>

                {/* Floating Name Chip */}
                <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/95 px-3 py-1.5 shadow-md backdrop-blur">
                  <span className="h-2 w-2 rounded-full bg-[#C8F31D]" />
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#0A0A0A]">
                      Raka Pradana
                    </p>
                    <p className="text-[9px] text-[#6B6B6B]">
                      UI Designer &amp; Photographer · Contoh
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. STATISTIK CONTOH */}
        <div
          className={`mt-6 border-t border-stone-200 pt-5 ${
            isMobile
              ? "grid grid-cols-3 gap-2 text-center"
              : "grid grid-cols-12 items-center gap-4"
          }`}
        >
          {[
            { num: "6+", label: "Tahun Pengalaman" },
            { num: "80+", label: "Proyek Selesai" },
            { num: "40+", label: "Klien Puas" },
          ].map((stat) => (
            <div key={stat.label} className={isMobile ? "" : "col-span-3"}>
              <p
                className={`font-black tracking-tight text-[#0A0A0A] ${
                  isMobile ? "text-xl" : "text-3xl"
                }`}
              >
                {stat.num}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#6B6B6B]">
                {stat.label}
              </p>
            </div>
          ))}

          {!isMobile && (
            <div className="col-span-3 flex items-center justify-between gap-2 border-l border-stone-200 pl-4">
              <p className="text-[10.5px] leading-snug text-[#6B6B6B]">
                Angka statistik contoh tampilan profil sejak 2019.
              </p>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#0A0A0A]" />
            </div>
          )}
        </div>
      </section>

      {/* 4. KARYA PILIHAN (4 Kolom Desktop / Geser Horizontal Mobile) */}
      <section
        id={`${idPrefix}-karya`}
        className="border-t border-stone-200/80 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-extrabold tracking-tight text-[#0A0A0A] sm:text-xl">
              Karya Pilihan
            </h2>
            <span className="text-base text-[#A3CC00]">✻</span>
            <span className="rounded bg-[#F4F4F2] px-2 py-0.5 text-[9.5px] font-bold text-[#6B6B6B]">
              Contoh tampilan
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "Semua",
              "UI/UX Design",
              "Branding",
              "Web Design",
              "Fotografi",
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                  activeFilter === cat
                    ? "bg-[#0A0A0A] text-[#C8F31D]"
                    : "border border-stone-200 bg-[#F4F4F2] text-[#6B6B6B]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Work Quick Case Study Spotlight */}
        {activeWork && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0A0A0A] bg-[#F4F4F2] p-4">
            <div className="max-w-lg">
              <span className="rounded-full bg-[#C8F31D] px-2 py-0.5 text-[9.5px] font-extrabold text-[#0A0A0A]">
                {activeWork.category} • {activeWork.year} · Contoh
              </span>
              <p className="mt-1.5 text-sm font-extrabold text-[#0A0A0A]">
                {activeWork.title}
              </p>
              <p className="mt-0.5 text-xs text-[#6B6B6B]">
                {activeWork.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWorkId(null)}
              className="text-xs font-bold text-[#0A0A0A] underline"
            >
              Tutup detail
            </button>
          </div>
        )}

        <div
          className={`mt-4 ${
            isMobile
              ? "flex gap-3 overflow-x-auto pb-2 snap-x"
              : "grid grid-cols-4 gap-3.5"
          }`}
        >
          {filteredWorks.map((work) => (
            <button
              key={work.id}
              type="button"
              onClick={() => setSelectedWorkId(work.id)}
              className={`group text-left ${
                isMobile ? "w-44 shrink-0 snap-start" : ""
              }`}
            >
              <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-[#F4F4F2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={work.image}
                  alt={work.title}
                  className="h-32 w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-[#0A0A0A] shadow-2xs">
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
              <div className="mt-2.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-[#0A0A0A]">
                    {work.title}
                  </p>
                  <p className="truncate text-[10px] text-[#6B6B6B]">
                    {work.tags}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-stone-200 bg-[#F4F4F2] px-2 py-0.5 text-[9.5px] font-bold text-[#0A0A0A]">
                  {work.year}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. LAYANAN */}
      <section
        id={`${idPrefix}-layanan`}
        className="border-t border-stone-200/80 bg-[#F4F4F2]/60 px-4 py-8 sm:px-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6B6B]">
              Kemampuan &amp; Layanan
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-[#0A0A0A] sm:text-xl">
              Bidang Kerja Utama
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-4"
          }`}
        >
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.num}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#C8F31D]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs font-black text-stone-300">
                    {svc.num}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-[#0A0A0A]">
                  {svc.title}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#6B6B6B]">
                  {svc.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. TENTANG SAYA + TOOLS */}
      <section
        id={`${idPrefix}-tentang`}
        className="border-t border-stone-200/80 bg-white px-4 py-8 sm:px-7"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-7"}>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C8F31D]/45 px-3 py-0.5 text-[10px] font-extrabold text-[#0A0A0A]">
              <Sparkles className="h-3 w-3" />
              Tentang Saya · Contoh Profil
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#0A0A0A] sm:text-xl">
              Pendekatan Desain yang Terukur &amp; Berfokus pada Pengguna
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6B6B6B]">
              Setiap proyek dimulai dari pemahaman masalah pengguna, pembuatan
              struktur alur yang bersih, hingga eksekusi visual yang tajam agar
              produk tampil meyakinkan di mata audiens.
            </p>
          </div>

          <div className={isMobile ? "" : "col-span-5"}>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B6B6B]">
              Tools &amp; Keahlian (Contoh)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                "Figma",
                "Design System",
                "Adobe Lightroom",
                "Photoshop",
                "Prototyping",
                "UX Research",
                "Web Typography",
              ].map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-stone-200 bg-[#F4F4F2] px-3 py-1 text-[11px] font-bold text-[#0A0A0A]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONI KLIEN CONTOH */}
      <section className="border-t border-stone-200/80 bg-[#F4F4F2]/60 px-4 py-7 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0A0A0A] sm:text-lg">
            Kata Klien Kolaborasi (Contoh Tampilan)
          </h2>
          <span className="rounded bg-white px-2 py-0.5 text-[9.5px] font-bold text-[#6B6B6B] border border-stone-200">
            Contoh tampilan
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {CLIENT_TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-stone-200 bg-white p-4"
            >
              <p className="text-xs leading-relaxed text-[#0A0A0A]">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                <div>
                  <p className="text-xs font-extrabold text-[#0A0A0A]">
                    {t.name}
                  </p>
                  <p className="text-[10px] text-[#6B6B6B]">{t.role}</p>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#C8F31D]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. CTA PENUTUP BESAR + FORM KONTAK + FOOTER */}
      <section
        id={`${idPrefix}-kontak`}
        className="bg-[#0A0A0A] px-4 py-8 text-white sm:px-7"
      >
        <div
          className={`grid gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-6"}>
            <span className="inline-block rounded-full bg-[#C8F31D] px-3 py-0.5 text-[10px] font-extrabold text-[#0A0A0A]">
              Terbuka untuk Kolaborasi · Contoh
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Punya proyek?
              <br />
              Mari bekerja sama<span className="text-[#C8F31D]">.</span>
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-400">
              Kirimkan detail kebutuhan desain, website, atau fotografi Anda
              melalui formulir kontak contoh di samping.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#C8F31D]">
              <Mail className="h-4 w-4" />
              halo@rakapradana.id (Email Contoh)
            </p>
          </div>

          <div className={isMobile ? "" : "col-span-6"}>
            {contactSent ? (
              <div className="rounded-2xl border border-[#C8F31D]/40 bg-white/5 p-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C8F31D]">
                  <CheckCircle2 className="h-4 w-4" />
                  Simulasi Pesan Terkirim
                </span>
                <p className="mt-1.5 text-xs text-stone-300">
                  Formulir kolaborasi berfungsi baik (Contoh tampilan).
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="mt-3 text-xs font-bold text-white underline"
                >
                  Kirim ulang simulasi
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="Nama Lengkap / Brand"
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-stone-400 outline-hidden focus:border-[#C8F31D]"
                />
                <input
                  type="email"
                  required
                  placeholder="Alamat Email Anda"
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-stone-400 outline-hidden focus:border-[#C8F31D]"
                />
                <textarea
                  rows={2}
                  placeholder="Ceritakan singkat proyek Anda..."
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-stone-400 outline-hidden focus:border-[#C8F31D]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F31D] px-5 py-2 text-xs font-extrabold text-[#0A0A0A] transition hover:bg-[#d8fa4d]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Kirim Pesan Kolaborasi
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[10px] text-stone-400">
          <div className="flex items-center gap-2">
            <RpMonogramLogo light />
            <span>© Raka Pradana (Contoh Portofolio) — Contoh Tampilan</span>
          </div>
          <span>Kategori Portofolio Pribadi · DigiLearn Web Studio</span>
        </div>
      </section>

      {/* KHUSUS MODE MOBILE: Sticky Bottom CTA "Hire Saya" */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-stone-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(10,10,10,0.08)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("kontak")}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0A0A0A] py-2.5 text-xs font-extrabold text-white shadow-sm"
          >
            <span>Hire Saya</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#C8F31D]" />
          </button>
        </div>
      )}
    </div>
  );
}
