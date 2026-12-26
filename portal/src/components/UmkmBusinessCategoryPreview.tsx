"use client";

import { useState } from "react";
import {
  ArrowRight,
  Clock,
  Coffee,
  Compass,
  Flame,
  Heart,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const FEATURED_PRODUCTS = [
  {
    id: "arabika-gayo",
    tag: "BIJI KOPI",
    name: "Biji Kopi Arabika Gayo",
    note: "Notes: Cokelat, Karamel, Rempah · 250g",
    priceLabel: "Rp85.000",
    priceValue: 85000,
    image: "/images/website-cat05/arabika-gayo.jpg",
  },
  {
    id: "kopi-susu-senja",
    tag: "MINUMAN",
    name: "Kopi Susu Senja",
    note: "Espresso, susu segar, gula aren · Iced 250ml",
    priceLabel: "Rp18.000",
    priceValue: 18000,
    image: "/images/website-cat05/kopi-susu-senja.jpg",
  },
  {
    id: "paket-oleh-oleh",
    tag: "PAKET HADIAH",
    name: "Paket Oleh-Oleh Kopi",
    note: "3 varian 100g + merchandise kemasan kraft",
    priceLabel: "Rp120.000",
    priceValue: 120000,
    image: "/images/website-cat05/paket-oleh-oleh.jpg",
  },
];

const MENU_FAVORITES = [
  {
    name: "Espresso Single Origin",
    spec: "Gayo Washed / Kintamani Honey · Hot/Iced",
    price: "Rp16.000",
  },
  {
    name: "Manual Brew V60 Nusantara",
    spec: "Seduh manual · Pilih biji sangrai mingguan",
    price: "Rp26.000",
  },
  {
    name: "Matcha Aren Latte",
    spec: "Matcha lembut dipadu gula aren organik",
    price: "Rp24.000",
  },
  {
    name: "Kopi Tubruk Senja",
    spec: "Sangrai medium-dark · Aroma rempah hangat",
    price: "Rp14.000",
  },
  {
    name: "Arabika Toraja Sapan 250g",
    spec: "Biji utuh / giling V60 & espresso",
    price: "Rp90.000",
  },
  {
    name: "Cold Brew Botol 250ml",
    spec: "Seduh dingin 16 jam · Siap minum",
    price: "Rp28.000",
  },
];

const TESTIMONIALS = [
  {
    name: "Rudi Hartono",
    badge: "Pelanggan Biji Kopi · Contoh",
    quote:
      "Biji Gayo-nya selalu datang dalam kondisi masih harum baru sangrai. Pesan lewat tombol WhatsApp juga cepat sekali responnya.",
  },
  {
    name: "Mei Ling",
    badge: "Penikmat Kedai · Contoh",
    quote:
      "Kopi Susu Senja rasanya pas antara pahit espresso dan manis gula aren. Menu harganya jelas terlihat di HP sebelum datang.",
  },
  {
    name: "Bagus Santoso",
    badge: "Pembeli Hampers · Contoh",
    quote:
      "Paket oleh-oleh 3 varian sangat cocok untuk kiriman ke kolega kantor, kemasannya rapi dan pengirimannya aman sampai luar kota.",
  },
];

function KopiSenjaLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0" aria-hidden="true">
        <circle
          cx="18"
          cy="18"
          r="17"
          fill={light ? "#563420" : "#FFF6EC"}
          stroke="#C75B2B"
          strokeWidth="2"
        />
        <circle cx="18" cy="14" r="5" fill="#D89A6A" />
        <path d="M5 21Q18 15 31 21L30 24Q18 20 6 24Z" fill="#C75B2B" />
        <path d="M7 25Q18 22 29 25L27 28Q18 26 9 28Z" fill="#3B2314" />
      </svg>
      <span className="leading-none">
        <span
          className={`block text-xs font-extrabold tracking-tight ${
            light ? "text-[#FFF6EC]" : "text-[#3B2314]"
          }`}
        >
          Kopi Senja
        </span>
        <span
          className={`mt-0.5 block text-[7.5px] font-bold uppercase tracking-[0.24em] ${
            light ? "text-[#D89A6A]" : "text-[#C75B2B]"
          }`}
        >
          NUSANTARA
        </span>
      </span>
    </span>
  );
}

