"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  FileText,
  Headphones,
  Heart,
  Home,
  KeyRound,
  MapPin,
  Maximize2,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const PROPERTY_LISTINGS = [
  {
    id: "asri-tangerang",
    title: "Cluster Asri Residence",
    city: "Tangerang",
    location: "Tangerang, Banten",
    type: "Rumah",
    priceLabel: "Rp850 Jt",
    badge: "Dijual",
    beds: 3,
    baths: 2,
    area: "90 m²",
    image: "/images/website-cat10/cluster-tangerang.jpg",
  },
  {
    id: "skyline-jakarta",
    title: "Apartemen Skyline Jakarta",
    city: "Jakarta",
    location: "Jakarta Selatan",
    type: "Apartemen",
    priceLabel: "Rp620 Jt",
    badge: "Dijual",
    beds: 2,
    baths: 1,
    area: "45 m²",
    image: "/images/website-cat10/apartemen-jakarta.jpg",
  },
  {
    id: "villa-bogor",
    title: "Villa Sejuk Bogor",
    city: "Bogor",
    location: "Bogor, Jawa Barat",
    type: "Villa",
    priceLabel: "Rp1,4 M",
    badge: "Premium",
    beds: 4,
    baths: 3,
    area: "180 m²",
    image: "/images/website-cat10/villa-bogor.jpg",
  },
];

const CITIES = [
  { name: "Tangerang", count: "Contoh Area A" },
  { name: "Jakarta", count: "Contoh Area B" },
  { name: "Bogor", count: "Contoh Area C" },
  { name: "Surabaya", count: "Contoh Area D" },
];

const PROPERTY_GUIDES = [
  {
    tag: "Panduan KPR · Contoh",
    title: "Checklist Dokumen Sebelum Pengajuan KPR Rumah Pertama",
    desc: "Panduan menyiapkan slip gaji, NPWP, dan DP sesuai plafon bank.",
  },
  {
    tag: "Legalitas · Contoh",
    title: "Memahami Perbedaan SHM, HGB, IMB/PBG Saat Membeli Hunian",
    desc: "Hal wajib yang diperiksa pembeli bersama notaris PPAT sebelum akad.",
  },
  {
    tag: "Survei Lokasi · Contoh",
    title: "5 Aspek Lingkungan Kawasan Sebelum Memutuskan Booking Unit",
    desc: "Cek akses transportasi, drainase, air bersih, dan fasilitas umum.",
  },
];

function HunianPropertiLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
          light
            ? "border-[#C9A36A]/50 bg-white/10 text-[#C9A36A]"
            : "border-[#0F3D2E]/20 bg-[#F7F3ED] text-[#0F3D2E]"
        }`}
      >
        <Home className="h-4 w-4" />
      </span>
      <span className="leading-none">
        <span
          className={`block text-xs font-extrabold tracking-tight ${
            light ? "text-white" : "text-[#0F3D2E]"
          }`}
        >
          Hunian<span className="text-[#B68D4C]">Properti</span>
        </span>
        <span
          className={`mt-0.5 block text-[7px] font-bold uppercase tracking-[0.22em] ${
            light ? "text-[#C9A36A]" : "text-[#5A6B64]"
          }`}
        >
          PROPERTI INDONESIA
        </span>
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 10 (Properti / Real Estate — HunianProperti).
 */
export function PropertyRealEstateCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#0F3D2E]"
    >
      {/* Mini Header */}
      <div className="flex items-center justify-between border-b border-[#E8E2D7] px-3 py-1.5">
        <HunianPropertiLogo />
        <span className="rounded-full bg-[#0F3D2E] px-2.5 py-0.5 text-[7px] font-bold text-white">
          Jual Properti +
        </span>
      </div>

      {/* Hero Pencarian Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-[#F7F3ED]/70 px-3 py-2">
        <div className="col-span-7">
          <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[6px] font-bold text-[#0F3D2E] border border-[#E8E2D7]">
            Platform Properti · Contoh
          </span>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.12] text-[#0F3D2E]">
            Temukan Rumah Impian untuk Keluarga Anda
          </p>
          <div className="mt-1.5 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2 py-1 text-[6.5px] text-slate-500">
            <span>Lokasi · Tipe · Harga</span>
            <span className="rounded bg-[#0F3D2E] px-1.5 py-0.5 font-bold text-white">
              Cari
            </span>
          </div>
        </div>
        <div className="relative col-span-5 overflow-hidden rounded-xl border border-[#C9A36A]/40 shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/website-cat10/hero-villa.jpg"
            alt="Contoh tampilan hunian modern HunianProperti"
            className="h-24 w-full object-cover"
          />
          <span className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#0F3D2E]">
            KPR Rp4,2Jt/bln
          </span>
        </div>
      </div>

      {/* 3 Listing Cards Mini */}
      <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 bg-white px-2.5 py-2">
        {PROPERTY_LISTINGS.map((p) => (
          <div
            key={p.id}
            className="overflow-hidden rounded-lg border border-slate-200/80 bg-[#FAF9F6]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image}
              alt={p.title}
              className="h-9 w-full object-cover"
            />
            <div className="p-1">
              <p className="truncate text-[6.5px] font-black text-[#0F3D2E]">
                {p.priceLabel}
              </p>
              <p className="truncate text-[6px] text-slate-500">{p.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Platform Properti Utuh (8 Section) untuk Kategori 10: Properti / Real Estate (HunianProperti).
 * Responsif sungguhan di Desktop (browser lebar, pencarian + hero 2 kolom, listing 3 kolom) & Mobile (pencarian, chip kategori, listing bertumpuk, bottom nav 4 tab).
 */
export function PropertyRealEstateFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchCity, setSearchCity] = useState("");
  const [propertyType, setPropertyType] = useState("Semua Tipe");
  const [priceRange, setPriceRange] = useState("Rp 500 Jt – 2 M");
  const [favorites, setFavorites] = useState<string[]>(["asri-tangerang"]);
  const [showKprCalc, setShowKprCalc] = useState(false);
  const [kprTenor, setKprTenor] = useState(15);
  const [activeBottomTab, setActiveBottomTab] = useState("beranda");
  const [sellNotice, setSellNotice] = useState(false);

  const idPrefix = `cat10-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string, tabKey?: string) => {
    setMobileMenuOpen(false);
    if (tabKey) setActiveBottomTab(tabKey);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const normalizedSearch = searchCity.trim().toLowerCase();
  const filteredListings = PROPERTY_LISTINGS.filter((item) => {
    const matchType =
      propertyType === "Semua Tipe" || item.type === propertyType;
    const matchSearch =
      !normalizedSearch ||
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.location.toLowerCase().includes(normalizedSearch);
    return matchType && matchSearch;
  });

  const kprEstimate =
    kprTenor === 10 ? "Rp6,1 Jt" : kprTenor === 20 ? "Rp3,6 Jt" : "Rp4,2 Jt";

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#0F3D2E]"
    >
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-20 border-b border-[#E8E2D7] bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-7">
          <HunianPropertiLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile HunianProperti"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F3D2E]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-5">
              <nav className="flex items-center gap-4 text-[11px] font-semibold text-[#5A6B64]">
                <button
                  type="button"
                  onClick={() => scrollToSection("beranda", "beranda")}
                  className="border-b-2 border-[#C9A36A] pb-0.5 font-bold text-[#0F3D2E]"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("properti", "properti")}
                  className="transition hover:text-[#0F3D2E]"
                >
                  Properti
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("layanan")}
                  className="transition hover:text-[#0F3D2E]"
                >
                  Layanan
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("panduan")}
                  className="transition hover:text-[#0F3D2E]"
                >
                  Panduan
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("agen")}
                  className="transition hover:text-[#0F3D2E]"
                >
                  Tentang Kami
                </button>
              </nav>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection("properti", "favorit")}
                  aria-label="Properti favorit"
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F3D2E]"
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C9A36A] text-[8px] font-black text-white">
                    {favorites.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("jual")}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#16533F]"
                >
                  Jual Properti +
                </button>
              </div>
            </div>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div className="border-t border-[#E8E2D7] bg-[#F7F3ED] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => scrollToSection("properti", "properti")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Properti Unggulan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kota")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Jelajahi per Kota
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("layanan")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Simulasi KPR &amp; Layanan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("jual")}
                className="rounded-lg bg-[#0F3D2E] px-3 py-2 text-left text-white"
              >
                Jual Properti Anda
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO PENCARIAN PROPERTI */}
      <section
        id={`${idPrefix}-beranda`}
        className="bg-gradient-to-b from-[#F7F3ED] via-[#FAF8F4] to-white px-4 pb-6 pt-5 sm:px-7 sm:pt-7"
      >
        {isMobile ? (
          /* Mobile Hero + Search Bar + Chips matching attached screenshot */
          <div className="space-y-3">
            <span className="inline-block rounded-full border border-[#C9A36A]/40 bg-white px-2.5 py-0.5 text-[9.5px] font-bold text-[#0F3D2E]">
              Platform Properti Terpercaya · Contoh tampilan
            </span>
            <h1 className="text-2xl font-extrabold leading-[1.12] tracking-tight text-[#0F3D2E]">
              Temukan Rumah Impian untuk Keluarga Anda
            </h1>
            <p className="text-xs text-[#5A6B64]">
              Cari hunian terbaik sesuai kebutuhan dan anggaran Anda.
            </p>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Cari lokasi, nama properti..."
                className="w-full rounded-xl border border-[#E8E2D7] bg-white py-2 pl-8 pr-3 text-xs text-[#0F3D2E] outline-hidden focus:border-[#0F3D2E]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["Semua Tipe", "Rumah", "Apartemen", "Tanah", "Villa"].map(
                (t) => {
                  const active = propertyType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPropertyType(t)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                        active
                          ? "bg-[#0F3D2E] text-white"
                          : "border border-[#E8E2D7] bg-white text-[#5A6B64]"
                      }`}
                    >
                      {t === "Semua Tipe" ? "Semua" : t}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        ) : (
          /* Desktop Hero 2-Col + Filter Bar + KPR Floating Simulation */
          <div>
            <div className="grid grid-cols-12 items-center gap-6">
              <div className="col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A36A]/45 bg-[#F7F3ED] px-3 py-1 text-[10px] font-extrabold text-[#0F3D2E]">
                  <Home className="h-3 w-3 text-[#C9A36A]" />
                  Platform Properti Terpercaya · Contoh tampilan
                </span>

                <h1 className="mt-3 text-[34px] font-extrabold leading-[1.1] tracking-tight text-[#0F3D2E]">
                  Temukan Rumah Impian untuk Keluarga Anda
                </h1>

                <p className="mt-3 text-xs leading-relaxed text-[#5A6B64] sm:text-[13px]">
                  Jelajahi pilihan rumah, apartemen, dan villa contoh di
                  kawasan strategis dengan rincian spesifikasi jelas dan
                  simulasi KPR transparan.
                </p>

                {/* City Populer Chips */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <span className="font-semibold text-[#5A6B64]">Populer:</span>
                  {["Tangerang", "Jakarta", "Bogor", "Surabaya"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSearchCity(c);
                        scrollToSection("properti", "properti");
                      }}
                      className="rounded-lg border border-[#E8E2D7] bg-white px-2.5 py-0.5 font-bold text-[#0F3D2E] hover:border-[#0F3D2E]"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-6">
                <div className="relative pt-1">
                  <div className="overflow-hidden rounded-[26px] border-4 border-white shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/website-cat10/hero-villa.jpg"
                      alt="Contoh tampilan villa modern golden hour HunianProperti"
                      className="h-56 w-full object-cover"
                    />
                  </div>

                  {/* Floating Card Simulasi KPR Contoh */}
                  <div className="absolute -bottom-4 -left-4 z-10 w-64 rounded-2xl border border-[#E8E2D7] bg-white/95 p-3 shadow-lg backdrop-blur">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#C9A36A]">
                          <Calculator className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="text-[10px] font-extrabold text-[#0F3D2E]">
                            Simulasi KPR · Contoh tampilan
                          </p>
                          <p className="text-[9px] text-[#5A6B64]">
                            Cicilan mulai (Tenor {kprTenor} thn)
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-1.5 text-lg font-black text-[#0F3D2E]">
                      {kprEstimate}{" "}
                      <span className="text-[10px] font-semibold text-[#5A6B64]">
                        /bulan
                      </span>
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowKprCalc((v) => !v)}
                        className="rounded-full bg-[#C9A36A] px-3 py-1 text-[10px] font-extrabold text-white transition hover:bg-[#B28D54]"
                      >
                        {showKprCalc ? "Tutup Simulasi" : "Hitung KPR →"}
                      </button>
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#0F3D2E]">
                        <ShieldCheck className="h-3 w-3 text-[#C9A36A]" />
                        Proses Aman
                      </span>
                    </div>

                    {showKprCalc && (
                      <div className="mt-2 flex gap-1 border-t border-slate-100 pt-2">
                        {[10, 15, 20].map((yr) => (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setKprTenor(yr)}
                            className={`flex-1 rounded py-0.5 text-[9.5px] font-bold ${
                              kprTenor === yr
                                ? "bg-[#0F3D2E] text-white"
                                : "bg-[#F7F3ED] text-[#0F3D2E]"
                            }`}
                          >
                            {yr} Thn
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Wide Search & Filter Bar */}
            <div className="mt-7 grid grid-cols-12 items-center gap-2 rounded-2xl border border-[#E8E2D7] bg-white p-2.5 shadow-sm">
              <div className="col-span-4 flex items-center gap-2 border-r border-slate-100 px-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#C9A36A]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-[#5A6B64]">Lokasi</p>
                  <input
                    type="text"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    placeholder="Cari kota, area..."
                    className="w-full text-xs font-bold text-[#0F3D2E] outline-hidden"
                  />
                </div>
              </div>

              <div className="col-span-3 flex items-center gap-2 border-r border-slate-100 px-2">
                <Home className="h-4 w-4 shrink-0 text-[#C9A36A]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-[#5A6B64]">
                    Tipe Properti
                  </p>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#0F3D2E] outline-hidden"
                  >
                    <option value="Semua Tipe">Semua Tipe</option>
                    <option value="Rumah">Rumah</option>
                    <option value="Apartemen">Apartemen</option>
                    <option value="Villa">Villa</option>
                  </select>
                </div>
              </div>

              <div className="col-span-3 flex items-center gap-2 px-2">
                <Calculator className="h-4 w-4 shrink-0 text-[#C9A36A]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-[#5A6B64]">
                    Kisaran Harga
                  </p>
                  <select
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#0F3D2E] outline-hidden"
                  >
                    <option>Rp 500 Jt – 2 M</option>
                    <option>Di bawah Rp 800 Jt</option>
                    <option>Di atas Rp 1 M</option>
                  </select>
                </div>
              </div>

              <div className="col-span-2">
                <button
                  type="button"
                  onClick={() => scrollToSection("properti", "properti")}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F3D2E] py-2.5 text-xs font-extrabold text-white transition hover:bg-[#16533F]"
                >
                  <Search className="h-3.5 w-3.5" />
                  Cari
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. PROPERTI UNGGULAN */}
      <section
        id={`${idPrefix}-properti`}
        className="border-t border-[#E8E2D7] bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#0F3D2E] sm:text-lg">
              {isMobile ? "Rekomendasi Untukmu" : "Properti Unggulan"}
            </h2>
            <p className="text-[11px] text-[#5A6B64]">
              Listing dan harga adalah contoh tampilan platform properti
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchCity("");
              setPropertyType("Semua Tipe");
            }}
            className="text-xs font-bold text-[#0F3D2E] hover:underline"
          >
            Lihat Semua →
          </button>
        </div>

        <div
          className={`mt-4 grid gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {filteredListings.map((prop) => {
            const isFav = favorites.includes(prop.id);
            return (
              <div
                key={prop.id}
                className="overflow-hidden rounded-2xl border border-[#E8E2D7] bg-white shadow-2xs"
              >
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prop.image}
                    alt={`${prop.title} — Contoh listing properti`}
                    className={`w-full object-cover ${
                      isMobile ? "h-36" : "h-32"
                    }`}
                  />
                  <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                    <span className="rounded-md bg-[#0F3D2E] px-2 py-0.5 text-[9.5px] font-bold text-white">
                      Dijual
                    </span>
                    {prop.badge === "Premium" && (
                      <span className="rounded-md bg-[#C9A36A] px-2 py-0.5 text-[9.5px] font-bold text-white">
                        Premium
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(prop.id)}
                    aria-label={`Simpan ${prop.title}`}
                    className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0F3D2E] shadow-2xs"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isFav ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-base font-black text-[#0F3D2E]">
                      {prop.priceLabel}
                    </p>
                    <span className="text-[9px] font-bold text-[#B68D4C]">
                      Contoh harga
                    </span>
                  </div>
                  <h3 className="mt-0.5 text-xs font-extrabold text-[#0F3D2E] sm:text-sm">
                    {prop.title}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] text-[#5A6B64]">
                    <MapPin className="h-3 w-3 text-[#C9A36A]" />
                    {prop.location}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[10px] font-semibold text-[#5A6B64]">
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5 text-[#0F3D2E]" />
                      {prop.beds} Kamar Tidur
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="h-3.5 w-3.5 text-[#0F3D2E]" />
                      {prop.baths} Mandi
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="h-3 w-3 text-[#0F3D2E]" />
                      {prop.area}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Trust Icons Strip */}
        <div
          className={`mt-5 grid gap-2 border-t border-[#E8E2D7] pt-4 text-[11px] font-bold text-[#0F3D2E] ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C9A36A]" />
            Terverifikasi &amp; Aman
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-[#C9A36A]" />
            Agen Profesional
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#C9A36A]" />
            Proses Transparan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Headphones className="h-3.5 w-3.5 text-[#C9A36A]" />
            Konsultasi Gratis
          </span>
        </div>
      </section>

      {/* 4. JELAJAHI PER KOTA */}
      <section
        id={`${idPrefix}-kota`}
        className="border-t border-[#E8E2D7] bg-[#F7F3ED]/70 px-4 py-7 sm:px-7"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0F3D2E] sm:text-lg">
            Jelajahi Properti per Kota (Contoh Tampilan)
          </h2>
        </div>

        <div
          className={`mt-4 grid gap-3 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {CITIES.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => {
                setSearchCity(city.name);
                scrollToSection("properti", "properti");
              }}
              className="rounded-2xl border border-[#E8E2D7] bg-white p-4 text-left transition hover:border-[#0F3D2E]"
            >
              <MapPin className="h-4 w-4 text-[#C9A36A]" />
              <p className="mt-2 text-sm font-extrabold text-[#0F3D2E]">
                {city.name}
              </p>
              <p className="text-[10.5px] text-[#5A6B64]">{city.count}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 5. LAYANAN + 6. AGEN PILIHAN & TESTIMONI CONTOH */}
      <section
        id={`${idPrefix}-layanan`}
        className="border-t border-[#E8E2D7] bg-white px-4 py-7 sm:px-7"
      >
        <h2 className="text-base font-extrabold text-[#0F3D2E] sm:text-lg">
          Layanan Lengkap Properti
        </h2>
        <div
          className={`mt-4 grid gap-3 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {[
            { icon: Home, title: "Jual-Beli Unit" },
            { icon: KeyRound, title: "Sewa Properti" },
            { icon: Calculator, title: "Simulasi KPR" },
            { icon: Headphones, title: "Konsultasi Agen" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="rounded-2xl border border-[#E8E2D7] bg-[#F7F3ED]/60 p-3.5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#C9A36A]">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-xs font-extrabold text-[#0F3D2E]">
                  {s.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* Agen Pilihan & Testimoni Pembeli */}
        <div
          id={`${idPrefix}-agen`}
          className={`mt-6 grid gap-4 border-t border-slate-100 pt-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          <div className="rounded-2xl border border-[#E8E2D7] bg-[#F7F3ED]/50 p-4">
            <span className="rounded bg-white px-2 py-0.5 text-[9.5px] font-bold text-[#0F3D2E] border border-[#E8E2D7]">
              Contoh Agen Pilihan
            </span>
            <div className="mt-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/website-cat01/mentor-dimas.jpg"
                alt="Rizal Mahendra"
                className="h-12 w-12 rounded-full object-cover object-top"
              />
              <div>
                <p className="text-xs font-extrabold text-[#0F3D2E]">
                  Rizal Mahendra
                </p>
                <p className="text-[10.5px] text-[#5A6B64]">
                  Konsultan Residensial Area Tangerang &amp; Jakarta (Contoh)
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8E2D7] bg-[#F7F3ED]/50 p-4">
            <span className="rounded bg-white px-2 py-0.5 text-[9.5px] font-bold text-[#B68D4C] border border-[#E8E2D7]">
              Contoh tampilan · Testimoni Pembeli
            </span>
            <p className="mt-2.5 text-xs italic text-[#0F3D2E]">
              &ldquo;Membantu sekali dari mulai filter harga, survei lokasi
              akhir pekan, hingga simulasi KPR sebelum akad rumah pertama.&rdquo;
            </p>
            <p className="mt-2 text-[10.5px] font-bold text-[#5A6B64]">
              — Keluarga Pratama (Pembeli Contoh)
            </p>
          </div>
        </div>
      </section>

      {/* 7. PANDUAN & ARTIKEL PROPERTI CONTOH */}
      <section
        id={`${idPrefix}-panduan`}
        className="border-t border-[#E8E2D7] bg-[#F7F3ED]/60 px-4 py-7 sm:px-7"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#0F3D2E]" />
          <h2 className="text-base font-extrabold text-[#0F3D2E] sm:text-lg">
            Panduan &amp; Artikel Properti (Contoh Tampilan)
          </h2>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {PROPERTY_GUIDES.map((g) => (
            <div
              key={g.title}
              className="rounded-2xl border border-[#E8E2D7] bg-white p-4"
            >
              <span className="text-[9.5px] font-extrabold text-[#B68D4C]">
                {g.tag}
              </span>
              <h3 className="mt-1 text-xs font-extrabold leading-snug text-[#0F3D2E]">
                {g.title}
              </h3>
              <p className="mt-1 text-[10.5px] text-[#5A6B64]">{g.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. CTA JUAL PROPERTI + FOOTER */}
      <section id={`${idPrefix}-jual`} className="px-4 py-7 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#0F3D2E] p-6 text-white shadow-md sm:p-8">
          <div className="max-w-lg">
            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold text-[#C9A36A]">
              Titip Jual &amp; Pemasaran · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold sm:text-2xl">
              Ingin Menjual atau Menyewakan Properti Anda Lebih Cepat?
            </h2>
            <p className="mt-1 text-xs text-emerald-100/80">
              Daftarkan listing rumah, ruko, atau tanah agar tampil rapi dengan
              foto berkualitas dan verifikasi agen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSellNotice((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A36A] px-5 py-2.5 text-xs font-extrabold text-[#0F3D2E] hover:bg-[#d8b47b]"
          >
            Jual Properti Anda
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {sellNotice && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Simulasi formulir titip jual properti aktif (Contoh tampilan).
          </p>
        )}
      </section>

      <footer className="bg-[#0B2C21] px-4 py-6 text-[11px] text-emerald-100/75 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <HunianPropertiLogo light />
          <span>
            © HunianProperti (Platform Contoh) — Contoh Tampilan · DigiLearn
            Web Studio
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Bottom Navigation 4 Tab */}
      {isMobile && (
        <nav className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-[#E8E2D7] bg-white py-1.5 text-[9.5px] font-bold shadow-[0_-4px_12px_rgba(15,61,46,0.08)]">
          {[
            { key: "beranda", label: "Beranda", icon: Home, target: "beranda" },
            {
              key: "properti",
              label: "Properti",
              icon: Building2,
              target: "properti",
            },
            {
              key: "favorit",
              label: "Favorit",
              icon: Heart,
              target: "properti",
            },
            { key: "profil", label: "Profil", icon: User, target: "agen" },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeBottomTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => scrollToSection(tab.target, tab.key)}
                className={`flex flex-col items-center gap-0.5 ${
                  active ? "text-[#0F3D2E]" : "text-[#5A6B64]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
