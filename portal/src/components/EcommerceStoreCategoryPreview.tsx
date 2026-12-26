"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Headphones,
  Heart,
  Home,
  LayoutGrid,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  User,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const ECOMMERCE_PRODUCTS = [
  {
    id: "blouse-satin",
    name: "Blouse Satin Premium",
    category: "Wanita",
    subCategory: "Wanita • Atasan",
    discount: "-28%",
    ratingCount: 124,
    priceLabel: "Rp189.000",
    originalLabel: "Rp259.000",
    image: "/images/website-cat06/blouse-satin.jpg",
    isSale: true,
  },
  {
    id: "tas-kulit",
    name: "Tas Kulit Sintetis",
    category: "Aksesoris",
    subCategory: "Aksesoris • Tas",
    discount: "-30%",
    ratingCount: 98,
    priceLabel: "Rp249.000",
    originalLabel: "Rp359.000",
    image: "/images/website-cat06/tas-kulit.jpg",
    isSale: true,
  },
  {
    id: "sneakers-putih",
    name: "Sepatu Sneakers Putih",
    category: "Pria",
    subCategory: "Pria & Wanita • Sepatu",
    discount: "-20%",
    ratingCount: 210,
    priceLabel: "Rp329.000",
    originalLabel: "Rp409.000",
    image: "/images/website-cat06/sneakers-putih.jpg",
    isSale: true,
  },
  {
    id: "dress-floral",
    name: "Dress Floral",
    category: "Wanita",
    subCategory: "Wanita • Dress",
    discount: "-22%",
    ratingCount: 87,
    priceLabel: "Rp219.000",
    originalLabel: "Rp279.000",
    image: "/images/website-cat06/dress-floral.jpg",
    isSale: true,
  },
];

const BUYER_REVIEWS = [
  {
    name: "Nadia Putri",
    item: "Blouse Satin Premium · Contoh Profil",
    quote:
      "Bahannya jatuh lembut dan warnanya sesuai foto katalog. Proses pilih ukuran sampai kirim ke keranjang terasa cepat.",
  },
  {
    name: "Kartika Sari",
    item: "Tas Kulit Sintetis · Contoh Profil",
    quote:
      "Filter kategori di HP sangat membantu saat cari tas kerja. Tampilan harga diskonnya juga rapi dan tidak membingungkan.",
  },
  {
    name: "Tari Lestari",
    item: "Dress Floral · Contoh Profil",
    quote:
      "Suka fitur favoritnya untuk simpan wishlist dulu sebelum checkout bareng produk lain agar dapat gratis ongkir.",
  },
];

function ArunaStyleLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex flex-col leading-none">
      <span
        className={`font-serif text-base font-bold tracking-tight ${
          light ? "text-white" : "text-[#111111]"
        }`}
      >
        Aruna
      </span>
      <span className="mt-0.5 flex items-center gap-1">
        <span className="h-[1px] w-2.5 bg-[#E8A9A6]" />
        <span
          className={`text-[7px] font-extrabold uppercase tracking-[0.26em] ${
            light ? "text-[#F2C6C2]" : "text-slate-600"
          }`}
        >
          STYLE
        </span>
        <span className="h-[1px] w-2.5 bg-[#E8A9A6]" />
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 06 (Toko Online / E-Commerce — Aruna Style).
 */