/**
 * Foto barista nyata dari aset kedai Kopi Senja Nusantara.
 */
function BaristaHeroPhoto({ compact = false }: { compact?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/website-cat05/barista-hero.jpg"
      alt="Contoh tampilan barista menyeduh latte art di kedai Kopi Senja Nusantara"
      className={`w-full object-cover object-center ${
        compact ? "h-24" : "h-56"
      }`}
    />
  );
}

/**
 * Thumbnail high-craft Kategori 05 (Website UMKM & Bisnis — Kopi Senja Nusantara).
 */
export function UmkmBusinessCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-[#FFF6EC] text-[#3B2314]"
    >
      {/* Mini Navbar */}
      <div className="flex items-center justify-between border-b border-amber-900/10 bg-[#FFFBF7] px-3 py-1.5">
        <KopiSenjaLogo />
        <span className="inline-flex items-center gap-1 rounded-full bg-[#C75B2B] px-2.5 py-0.5 text-[7px] font-bold text-white">
          <MessageCircle className="h-2.5 w-2.5" />
          Pesan WA
        </span>
      </div>

      {/* Hero Mini 2 Kolom */}
      <div className="grid grid-cols-12 items-center gap-2 px-3 pb-2 pt-2.5">
        <div className="col-span-7">
          <span className="inline-block rounded-full bg-[#F5E1CE] px-2 py-0.5 text-[6.5px] font-extrabold text-[#C75B2B]">
            ROASTERY &amp; COFFEE SHOP
          </span>
          <p className="mt-1 text-[10.5px] font-extrabold leading-[1.12] text-[#3B2314]">
            Kopi Lokal Pilihan,{" "}
            <span className="text-[#C75B2B]">Disangrai Segar</span> Setiap Hari
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="rounded-full bg-[#C75B2B] px-2 py-0.5 text-[7px] font-bold text-white">
              Lihat Menu →
            </span>
            <span className="rounded-full border border-amber-900/20 bg-white px-2 py-0.5 text-[7px] font-bold text-[#3B2314]">
              Lokasi Kedai
            </span>
          </div>
        </div>

        <div className="relative col-span-5 overflow-hidden rounded-xl border border-amber-900/15 shadow-xs">
          <BaristaHeroPhoto compact />
          <div className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#3B2314]">
            ★ 4.9/5 · Contoh
          </div>
        </div>
      </div>

      {/* Mini 3 Kartu Produk */}
      <div className="grid grid-cols-3 gap-1.5 border-t border-amber-900/10 bg-white/75 px-2.5 py-2">
        {FEATURED_PRODUCTS.map((p) => (
          <div
            key={p.id}
            className="overflow-hidden rounded-lg border border-amber-900/10 bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image}
              alt={p.name}
              className="h-9 w-full object-cover"
            />
            <div className="p-1.5">
              <p className="truncate text-[6.5px] font-extrabold text-[#3B2314]">
                {p.name}
              </p>
              <p className="mt-0.5 text-[6.5px] font-black text-[#C75B2B]">
                {p.priceLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Desain lengkap 1 halaman utuh (9 section) untuk Kategori 05: Website UMKM & Bisnis (Kopi Senja Nusantara).
 * Responsif sungguhan di Desktop (browser lebar, hero 2 kolom, produk 3 kolom) & Mobile (1 kolom, daftar menu bertumpuk, sticky tombol hijau "Pesan via WhatsApp").
 */
export function UmkmBusinessFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orderItems, setOrderItems] = useState<string[]>([]);

  const idPrefix = `cat05-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addSampleItem = (itemName: string) => {
    setOrderItems((prev) => [...prev, itemName]);
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-[#FFF6EC] text-[#3B2314]"
    >
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-20 border-b border-amber-900/10 bg-[#FFFBF7]/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3 sm:px-7">
          <KopiSenjaLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile Kopi Senja"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-900/15 bg-white text-[#3B2314]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-5">
              <nav className="flex items-center gap-4 text-[11px] font-semibold text-[#6F4E37]">
                <button
                  type="button"
                  onClick={() => scrollToSection("beranda")}
                  className="border-b-2 border-[#C75B2B] pb-0.5 font-bold text-[#3B2314]"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("menu")}
                  className="transition hover:text-[#C75B2B]"
                >
                  Menu
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("biji")}
                  className="transition hover:text-[#C75B2B]"
                >
                  Biji Kopi
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("tentang")}
                  className="transition hover:text-[#C75B2B]"
                >
                  Tentang Kami
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("lokasi")}
                  className="transition hover:text-[#C75B2B]"
                >
                  Lokasi
                </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("wa-cta")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C75B2B] px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-[#B24E23]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Pesan via WhatsApp
              </button>
            </div>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div className="border-t border-amber-900/10 bg-[#FFF6EC] px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => scrollToSection("beranda")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("biji")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Biji Kopi &amp; Produk
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("menu")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Menu Favorit
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("tentang")}
                className="rounded-lg bg-white px-3 py-2 text-left"
              >
                Cerita Kami
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("lokasi")}
                className="col-span-2 rounded-lg bg-white px-3 py-2 text-left"
              >
                Lokasi &amp; Jam Buka Kedai
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Live simulated cart strip if user adds items */}
      {orderItems.length > 0 && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-[#3B2314] sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <ShoppingBag className="h-3.5 w-3.5 text-[#C75B2B]" />
              Keranjang Simulasi ({orderItems.length} item):{" "}
              <span className="font-normal text-[#6F4E37]">
                {orderItems.slice(-2).join(", ")}
                {orderItems.length > 2 ? "..." : ""}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOrderItems([])}
              className="text-[11px] font-bold text-[#C75B2B] underline"
            >
              Reset simulasi
            </button>
          </div>
        </div>
      )}

      {/* 2. HERO HANGAT */}
      <section
        id={`${idPrefix}-beranda`}
        className="px-4 pb-6 pt-5 sm:px-8 sm:pt-8"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Hero Copy */}
          <div className={isMobile ? "" : "col-span-6"}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E1CE] px-3 py-1 text-[10px] font-extrabold tracking-wide text-[#9A421B]">
              <Coffee className="h-3 w-3 text-[#C75B2B]" />
              ROASTERY &amp; COFFEE SHOP · Contoh tampilan
            </span>

            <h1
              className={`mt-3 font-extrabold tracking-tight text-[#3B2314] ${
                isMobile ? "text-2xl leading-[1.15]" : "text-[32px] leading-[1.12]"
              }`}
            >
              Kopi Lokal Pilihan,
              <br />
              <span className="relative inline-block text-[#C75B2B]">
                Disangrai Segar
                <svg
                  viewBox="0 0 180 12"
                  fill="none"
                  className="mt-0.5 block h-2 w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 9C56 3 128 3 176 8"
                    stroke="#D89A6A"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              Setiap Hari
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-[#6F4E37] sm:text-[13px]">
              Nikmati cita rasa kopi terbaik dari petani Nusantara — Gayo,
              Toraja, hingga Kintamani. Dipanggang dalam batch kecil dan diseduh
              penuh hati di kedai kami.
            </p>

            {/* Dual CTA */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("menu")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C75B2B] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#B24E23]"
              >
                Lihat Menu
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("lokasi")}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-900/20 bg-white px-4 py-2 text-xs font-bold text-[#3B2314] transition hover:border-[#C75B2B]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C75B2B]" />
                Kunjungi Kedai
              </button>
            </div>

            {/* Social Proof labeled Contoh tampilan */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-amber-900/10 pt-3.5">
              <div className="flex items-center gap-0.5 text-amber-500">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star
                    key={s}
                    className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                  />
                ))}
              </div>
              <span className="text-[10.5px] font-semibold text-[#6F4E37]">
                Dipercaya 2.300+ pelanggan contoh
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#C75B2B] border border-amber-900/10">
                Contoh tampilan
              </span>
            </div>
          </div>

          {/* Hero Visual: Barista + Floating Rating & Jam Buka */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative pt-1">
              <div className="overflow-hidden rounded-[26px] border-4 border-white shadow-lg">
                <BaristaHeroPhoto />
              </div>

              {/* Floating Card 1: Rating Contoh */}
              <div
                className={`rounded-2xl border border-amber-900/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-5 mx-3 z-10 inline-flex items-center gap-2"
                    : "absolute -bottom-3 -left-3 z-10"
                }`}
              >
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star
                      key={idx}
                      className="h-2.5 w-2.5 fill-amber-500 text-amber-500"
                    />
                  ))}
                </div>
                <p className="mt-0.5 text-xs font-black text-[#3B2314]">
                  4.9/5.0{" "}
                  <span className="text-[9px] font-bold text-[#C75B2B]">
                    · Contoh
                  </span>
                </p>
                <p className="text-[9.5px] text-[#6F4E37]">
                  dari 2.300+ ulasan (Contoh tampilan)
                </p>
              </div>

              {/* Floating Card 2: Jam Buka Contoh */}
              {!isMobile && (
                <div className="absolute -bottom-3 right-3 z-10 flex items-center gap-2.5 rounded-2xl border border-amber-900/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#FFF6EC] text-[#C75B2B]">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#3B2314]">
                      Buka Setiap Hari
                    </p>
                    <p className="text-[9.5px] text-[#6F4E37]">
                      08.00 – 21.00 WIB ·{" "}
                      <span className="font-bold text-emerald-700">
                        Sedang Buka (Contoh)
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUK UNGGULAN */}
      <section id={`${idPrefix}-biji`} className="px-4 py-7 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C75B2B]">
              — Produk Unggulan · Contoh Harga
            </span>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[#3B2314] sm:text-xl">
              Pilihan Biji Sangrai, Minuman &amp; Oleh-Oleh
            </h2>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("menu")}
            className="text-xs font-bold text-[#C75B2B] hover:underline"
          >
            Lihat Semua Menu →
          </button>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {FEATURED_PRODUCTS.map((prod) =>
            isMobile ? (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-amber-900/10 bg-white p-2.5 shadow-2xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prod.image}
                  alt={`${prod.name} — Contoh tampilan produk Kopi Senja Nusantara`}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-[#3B2314]">
                    {prod.name}
                  </p>
                  <p className="truncate text-[10px] text-[#6F4E37]">
                    {prod.note}
                  </p>
                  <p className="mt-0.5 text-[9px] text-slate-400">
                    Contoh harga
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-black text-[#3B2314]">
                    {prod.priceLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => addSampleItem(prod.name)}
                    aria-label={`Tambah ${prod.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C75B2B] text-white shadow-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={prod.id}
                className="overflow-hidden rounded-2xl border border-amber-900/10 bg-white shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prod.image}
                  alt={`${prod.name} — Contoh tampilan produk Kopi Senja Nusantara`}
                  className="h-36 w-full object-cover"
                />
                <div className="p-4">
                  <span className="text-[9.5px] font-extrabold tracking-wider text-[#C75B2B]">
                    {prod.tag}
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-[#3B2314]">
                    {prod.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#6F4E37]">
                    {prod.note}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-amber-900/10 pt-3">
                    <div>
                      <p className="text-sm font-black text-[#3B2314]">
                        {prod.priceLabel}
                      </p>
                      <p className="text-[9px] text-slate-400">Contoh harga</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addSampleItem(prod.name)}
                      aria-label={`Tambah ${prod.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C75B2B] text-white shadow-xs transition hover:bg-[#B24E23]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* 4. MENU FAVORIT */}
      <section
        id={`${idPrefix}-menu`}
        className="border-t border-amber-900/10 bg-white px-4 py-7 sm:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#FFF6EC] px-3 py-0.5 text-[10px] font-extrabold text-[#C75B2B]">
              Menu Favorit · Contoh tampilan
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#3B2314] sm:text-xl">
              Daftar Menu Minuman &amp; Kopi Kedai
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {MENU_FAVORITES.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-2xl border border-amber-900/10 bg-[#FFFBF7] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#3B2314] sm:text-sm">
                  {item.name}
                </p>
                <p className="truncate text-[10.5px] text-[#6F4E37]">
                  {item.spec}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-xs font-black text-[#C75B2B]">
                  {item.price}
                </span>
                <button
                  type="button"
                  onClick={() => addSampleItem(item.name)}
                  aria-label={`Pesan ${item.name}`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-amber-900/15 bg-white text-[#3B2314] hover:border-[#C75B2B] hover:text-[#C75B2B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CERITA KAMI + 6. KEUNGGULAN */}
      <section
        id={`${idPrefix}-tentang`}
        className="border-t border-amber-900/10 bg-[#FFF6EC] px-4 py-8 sm:px-8"
      >
        <div
          className={`grid items-center gap-6 rounded-3xl border border-amber-900/10 bg-white p-5 sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-5"}>
            <div className="overflow-hidden rounded-2xl border border-amber-900/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/website-cat05/arabika-gayo.jpg"
                alt="Biji Kopi Sangrai Segar Kopi Senja Nusantara"
                className="h-36 w-full object-cover"
              />
            </div>
          </div>

          <div className={isMobile ? "" : "col-span-7"}>
            <span className="inline-block rounded-full bg-[#FFF6EC] px-3 py-0.5 text-[10px] font-extrabold text-[#C75B2B]">
              Cerita Kami · Contoh UMKM
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#3B2314] sm:text-xl">
              Bermula dari Kebun Petani Nusantara Menuju Meja Seduh Anda
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6F4E37]">
              Kopi Senja Nusantara (contoh brand UMKM) bermitra dengan kelompok
              tani lokal agar setiap panen diproses bersih, disangrai sesuai
              profil rasa, dan bisa dipesan satuan maupun paket hampers langsung
              lewat WhatsApp.
            </p>
          </div>
        </div>

        {/* 6. KEUNGGULAN (4 Pilar Ikon) */}
        <div
          className={`mt-5 grid gap-3 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {[
            { icon: Leaf, title: "100% Kopi Lokal", color: "text-[#5A6B4F]" },
            { icon: Flame, title: "Fresh Roast", color: "text-[#C75B2B]" },
            {
              icon: Heart,
              title: "Dukung Petani Lokal",
              color: "text-[#D97706]",
            },
            {
              icon: Truck,
              title: "Kirim ke Seluruh Indonesia",
              color: "text-[#3B2314]",
            },
          ].map((usp) => {
            const Icon = usp.icon;
            return (
              <div
                key={usp.title}
                className="flex items-center gap-2.5 rounded-2xl border border-amber-900/10 bg-white p-3.5 shadow-2xs"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF6EC] ${usp.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <p className="text-[11px] font-extrabold leading-snug text-[#3B2314]">
                  {usp.title}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. TESTIMONI PELANGGAN CONTOH */}
      <section className="border-t border-amber-900/10 bg-white px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#FFF6EC] px-3 py-0.5 text-[10px] font-extrabold text-[#C75B2B]">
              Contoh tampilan · Testimoni Pelanggan
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#3B2314] sm:text-xl">
              Kata Pelanggan Kedai (Contoh Tampilan)
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex flex-col justify-between rounded-2xl border border-amber-900/10 bg-[#FFFBF7] p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </div>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#6F4E37] border border-amber-900/10">
                    Contoh tampilan
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#5C4033]">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-3 border-t border-amber-900/10 pt-2.5">
                <p className="text-xs font-extrabold text-[#3B2314]">
                  {t.name}
                </p>
                <p className="text-[10px] text-[#8C6239]">{t.badge}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. LOKASI & JAM BUKA */}
      <section
        id={`${idPrefix}-lokasi`}
        className="border-t border-amber-900/10 bg-[#FFF6EC] px-4 py-8 sm:px-8"
      >
        <div
          className={`grid gap-5 rounded-3xl border border-amber-900/10 bg-white p-5 sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-6"}>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6EC] px-3 py-0.5 text-[10px] font-extrabold text-[#C75B2B]">
              <MapPin className="h-3 w-3" />
              Lokasi &amp; Jam Buka · Contoh tampilan
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#3B2314]">
              Mampir ke Kedai Kopi Senja Nusantara
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6F4E37]">
              Jl. Kemang Raya No. 45, Jakarta Selatan (Alamat Contoh Tampilan).
              Tersedia area duduk nyaman, Wi-Fi, dan bar seduh manual.
            </p>
            <div className="mt-4 space-y-1.5 rounded-2xl bg-[#FFFBF7] p-3.5 text-xs border border-amber-900/10">
              <div className="flex justify-between font-bold">
                <span>Senin – Jumat</span>
                <span className="text-[#C75B2B]">08.00 – 21.00 WIB</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Sabtu – Minggu</span>
                <span className="text-[#C75B2B]">07.30 – 22.00 WIB</span>
              </div>
            </div>
          </div>

          <div className={isMobile ? "" : "col-span-6"}>
            <div className="flex h-full min-h-[160px] flex-col justify-between rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#F5E1CE] to-[#FFF6EC] p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#3B2314]">
                <span className="inline-flex items-center gap-1">
                  <Compass className="h-4 w-4 text-[#C75B2B]" />
                  Peta Kedai Kopi
                </span>
                <span className="rounded bg-white px-2 py-0.5 text-[9.5px] text-[#C75B2B]">
                  Contoh Maps Slot
                </span>
              </div>
              <div className="my-3 flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#C75B2B]/40 bg-white/75 text-xs font-bold text-[#6F4E37]">
                <MapPin className="mr-1.5 h-4 w-4 text-[#C75B2B]" />
                Pin Google Maps UMKM (Contoh Tampilan)
              </div>
              <span className="text-[10px] font-semibold text-[#6F4E37]">
                Cocok dipasangkan di bio Instagram &amp; profil Google Maps
                usaha Anda
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CTA PENUTUP PESAN VIA WHATSAPP + FOOTER */}
      <section id={`${idPrefix}-wa-cta`} className="px-4 pb-8 pt-2 sm:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#3B2314] to-[#5C3620] p-6 text-center text-[#FFF6EC] shadow-md sm:p-8">
          <h2 className="text-lg font-extrabold sm:text-2xl">
            Mau Pesan Minuman, Biji Kopi, atau Hampers Hari Ini?
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-[#E7C6A5]">
            Pelanggan tinggal klik tombol di bawah untuk langsung terhubung ke
            WhatsApp kedai beserta rincian pesanan.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("biji")}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan via WhatsApp
          </button>
        </div>
      </section>

      <footer className="bg-[#3B2314] px-4 py-6 text-[11px] text-[#E7C6A5] sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <KopiSenjaLogo light />
          <span>
            Hangat • Autentik • Lokal · Contoh tampilan UMKM (DigiLearn Web
            Studio)
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Tombol hijau "Pesan via WhatsApp" lengket di bawah */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-amber-900/15 bg-[#FFFBF7]/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(59,35,20,0.08)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("wa-cta")}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#22C55E] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan via WhatsApp
          </button>
        </div>
      )}
    </div>
  );
}
