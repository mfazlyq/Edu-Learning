"use client";

import { useState } from "react";
import {
  ArrowRight,
  Building,
  Calendar,
  Compass,
  FileText,
  Headphones,
  Heart,
  Home,
  Hotel,
  MapPin,
  Mountain,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Users,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const TRAVEL_PACKAGES = [
  {
    id: "paket-bali",
    name: "Paket Bali",
    destination: "Bali",
    category: "Wisata",
    duration: "3 Hari 2 Malam",
    rating: "4.9",
    priceLabel: "Rp1,85 Jt",
    unit: "/pax",
    promoBadge: "Promo -20% · Contoh",
    image: "/images/website-cat12/pkg-bali.jpg",
  },
  {
    id: "trip-bromo",
    name: "Trip Bromo Sunrise",
    destination: "Bromo",
    category: "Tur",
    duration: "1 Hari • Start Surabaya",
    rating: "4.8",
    priceLabel: "Rp650rb",
    unit: "/pax",
    promoBadge: null,
    image: "/images/website-cat12/pkg-bromo.jpg",
  },
  {
    id: "hotel-lombok",
    name: "Hotel Resort Lombok",
    destination: "Lombok",
    category: "Hotel",
    duration: "5 Bintang • Pantai Senggigi",
    rating: "4.8",
    priceLabel: "Rp980rb",
    unit: "/malam",
    promoBadge: null,
    image: "/images/website-cat12/pkg-lombok.jpg",
  },
  {
    id: "raja-ampat",
    name: "Open Trip Raja Ampat",
    destination: "Raja Ampat",
    category: "Event",
    duration: "4 Hari 3 Malam",
    rating: "5.0",
    priceLabel: "Rp4,2 Jt",
    unit: "/pax",
    promoBadge: null,
    image: "/images/website-cat12/pkg-raja-ampat.jpg",
  },
];

const TRAVEL_REVIEWS = [
  {
    name: "Aditya Nugraha",
    trip: "Paket Bali 3H2M · Contoh Profil",
    quote:
      "Itinerary harian dari penjemputan bandara sampai wisata pura sangat teratur. Cek jadwal keberangkatan juga gampang lewat web.",
  },
  {
    name: "Larasati Putri",
    trip: "Hotel Resort Lombok · Contoh Profil",
    quote:
      "Foto resort dan keterangan sarapan serta fasilitas pantainya jelas. Tidak ada biaya tambahan mendadak saat konfirmasi.",
  },
  {
    name: "Rombongan PT Sejahtera",
    trip: "Gathering Bromo · Contoh Profil",
    quote:
      "Bisa langsung konsultasi kebutuhan acara outing kantor lengkap dengan jadwal jeep sunrise dan makan bersama.",
  },
];

function JelajahNusantaraLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B4F8A] via-[#1A8DD6] to-[#FF7A2F] text-white shadow-xs">
        <Mountain className="h-4 w-4" />
      </span>
      <span className="leading-none">
        <span
          className={`block text-[11px] font-extrabold tracking-tight ${
            light ? "text-white" : "text-[#0A1931]"
          }`}
        >
          Jelajah{" "}
          <span className={light ? "text-[#7DD3FC]" : "text-[#0B4F8A]"}>
            Nusantara
          </span>
        </span>
        <span
          className={`mt-0.5 block text-[6.5px] font-bold uppercase tracking-[0.26em] ${
            light ? "text-[#FFB25E]" : "text-[#FF7A2F]"
          }`}
        >
          TRAVEL
        </span>
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 12 (Travel / Hotel & Event — JelajahNusantara Travel).
 */
export function TravelHotelEventCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#0A1931]"
    >
      {/* Mini Header */}
      <div className="flex items-center justify-between border-b border-sky-100 px-3 py-1.5">
        <JelajahNusantaraLogo />
        <span className="rounded-full bg-[#FF7A2F] px-2.5 py-0.5 text-[7px] font-bold text-white">
          Pesan Sekarang →
        </span>
      </div>

      {/* Hero Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-[#F4F8FB] px-3 py-2">
        <div className="col-span-7">
          <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[6px] font-extrabold text-[#0B4F8A]">
            #1 Travel Lokal · Contoh
          </span>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.12] text-[#0A1931]">
            Jelajahi Keindahan{" "}
            <span className="text-[#1A8DD6]">Indonesia</span> Tanpa Ribet
          </p>
          <div className="mt-1.5 flex items-center justify-between rounded-lg border border-sky-100 bg-white px-2 py-1 text-[6.5px] text-slate-500">
            <span>Destinasi · Tanggal · 2 Orang</span>
            <span className="rounded bg-[#FF7A2F] px-1.5 py-0.5 font-bold text-white">
              Cari
            </span>
          </div>
        </div>
        <div className="relative col-span-5 overflow-hidden rounded-xl border border-sky-200 shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/website-cat12/bali-hero.jpg"
            alt="Contoh tampilan wisata Bali JelajahNusantara Travel"
            className="h-24 w-full object-cover"
          />
          <span className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#0A1931]">
            ★ 4.9/5 · Contoh
          </span>
        </div>
      </div>

      {/* Mini 4 Paket Destinasi */}
      <div className="grid grid-cols-4 gap-1 border-t border-sky-100 bg-white px-2.5 py-2">
        {TRAVEL_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className="overflow-hidden rounded-lg border border-slate-200/80 bg-[#F4F8FB]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pkg.image}
              alt={pkg.name}
              className="h-9 w-full object-cover"
            />
            <div className="p-1">
              <p className="truncate text-[6px] font-bold text-[#0A1931]">
                {pkg.name}
              </p>
              <p className="truncate text-[6px] font-black text-[#0B4F8A]">
                {pkg.priceLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Platform Travel & Hotel Utuh (7 Section) untuk Kategori 12: Travel / Hotel & Event (JelajahNusantara Travel).
 * Responsif sungguhan di Desktop (pencarian lengkap, hero 2 kolom, paket 4 kolom) & Mobile (sapaan Halo Jelajahi, pencarian + chip, kartu besar Paket Bali + grid 2 kolom Bromo/Lombok, bottom navigation 5 tab).
 */
export function TravelHotelEventFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [searchDestination, setSearchDestination] = useState("");
  const [travelDate, setTravelDate] = useState("28 Des 2026");
  const [travelerCount, setTravelerCount] = useState("2 Orang");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [favorites, setFavorites] = useState<string[]>(["paket-bali"]);
  const [selectedPkgName, setSelectedPkgName] = useState<string | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState("beranda");

  const idPrefix = `cat12-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string, tabKey?: string) => {
    if (tabKey) setActiveBottomTab(tabKey);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const normalizedSearch = searchDestination.trim().toLowerCase();
  const filteredPackages = TRAVEL_PACKAGES.filter((pkg) => {
    const matchCategory =
      activeCategory === "Semua" || pkg.category === activeCategory;
    const matchSearch =
      !normalizedSearch ||
      pkg.name.toLowerCase().includes(normalizedSearch) ||
      pkg.destination.toLowerCase().includes(normalizedSearch);
    return matchCategory && matchSearch;
  });

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-[#F4F8FB] text-[#0A1931]"
    >
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-20 border-b border-sky-100 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-7">
          <JelajahNusantaraLogo />

          {!isMobile && (
            <nav className="flex items-center gap-4 text-[11px] font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection("beranda", "beranda")}
                className="border-b-2 border-[#0B4F8A] pb-0.5 font-bold text-[#0A1931]"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("paket", "eksplor")}
                className="transition hover:text-[#0B4F8A]"
              >
                Destinasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("Wisata");
                  scrollToSection("paket", "eksplor");
                }}
                className="transition hover:text-[#0B4F8A]"
              >
                Paket
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("Hotel");
                  scrollToSection("paket", "eksplor");
                }}
                className="transition hover:text-[#0B4F8A]"
              >
                Hotel
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("Tur");
                  scrollToSection("paket", "eksplor");
                }}
                className="transition hover:text-[#0B4F8A]"
              >
                Tur
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("keunggulan")}
                className="transition hover:text-[#0B4F8A]"
              >
                Tentang Kami
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSection("paket", "favorit")}
              aria-label="Destinasi favorit"
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0A1931]"
            >
              <Heart className="h-3.5 w-3.5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF7A2F] text-[8px] font-black text-white">
                {favorites.length}
              </span>
            </button>
            {!isMobile && (
              <button
                type="button"
                onClick={() => scrollToSection("cta-travel")}
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF7A2F] to-[#0B4F8A] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs"
              >
                Pesan Sekarang →
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active Booking Simulation Banner */}
      {selectedPkgName && (
        <div className="border-b border-sky-200 bg-sky-50 px-4 py-2 text-xs text-[#0A1931] sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Simulasi cek ketersediaan: <strong>{selectedPkgName}</strong> (
              {travelDate} · {travelerCount} · Contoh tampilan).
            </span>
            <button
              type="button"
              onClick={() => setSelectedPkgName(null)}
              className="font-bold text-[#0B4F8A] underline"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* 2. HERO CERAH & PENCARIAN */}
      <section
        id={`${idPrefix}-beranda`}
        className="bg-gradient-to-b from-white via-[#F4F8FB] to-[#F4F8FB] px-4 pb-6 pt-5 sm:px-7 sm:pt-7"
      >
        {isMobile ? (
          /* Mobile Header Greeting + Search + Category Chips */
          <div className="space-y-3">
            <div>
              <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[9.5px] font-bold text-[#0B4F8A]">
                Contoh tampilan Travel
              </span>
              <h1 className="mt-1.5 text-xl font-black text-[#0A1931]">
                Halo, Jelajahi!
              </h1>
              <p className="text-xs text-slate-600">
                Mau liburan ke mana hari ini?
              </p>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
                placeholder="Cari destinasi, hotel, tour..."
                className="w-full rounded-xl border border-sky-200 bg-white py-2 pl-8 pr-3 text-xs text-[#0A1931] outline-hidden focus:border-[#0B4F8A]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { key: "Semua", label: "Semua", icon: Sparkles },
                { key: "Wisata", label: "Wisata", icon: Mountain },
                { key: "Hotel", label: "Hotel", icon: Hotel },
                { key: "Tur", label: "Tur", icon: Compass },
                { key: "Event", label: "Event", icon: Building },
              ].map((chip) => {
                const Icon = chip.icon;
                const active = activeCategory === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setActiveCategory(chip.key)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition ${
                      active
                        ? "bg-[#0B4F8A] text-white"
                        : "border border-sky-100 bg-white text-slate-600"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Desktop Hero 2-Col + Booking Search Bar + Popular Chips */
          <div>
            <div className="grid grid-cols-12 items-center gap-6">
              <div className="col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-[10px] font-extrabold text-[#0B4F8A]">
                  <MapPin className="h-3 w-3 text-[#1A8DD6]" />
                  #1 Travel Lokal Terpercaya · Contoh tampilan
                </span>

                <h1 className="mt-3 text-[34px] font-extrabold leading-[1.1] tracking-tight text-[#0A1931]">
                  Jelajahi Keindahan{" "}
                  <span className="text-[#1A8DD6]">Indonesia</span> Tanpa Ribet
                </h1>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  Temukan destinasi terbaik, pesan hotel, paket tour, &amp;
                  acara gathering rombongan dengan mudah dan harga transparan.
                </p>

                {/* Trust Strip */}
                <div className="mt-4 flex flex-wrap items-center gap-3.5 text-[10.5px] font-bold text-[#0A1931]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1A8DD6]" />
                    Pembayaran Aman
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Headphones className="h-3.5 w-3.5 text-[#1A8DD6]" />
                    Customer Support 24/7
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF7A2F]" />
                    Harga Transparan
                  </span>
                </div>
              </div>

              <div className="col-span-6">
                <div className="relative pt-1">
                  <div className="overflow-hidden rounded-[28px] border-4 border-white shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/website-cat12/bali-hero.jpg"
                      alt="Contoh tampilan Pura Lempuyang Luhur Bali JelajahNusantara"
                      className="h-56 w-full object-cover"
                    />
                  </div>

                  {/* Floating Garansi Harga Card */}
                  <div className="absolute -left-3 top-5 z-10 w-44 rounded-2xl border border-sky-100 bg-white/95 p-3 shadow-lg backdrop-blur">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-sky-50 text-[#1A8DD6]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <p className="mt-1.5 text-[11px] font-extrabold text-[#0A1931]">
                      Garansi Harga Terbaik
                    </p>
                    <p className="text-[9px] text-slate-500">
                      Transparan sesuai paket · Contoh tampilan
                    </p>
                  </div>

                  {/* Floating Rating Card */}
                  <div className="absolute -bottom-3 left-4 z-10 rounded-2xl border border-sky-100 bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star
                          key={s}
                          className="h-2.5 w-2.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="mt-0.5 text-xs font-black text-[#0A1931]">
                      4.9/5{" "}
                      <span className="text-[9px] font-bold text-[#1A8DD6]">
                        · Contoh
                      </span>
                    </p>
                    <p className="text-[9px] text-slate-500">
                      dari 12.400+ ulasan contoh
                    </p>
                  </div>

                  {/* Location Pill */}
                  <div className="absolute bottom-3 right-3 z-10 rounded-xl bg-white/95 px-2.5 py-1.5 text-[9.5px] shadow-md backdrop-blur">
                    <p className="font-extrabold text-[#0A1931]">
                      Bali, Indonesia
                    </p>
                    <p className="text-[8.5px] text-slate-500">
                      Pura Lempuyang Luhur
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Wide Booking Bar */}
            <div className="mt-6 grid grid-cols-12 items-center gap-2 rounded-2xl border border-sky-100 bg-white p-2.5 shadow-sm">
              <div className="col-span-4 flex items-center gap-2 border-r border-slate-100 px-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#1A8DD6]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-slate-400">
                    Destinasi
                  </p>
                  <input
                    type="text"
                    value={searchDestination}
                    onChange={(e) => setSearchDestination(e.target.value)}
                    placeholder="Mau ke mana?"
                    className="w-full text-xs font-bold text-[#0A1931] outline-hidden"
                  />
                </div>
              </div>

              <div className="col-span-3 flex items-center gap-2 border-r border-slate-100 px-2">
                <Calendar className="h-4 w-4 shrink-0 text-[#1A8DD6]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-slate-400">
                    Tanggal
                  </p>
                  <input
                    type="text"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full text-xs font-bold text-[#0A1931] outline-hidden"
                  />
                </div>
              </div>

              <div className="col-span-3 flex items-center gap-2 px-2">
                <Users className="h-4 w-4 shrink-0 text-[#1A8DD6]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold text-slate-400">
                    Traveler
                  </p>
                  <select
                    value={travelerCount}
                    onChange={(e) => setTravelerCount(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#0A1931] outline-hidden"
                  >
                    <option>2 Orang</option>
                    <option>4 Orang</option>
                    <option>6+ Rombongan</option>
                  </select>
                </div>
              </div>

              <div className="col-span-2">
                <button
                  type="button"
                  onClick={() => scrollToSection("paket", "eksplor")}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF7A2F] py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#e96a21]"
                >
                  <Search className="h-3.5 w-3.5" />
                  Cari
                </button>
              </div>
            </div>

            {/* Popular Destination Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10.5px]">
              <span className="font-semibold text-slate-500">Populer:</span>
              {["Bali", "Bromo", "Lombok", "Raja Ampat", "Semua"].map((dest) => (
                <button
                  key={dest}
                  type="button"
                  onClick={() => {
                    setSearchDestination(dest === "Semua" ? "" : dest);
                    scrollToSection("paket", "eksplor");
                  }}
                  className="rounded-lg border border-sky-100 bg-white px-2.5 py-0.5 font-bold text-[#0B4F8A] hover:border-[#1A8DD6]"
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. DESTINASI & PAKET POPULER */}
      <section
        id={`${idPrefix}-paket`}
        className="border-t border-sky-100 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#0A1931] sm:text-lg">
              {isMobile ? "Rekomendasi Untukmu" : "Destinasi & Paket Populer"}
            </h2>
            <p className="text-[11px] text-slate-500">
              Pilihan paket wisata, hotel &amp; tur (Contoh harga dan durasi
              tampilan)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchDestination("");
              setActiveCategory("Semua");
            }}
            className="text-xs font-bold text-[#1A8DD6] hover:underline"
          >
            Lihat Semua →
          </button>
        </div>

        {isMobile ? (
          /* Mobile: Featured Large Promo Card + 2-Col Grid matching attached screenshot */
          <div className="mt-4 space-y-3.5">
            {filteredPackages[0] && (
              <div className="overflow-hidden rounded-2xl border border-sky-100 bg-[#F4F8FB] shadow-xs">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={filteredPackages[0].image}
                    alt={filteredPackages[0].name}
                    className="h-32 w-full object-cover"
                  />
                  {filteredPackages[0].promoBadge && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#1A8DD6] px-2.5 py-0.5 text-[9.5px] font-extrabold text-white">
                      {filteredPackages[0].promoBadge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleFavorite(filteredPackages[0].id)}
                    aria-label="Simpan favorit"
                    className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0A1931]"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        favorites.includes(filteredPackages[0].id)
                          ? "fill-rose-500 text-rose-500"
                          : ""
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white p-3.5">
                  <div>
                    <p className="text-sm font-extrabold text-[#0A1931]">
                      {filteredPackages[0].name}
                    </p>
                    <p className="text-[10.5px] text-slate-500">
                      {filteredPackages[0].duration}
                    </p>
                    <p className="mt-1 text-sm font-black text-[#0B4F8A]">
                      {filteredPackages[0].priceLabel}{" "}
                      <span className="text-[10px] font-normal text-slate-400">
                        {filteredPackages[0].unit} · Contoh
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPkgName(filteredPackages[0].name)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF7A2F] text-white"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {filteredPackages.slice(1, 3).map((pkg) => (
                <div
                  key={pkg.id}
                  className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xs"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-24 w-full object-cover"
                  />
                  <div className="p-2.5">
                    <p className="truncate text-xs font-extrabold text-[#0A1931]">
                      {pkg.name}
                    </p>
                    <p className="truncate text-[9.5px] text-slate-500">
                      {pkg.duration}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-black text-[#0B4F8A]">
                        {pkg.priceLabel}
                      </span>
                      <span className="text-[9.5px] font-bold text-amber-500">
                        ★ {pkg.rating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Desktop 4-Column Package Cards */
          <div className="mt-4 grid grid-cols-4 gap-3.5">
            {filteredPackages.map((pkg) => {
              const isFav = favorites.includes(pkg.id);
              return (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xs"
                >
                  <div>
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pkg.image}
                        alt={`${pkg.name} — Contoh paket JelajahNusantara`}
                        className="h-28 w-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 rounded-full bg-[#0A1931]/80 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur">
                        {pkg.destination}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(pkg.id)}
                        aria-label={`Simpan ${pkg.name}`}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0A1931]"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            isFav ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-3.5">
                      <h3 className="truncate text-xs font-extrabold text-[#0A1931] sm:text-sm">
                        {pkg.name}
                      </h3>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {pkg.duration}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[0, 1, 2, 3, 4].map((s) => (
                            <Star
                              key={s}
                              className="h-2.5 w-2.5 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                        <span className="text-[9.5px] font-bold text-slate-500">
                          ({pkg.rating})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 px-3.5 py-2.5">
                    <div>
                      <span className="text-sm font-black text-[#0B4F8A]">
                        {pkg.priceLabel}
                      </span>
                      <span className="ml-0.5 text-[9.5px] text-slate-400">
                        {pkg.unit}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPkgName(pkg.name)}
                      aria-label={`Cek ${pkg.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF7A2F] text-white hover:bg-[#e96a21]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. KATEGORI PERJALANAN (Wisata, Hotel, Tur, Event) */}
      <section className="border-t border-sky-100 bg-[#F4F8FB] px-4 py-7 sm:px-7">
        <h2 className="text-base font-extrabold text-[#0A1931] sm:text-lg">
          Layanan Perjalanan &amp; Acara
        </h2>
        <div
          className={`mt-4 grid gap-3 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {[
            { icon: Mountain, key: "Wisata", desc: "Paket wisata domestik siap jalan" },
            { icon: Hotel, key: "Hotel", desc: "Pilihan resort & kamar strategis" },
            { icon: Compass, key: "Tur", desc: "Private & open trip dengan guide" },
            { icon: Plane, key: "Event", desc: "Gathering kantor & outbound rombongan" },
          ].map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.key);
                  scrollToSection("paket", "eksplor");
                }}
                className="rounded-2xl border border-sky-100 bg-white p-4 text-left transition hover:border-[#1A8DD6]"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0B4F8A]">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-xs font-extrabold text-[#0A1931]">
                  {cat.key}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">{cat.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. KEUNGGULAN + 6. TESTIMONI TRAVELER CONTOH */}
      <section
        id={`${idPrefix}-keunggulan`}
        className="border-t border-sky-100 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0A1931] sm:text-lg">
            Cerita Traveler (Contoh Tampilan)
          </h2>
          <span className="rounded bg-sky-50 px-2 py-0.5 text-[9.5px] font-bold text-[#0B4F8A]">
            Contoh tampilan
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {TRAVEL_REVIEWS.map((rev) => (
            <div
              key={rev.name}
              className="rounded-2xl border border-sky-100 bg-[#F4F8FB] p-4"
            >
              <div className="flex items-center gap-0.5 text-amber-400">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star
                    key={s}
                    className="h-3 w-3 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#0A1931]">
                &ldquo;{rev.quote}&rdquo;
              </p>
              <p className="mt-2.5 text-xs font-extrabold text-[#0B4F8A]">
                {rev.name}
              </p>
              <p className="text-[10px] text-slate-500">{rev.trip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. CTA PESAN + FOOTER */}
      <section id={`${idPrefix}-cta-travel`} className="px-4 py-7 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0A1931] via-[#0B4F8A] to-[#1A8DD6] p-6 text-white shadow-md sm:p-8">
          <div className="max-w-md">
            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold text-[#FFB25E]">
              Cek Kuota &amp; Custom Itinerary · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold sm:text-2xl">
              Rencanakan Liburan atau Gathering Rombongan Anda Sekarang
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setSelectedPkgName("Konsultasi Paket Liburan & Gathering")
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF7A2F] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#e96a21]"
          >
            Pesan &amp; Tanya Jadwal
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      <footer className="bg-[#0A1931] px-4 py-6 text-[11px] text-sky-100/80 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <JelajahNusantaraLogo light />
          <span>
            © JelajahNusantara Travel (Brand Contoh) — Contoh Tampilan ·
            DigiLearn Web Studio
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Bottom Navigation 5 Tab (Beranda, Eksplor, Favorit, Pesanan, Profil) */}
      {isMobile && (
        <nav className="sticky bottom-0 z-20 grid grid-cols-5 border-t border-sky-100 bg-white py-1.5 text-[9.5px] font-bold shadow-[0_-4px_12px_rgba(11,79,138,0.08)]">
          {[
            { key: "beranda", label: "Beranda", icon: Home, target: "beranda" },
            { key: "eksplor", label: "Eksplor", icon: Compass, target: "paket" },
            { key: "favorit", label: "Favorit", icon: Heart, target: "paket" },
            {
              key: "pesanan",
              label: "Pesanan",
              icon: FileText,
              target: "cta-travel",
            },
            {
              key: "profil",
              label: "Profil",
              icon: User,
              target: "keunggulan",
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeBottomTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => scrollToSection(tab.target, tab.key)}
                className={`flex flex-col items-center gap-0.5 ${
                  active ? "text-[#0B4F8A]" : "text-slate-400"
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