export function EcommerceStoreCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative bg-white text-[#111111]"
    >
      {/* Top Promo Bar */}
      <div className="bg-[#111111] px-3 py-1 text-center text-[6.5px] font-semibold text-white">
        Gratis Ongkir Pembelian di Atas Rp200.000 · Contoh tampilan
      </div>

      {/* Mini Navbar */}
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5">
        <ArunaStyleLogo />
        <div className="hidden items-center gap-2 text-[7px] font-semibold text-slate-600 sm:flex">
          <span>Wanita</span>
          <span>Pria</span>
          <span className="text-[#C86464]">Sale</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-700">
          <Heart className="h-3 w-3" />
          <span className="relative">
            <ShoppingBag className="h-3 w-3" />
            <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#E8A9A6] text-[5.5px] font-black text-[#111111]">
              2
            </span>
          </span>
        </div>
      </div>

      {/* Hero Fashion Mini */}
      <div className="grid grid-cols-12 items-center gap-2 bg-[#FAF6F4] px-3 py-2">
        <div className="col-span-7">
          <span className="text-[6.5px] font-extrabold uppercase tracking-wider text-[#C86464]">
            • NEW SEASON • 2025
          </span>
          <p className="mt-1 font-serif text-[11px] font-bold leading-[1.12] text-[#111111]">
            Koleksi Terbaru, Tampil Percaya Diri Setiap Hari
          </p>
          <span className="mt-2 inline-block rounded-full bg-[#111111] px-2.5 py-0.5 text-[7px] font-bold text-white">
            Belanja Sekarang →
          </span>
        </div>
        <div className="relative col-span-5 overflow-hidden rounded-xl border border-[#F2C6C2] bg-[#F5EDE8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/website-cat06/hero-model.jpg"
            alt="Contoh tampilan model Aruna Style"
            className="h-24 w-full object-cover object-top"
          />
          <div className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#111111]">
            ★ 4.9/5 · Contoh
          </div>
        </div>
      </div>

      {/* Mini 4 Produk Grid */}
      <div className="grid grid-cols-4 gap-1.5 border-t border-slate-100 bg-white px-2.5 py-2">
        {ECOMMERCE_PRODUCTS.map((p) => (
          <div
            key={p.id}
            className="overflow-hidden rounded-lg border border-slate-100 bg-[#FAF6F4]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image}
              alt={p.name}
              className="h-10 w-full object-cover object-top"
            />
            <div className="p-1">
              <p className="truncate text-[6px] font-bold text-[#111111]">
                {p.name}
              </p>
              <p className="text-[6px] font-black text-[#111111]">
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
 * Desain lengkap 1 halaman utuh (8 section) untuk Kategori 06: Toko Online / E-Commerce (Aruna Style).
 * Responsif sungguhan di Desktop (browser lebar, hero 2 kolom, produk 4 kolom) & Mobile (pencarian, chip kategori, banner, grid produk 2 kolom, bottom nav 5 tab).
 */
export function EcommerceStoreFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [showTopBar, setShowTopBar] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(2);
  const [favorites, setFavorites] = useState<string[]>(["blouse-satin"]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState("beranda");

  const idPrefix = `cat06-${deviceMode}`;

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

  const handleAddToCart = (productName: string) => {
    setCartCount((c) => c + 1);
    setLastAdded(productName);
  };

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    setNewsletterSubscribed(true);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = ECOMMERCE_PRODUCTS.filter((p) => {
    const matchCategory =
      activeCategory === "Semua"
        ? true
        : activeCategory === "Sale"
          ? p.isSale
          : p.category === activeCategory;
    const matchQuery =
      !normalizedQuery ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.subCategory.toLowerCase().includes(normalizedQuery);
    return matchCategory && matchQuery;
  });

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative min-h-full bg-white text-[#111111]"
    >
      {/* 1. BAR GRATIS ONGKIR + NAVBAR */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur">
        {showTopBar && !isMobile && (
          <div className="relative flex items-center justify-center bg-[#111111] px-8 py-1.5 text-[10px] font-semibold text-white">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3 w-3 text-[#F2C6C2]" />
              Gratis Ongkir Pembelian di Atas Rp200.000 ·{" "}
              <span className="text-[#E8A9A6]">Contoh tampilan</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTopBar(false)}
              aria-label="Tutup bar gratis ongkir"
              className="absolute right-3 text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 sm:px-7">
          <ArunaStyleLogo />

          {!isMobile && (
            <nav className="flex items-center gap-5 text-[11px] font-semibold text-slate-700">
              {["Wanita", "Pria", "Aksesoris", "Sale"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    scrollToSection("produk");
                  }}
                  className={`transition ${
                    activeCategory === cat
                      ? "font-extrabold text-[#111111] underline decoration-[#E8A9A6] underline-offset-4"
                      : cat === "Sale"
                        ? "font-bold text-[#C86464]"
                        : "hover:text-[#111111]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {!isMobile && (
              <div className="relative w-48">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk, kategori..."
                  className="w-full rounded-full border border-slate-200 bg-[#F5EDE8]/60 py-1.5 pl-3 pr-7 text-[11px] text-[#111111] outline-hidden focus:border-[#111111] focus:bg-white"
                />
                <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {isMobile ? (
              <button
                type="button"
                onClick={() => scrollToSection("kategori", "kategori")}
                aria-label="Cari di toko"
                className="p-1 text-slate-700"
              >
                <Search className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => scrollToSection("testimoni")}
                  aria-label="Akun"
                  className="p-1 text-slate-700 hover:text-[#111111]"
                >
                  <User className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("produk")}
                  aria-label="Favorit"
                  className="relative p-1 text-slate-700 hover:text-[#111111]"
                >
                  <Heart className="h-4 w-4" />
                  {favorites.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F2C6C2] text-[8px] font-black text-[#111111]">
                      {favorites.length}
                    </span>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => scrollToSection("produk", "keranjang")}
              aria-label="Keranjang Belanja"
              className="relative p-1 text-[#111111]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8A9A6] text-[9px] font-black text-[#111111]">
                {cartCount}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Cart Feedback Toast */}
      {lastAdded && (
        <div className="border-b border-[#F2C6C2] bg-[#FAF3F1] px-4 py-2 text-xs text-[#111111] sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{lastAdded}</strong> ditambahkan ke keranjang simulasi (
              {cartCount} item · Contoh tampilan).
            </span>
            <button
              type="button"
              onClick={() => setLastAdded(null)}
              className="text-[11px] font-bold text-[#B85656] underline"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* 2. HERO FASHION & KATEGORI PILIHAN (Responsive Mobile vs Desktop) */}
      <section
        id={`${idPrefix}-beranda`}
        className="bg-gradient-to-b from-[#FAF5F2] to-white px-4 pb-6 pt-4 sm:px-7 sm:pt-6"
      >
        {isMobile ? (
          /* Mobile Search + Category Chips + Compact Rose Hero Banner matching screenshot */
          <div className="space-y-3" id={`${idPrefix}-kategori`}>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk..."
                className="w-full rounded-full border border-slate-200 bg-white py-2 pl-4 pr-8 text-xs text-[#111111] outline-hidden focus:border-[#111111]"
              />
              <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["Semua", "Wanita", "Pria", "Aksesoris", "Sale"].map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-3 py-1 text-[10.5px] font-bold transition ${
                      active
                        ? "bg-[#111111] text-white"
                        : cat === "Sale"
                          ? "border border-[#F2C6C2] bg-[#FAF3F1] text-[#B85656]"
                          : "border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Compact Rose-Beige Hero Banner */}
            <div className="grid grid-cols-12 items-center overflow-hidden rounded-2xl bg-[#F5EDE8] border border-[#F2C6C2]/60">
              <div className="col-span-7 p-3.5">
                <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#B85656]">
                  New Season · Contoh
                </span>
                <h1 className="mt-1 font-serif text-base font-bold leading-tight text-[#111111]">
                  Koleksi Terbaru, Tampil Percaya Diri Setiap Hari
                </h1>
                <button
                  type="button"
                  onClick={() => scrollToSection("produk", "kategori")}
                  className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#111111] px-3 py-1.5 text-[10px] font-bold text-white"
                >
                  Belanja Sekarang →
                </button>
              </div>
              <div className="col-span-5 h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat06/hero-model.jpg"
                  alt="Contoh koleksi fashion Aruna Style"
                  className="h-36 w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        ) : (
          /* Desktop Editorial Two-Column Hero */
          <div className="grid grid-cols-12 items-center gap-6">
            <div className="col-span-6">
              <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#B85656]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8A9A6]" />
                NEW SEASON • 2025 · Contoh tampilan
              </span>

              <h1 className="mt-3 font-serif text-[34px] font-bold leading-[1.1] tracking-tight text-[#111111]">
                Koleksi Terbaru,
                <br />
                Tampil Percaya Diri
                <br />
                Setiap Hari
              </h1>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                Temukan koleksi modest fashion terbaru dengan bahan premium dan
                desain elegan untuk setiap momen spesialmu.
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => scrollToSection("produk")}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800"
                >
                  Belanja Sekarang
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Strip Kepercayaan Hero */}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-200/80 pt-4 text-[10.5px] font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
                  100% Produk Original
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#111111]" />
                  Pengiriman Cepat
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-[#111111]" />
                  Mudah Retur
                </span>
              </div>
            </div>

            <div className="col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#F2C6C2] bg-[#F5EDE8] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat06/hero-model.jpg"
                  alt="Contoh model koleksi modest fashion Aruna Style"
                  className="h-72 w-full object-cover object-top"
                />

                {/* Floating Rating Card Contoh */}
                <div className="absolute bottom-4 left-4 rounded-2xl border border-slate-100 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur">
                  <div className="flex items-center gap-1">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star
                          key={s}
                          className="h-3 w-3 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-black text-[#111111]">
                      4.9/5.0
                    </span>
                  </div>
                  <p className="mt-0.5 text-[9.5px] text-slate-600">
                    12.400+ ulasan contoh ·{" "}
                    <strong className="text-[#B85656]">Contoh tampilan</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. KATEGORI PILIHAN (Desktop Bar) */}
      {!isMobile && (
        <section
          id={`${idPrefix}-kategori`}
          className="border-t border-slate-100 bg-white px-4 py-4 sm:px-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Filter Kategori Pilihan
            </span>
            <div className="flex flex-wrap gap-2">
              {["Semua", "Wanita", "Pria", "Aksesoris", "Sale"].map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                      active
                        ? "bg-[#111111] text-white"
                        : cat === "Sale"
                          ? "border border-[#F2C6C2] bg-[#FAF3F1] text-[#B85656]"
                          : "border border-slate-200 bg-[#F5EDE8]/40 text-slate-700 hover:border-[#111111]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. PRODUK PILIHAN (Grid 4 Kolom Desktop / 2 Kolom Mobile) */}
      <section
        id={`${idPrefix}-produk`}
        className="border-t border-slate-100 bg-white px-4 py-6 sm:px-7"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#111111] sm:text-lg">
              Produk Pilihan
            </h2>
            <p className="text-[10.5px] text-slate-500">
              Harga, diskon, dan jumlah ulasan adalah contoh tampilan e-commerce
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("Semua");
              setSearchQuery("");
            }}
            className="text-xs font-bold text-[#111111] hover:underline"
          >
            Lihat Semua →
          </button>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-2" : "grid-cols-4"
          }`}
        >
          {filteredProducts.map((prod) => {
            const isFav = favorites.includes(prod.id);
            return (
              <div
                key={prod.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:border-[#E8A9A6]"
              >
                <div>
                  <div className="relative bg-[#F5EDE8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image}
                      alt={`${prod.name} — Contoh tampilan produk Aruna Style`}
                      className={`w-full object-cover object-top ${
                        isMobile ? "h-28" : "h-36"
                      }`}
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-[#C97171] px-2 py-0.5 text-[9.5px] font-extrabold text-white">
                      {prod.discount}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(prod.id)}
                      aria-label={`Simpan ${prod.name} ke favorit`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-2xs transition hover:bg-white"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isFav
                            ? "fill-[#C97171] text-[#C97171]"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3">
                    <p className="truncate text-xs font-extrabold text-[#111111]">
                      {prod.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                      {prod.subCategory}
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
                      <span className="text-[9.5px] text-slate-500">
                        ({prod.ratingCount})
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                      <span className="text-xs font-black text-[#111111] sm:text-sm">
                        {prod.priceLabel}
                      </span>
                      <span className="text-[10px] text-slate-400 line-through">
                        {prod.originalLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-3 pb-3">
                  {isMobile ? (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(prod.name)}
                      className="flex w-full items-center justify-center gap-1 rounded-full bg-[#111111] py-1.5 text-[10px] font-bold text-white"
                    >
                      <Plus className="h-3 w-3" />
                      Keranjang
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(prod.name)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] py-2 text-[10.5px] font-bold text-white transition hover:bg-neutral-800"
                    >
                      <ShoppingBag className="h-3 w-3" />
                      Tambah ke Keranjang
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. BANNER PROMO KOLEKSI + FLASH SALE CONTOH */}
      <section className="px-4 py-6 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F2C6C2] bg-gradient-to-r from-[#F5EDE8] via-[#FAF3F1] to-[#F2C6C2]/60 p-5 sm:p-7">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-0.5 text-[10px] font-extrabold text-[#F2C6C2]">
              <Sparkles className="h-3 w-3" />
              Flash Sale Koleksi Pilihan · Contoh tampilan
            </span>
            <h2 className="mt-2 font-serif text-xl font-bold text-[#111111] sm:text-2xl">
              Hemat Hingga 30% untuk Koleksi Musim Ini
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Slot banner promosi musiman &amp; kode voucher untuk toko online
              brand Anda (ilustrasi desain).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("Sale");
              scrollToSection("produk");
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-neutral-800"
          >
            Lihat Koleksi Sale
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* 6. KEUNGGULAN TOKO */}
      <section className="border-t border-slate-100 bg-[#FAF6F4] px-4 py-7 sm:px-7">
        <div
          className={`grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {[
            {
              icon: CreditCard,
              title: "Pembayaran Aman",
              desc: "Mendukung transfer bank, QRIS, maupun konfirmasi WA admin.",
            },
            {
              icon: RefreshCw,
              title: "Garansi Retur Mudah",
              desc: "Penukaran ukuran jelas dalam 7 hari (Contoh kebijakan toko).",
            },
            {
              icon: Headphones,
              title: "CS Cepat & Ramah",
              desc: "Bantuan panduan ukuran dan cek resi langsung ke admin.",
            },
          ].map((usp) => {
            const Icon = usp.icon;
            return (
              <div
                key={usp.title}
                className="flex items-start gap-3 rounded-2xl border border-[#F2C6C2]/60 bg-white p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE8] text-[#111111]">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#111111]">
                    {usp.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                    {usp.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. TESTIMONI PEMBELI CONTOH */}
      <section
        id={`${idPrefix}-testimoni`}
        className="border-t border-slate-100 bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#FAF3F1] px-3 py-0.5 text-[10px] font-extrabold text-[#B85656]">
              Contoh tampilan · Testimoni Pembeli
            </span>
            <h2 className="mt-1.5 text-base font-extrabold text-[#111111] sm:text-lg">
              Ulasan Pembeli (Contoh Tampilan)
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {BUYER_REVIEWS.map((rev) => (
            <div
              key={rev.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAF6F4]/60 p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        className="h-3 w-3 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200">
                    Contoh tampilan
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
              <div className="mt-3 border-t border-slate-200/60 pt-2.5">
                <p className="text-xs font-extrabold text-[#111111]">
                  {rev.name}
                </p>
                <p className="text-[10px] text-slate-500">{rev.item}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. NEWSLETTER + FOOTER LENGKAP */}
      <section className="border-t border-slate-100 bg-[#F5EDE8]/65 px-4 py-7 sm:px-7">
        <div className="mx-auto max-w-xl text-center">
          <p className="font-serif text-lg font-bold text-[#111111]">
            Dapatkan Info Rilis Koleksi Baru
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Contoh formulir langganan email/newsletter untuk update produk dan
            promo musiman.
          </p>
          {newsletterSubscribed ? (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-4 w-4" />
              Simulasi newsletter aktif (Contoh tampilan)
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-4 flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="emailanda@contoh.com"
                className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-[#111111] outline-hidden focus:border-[#111111]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#111111] px-5 py-2 text-xs font-bold text-white hover:bg-neutral-800"
              >
                Berlangganan
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="bg-[#111111] px-4 py-7 text-xs text-slate-300 sm:px-7">
        <div
          className={`grid gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-4"}>
            <ArunaStyleLogo light />
            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
              Boutique modest fashion &amp; aksesoris (Merek Contoh Tampilan —
              www.arunastyle.id).
            </p>
          </div>
          <div className={isMobile ? "" : "col-span-3"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Bantuan
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
              <li>Panduan Ukuran</li>
              <li>Cara Pemesanan</li>
              <li>Kebijakan Retur (Contoh)</li>
            </ul>
          </div>
          <div className={isMobile ? "" : "col-span-3"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Pembayaran
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
              <li>Transfer Bank Nasional</li>
              <li>QRIS &amp; Virtual Account</li>
              <li>Konfirmasi WhatsApp Admin</li>
            </ul>
          </div>
          <div className={isMobile ? "" : "col-span-2"}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
              Pengiriman
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
              <li>Reguler &amp; Express</li>
              <li>Same-Day Kurir</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[10px] text-slate-500">
          <span>© Aruna Style (Contoh Toko Online) — Contoh Tampilan</span>
          <span>Kategori Toko Online / E-Commerce · DigiLearn Web Studio</span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: Bottom Navigation 5 Tab (Beranda, Kategori, Keranjang Tengah Menonjol, Favorit, Profil) */}
      {isMobile && (
        <nav className="sticky bottom-0 z-20 grid grid-cols-5 items-center border-t border-slate-200 bg-white py-1.5 text-[9.5px] font-bold shadow-[0_-4px_12px_rgba(17,17,17,0.08)]">
          <button
            type="button"
            onClick={() => scrollToSection("beranda", "beranda")}
            className={`flex flex-col items-center gap-0.5 ${
              activeBottomTab === "beranda"
                ? "text-[#111111]"
                : "text-slate-400"
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("kategori", "kategori")}
            className={`flex flex-col items-center gap-0.5 ${
              activeBottomTab === "kategori"
                ? "text-[#111111]"
                : "text-slate-400"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Kategori</span>
          </button>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSection("produk", "keranjang")}
              aria-label="Buka keranjang belanja"
              className="relative -mt-4 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#111111] text-white shadow-md"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8A9A6] text-[8.5px] font-black text-[#111111]">
                {cartCount}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("produk", "favorit")}
            className={`flex flex-col items-center gap-0.5 ${
              activeBottomTab === "favorit"
                ? "text-[#111111]"
                : "text-slate-400"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Favorit</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("testimoni", "profil")}
            className={`flex flex-col items-center gap-0.5 ${
              activeBottomTab === "profil"
                ? "text-[#111111]"
                : "text-slate-400"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Profil</span>
          </button>
        </nav>
      )}
    </div>
  );
}
