"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Compass,
  MapPin,
  Menu,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

const BODY_FONT_FAMILY =
  "'Poppins', 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const SIGNATURE_DISHES = [
  {
    id: "rendang",
    name: "Rendang Sapi Premium",
    desc: "Dimasak perlahan 6 jam dengan rempah pilihan",
    price: "Rp65.000",
    image: "/images/website-cat09/rendang-sapi.jpg",
  },
  {
    id: "nasi-campur",
    name: "Nasi Campur Bali",
    desc: "Lauk khas Bali lengkap dengan sambal matah",
    price: "Rp48.000",
    image: "/images/website-cat09/nasi-campur-bali.jpg",
  },
  {
    id: "sate-lilit",
    name: "Sate Lilit Ayam",
    desc: "Sate lilit lembut dengan bumbu kelapa khas Bali",
    price: "Rp42.000",
    image: "/images/website-cat09/sate-lilit.jpg",
  },
  {
    id: "cendol-durian",
    name: "Es Cendol Durian",
    desc: "Segar, creamy dengan durian asli pilihan",
    price: "Rp28.000",
    image: "/images/website-cat09/es-cendol-durian.jpg",
  },
];

const TABBED_MENUS: Record<
  "Pembuka" | "Utama" | "Penutup" | "Minuman",
  { name: string; desc: string; price: string }[]
> = {
  Pembuka: [
    {
      name: "Tahu Telor Petis Surabaya",
      desc: "Tahu goreng renyah disiram saus kacang petis & kerupuk.",
      price: "Rp32.000",
    },
    {
      name: "Bakwan Jagung Manado",
      desc: "Jagung manis renyah disajikan dengan sambal roa.",
      price: "Rp29.000",
    },
    {
      name: "Sate Lilit Ayam",
      desc: "Sate lilit bumbu kelapa khas Bali dengan sambal matah.",
      price: "Rp42.000",
    },
    {
      name: "Lumpia Semarang Klasik",
      desc: "Isian rebung & udang dengan saus bawang putih manis.",
      price: "Rp34.000",
    },
  ],
  Utama: [
    {
      name: "Rendang Sapi Premium",
      desc: "Daging sapi pilihan dimasak perlahan dengan santan & rempah.",
      price: "Rp65.000",
    },
    {
      name: "Nasi Campur Bali",
      desc: "Ayam betutu suwir, sate lilit, telur pindang, & sambal matah.",
      price: "Rp48.000",
    },
    {
      name: "Iga Bakar Madu Rempah",
      desc: "Iga empuk bakar arang disajikan bersama sup kaldu bening.",
      price: "Rp88.000",
    },
    {
      name: "Gurame Goreng Terbang",
      desc: "Gurame renyah dilengkapi sambal mangga muda & lalapan.",
      price: "Rp76.000",
    },
  ],
  Penutup: [
    {
      name: "Es Cendol Durian",
      desc: "Cendol tepung hunkwe, gula aren, santan segar & durian.",
      price: "Rp28.000",
    },
    {
      name: "Pisang Goreng Wijen Gula Merah",
      desc: "Pisang kepok karamel disajikan hangat bersama es krim vanila.",
      price: "Rp26.000",
    },
    {
      name: "Kue Lumpur & Klepon Trio",
      desc: "Sajian jajanan pasar klasik hangat dalam piring saji.",
      price: "Rp24.000",
    },
    {
      name: "Colenak Tape Bakar Bandung",
      desc: "Tape singkong bakar dengan saus kelapa gula jawa.",
      price: "Rp25.000",
    },
  ],
  Minuman: [
    {
      name: "Wedang Jahe Rempah Keraton",
      desc: "Jahe merah bakar, serai, kayu manis, dan gula batu.",
      price: "Rp22.000",
    },
    {
      name: "Es Timun Serut Selasih",
      desc: "Minuman segar perasan jeruk nipis dan biji selasih.",
      price: "Rp20.000",
    },
    {
      name: "Kopi Tubruk Nusantara",
      desc: "Seduhan kopi panggang medium khas dataran tinggi.",
      price: "Rp22.000",
    },
    {
      name: "Teh Melati Teko Keluarga",
      desc: "Teh tubruk wangi melati disajikan hangat dalam teko tanah.",
      price: "Rp35.000",
    },
  ],
};

const GUEST_REVIEWS = [
  {
    name: "Hendra Gunawan",
    tag: "Makan Malam Keluarga · Contoh",
    quote:
      "Rendangnya empuk sekali dan bumbu meresap sempurna. Pemesanan meja rombongan untuk ulang tahun ibu berjalan sangat lancar.",
  },
  {
    name: "Melati Kusuma",
    tag: "Jamuan Tamu Kantor · Contoh",
    quote:
      "Suasananya hangat sekaligus elegan untuk menjamu rekan bisnis dari luar kota. Menu digital di web juga memudahkan memilih hidangan.",
  },
  {
    name: "Dina Kartika",
    tag: "Pengunjung Akhir Pekan · Contoh",
    quote:
      "Sate lilit dan es cendol duriannya jadi favorit anak-anak. Bisa langsung cek jam buka dan reservasi meja dari HP.",
  },
];

function DapurNusantaraLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <svg viewBox="0 0 40 20" className="h-4 w-8" aria-hidden="true">
        <path
          d="M6 16C6 9 12 4 20 4C28 4 34 9 34 16H6Z"
          fill="none"
          stroke="#C9A24B"
          strokeWidth="1.6"
        />
        <circle cx="20" cy="3" r="1.5" fill="#C9A24B" />
        <path d="M3 17.5H37" stroke="#C9A24B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span
        className={`mt-0.5 font-serif text-xs font-extrabold tracking-tight ${
          light ? "text-white" : "text-[#6B1D2A]"
        }`}
      >
        Dapur Nusantara
      </span>
      <span className="text-[7px] font-bold uppercase tracking-[0.3em] text-[#C9A24B]">
        RASA
      </span>
    </span>
  );
}

/**
 * Thumbnail high-craft Kategori 09 (Restoran / Kuliner — Dapur Nusantara Rasa).
 */
export function RestaurantCulinaryCardThumbnail() {
  return (
    <div
      style={{ fontFamily: BODY_FONT_FAMILY }}
      className="relative bg-[#FAF6EE] text-[#2B211E]"
    >
      {/* Mini Header */}
      <div className="flex items-center justify-between border-b border-[#E8DDC8] bg-[#FAF6EE] px-3 py-1.5">
        <DapurNusantaraLogo />
        <span className="rounded-full bg-[#6B1D2A] px-2.5 py-1 text-[7px] font-bold text-white">
          Reservasi Meja →
        </span>
      </div>

      {/* Hero Elegan Mini */}
      <div className="grid grid-cols-12 items-center gap-2 px-3 py-2">
        <div className="col-span-6">
          <p className="text-[6px] font-bold uppercase tracking-wider text-[#9E7822]">
            RESTORAN INDONESIA • SEJAK 2012
          </p>
          <p className="mt-1 font-serif text-[11px] font-bold leading-[1.1] text-[#2B211E]">
            Cita Rasa Nusantara, Disajikan dengan{" "}
            <span className="italic text-[#6B1D2A]">Bangga</span>
          </p>
          <div className="mt-2 flex gap-1">
            <span className="rounded-full bg-[#6B1D2A] px-2 py-0.5 text-[6.5px] font-bold text-white">
              Lihat Menu →
            </span>
          </div>
        </div>
        <div className="relative col-span-6 overflow-hidden rounded-t-full rounded-b-xl border border-[#C9A24B]/40 shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/website-cat09/rendang-hero.jpg"
            alt="Contoh tampilan hidangan rendang Dapur Nusantara Rasa"
            className="h-24 w-full object-cover"
          />
          <span className="absolute bottom-1 left-1 rounded bg-white/95 px-1.5 py-0.5 text-[6px] font-extrabold text-[#2B211E]">
            ★ 4.9 · Contoh
          </span>
        </div>
      </div>

      {/* Mini 4 Signature Cards */}
      <div className="grid grid-cols-4 gap-1.5 border-t border-[#E8DDC8] bg-white px-2.5 py-2">
        {SIGNATURE_DISHES.map((dish) => (
          <div
            key={dish.id}
            className="overflow-hidden rounded-lg border border-[#E8DDC8] bg-[#FAF6EE]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dish.image}
              alt={dish.name}
              className="h-9 w-full object-cover"
            />
            <div className="p-1">
              <p className="truncate text-[6px] font-bold text-[#2B211E]">
                {dish.name}
              </p>
              <p className="text-[6px] font-black text-[#6B1D2A]">
                {dish.price}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Website Restoran Utuh (8 Section) untuk Kategori 09: Restoran / Kuliner (Dapur Nusantara Rasa).
 * Responsif sungguhan di Desktop (hero 2 kolom, menu grid 4 kolom) & Mobile (daftar menu andalan bertumpuk, CTA Reservasi Meja lengket).
 */
export function RestaurantCulinaryFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState<
    "Pembuka" | "Utama" | "Penutup" | "Minuman"
  >("Utama");
  const [orderItems, setOrderItems] = useState<string[]>([]);
  const [reservationSent, setReservationSent] = useState(false);

  const idPrefix = `cat09-${deviceMode}`;

  const scrollToSection = (sectionSuffix: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`${idPrefix}-${sectionSuffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReserveSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReservationSent(true);
  };

  return (
    <div
      style={{ fontFamily: BODY_FONT_FAMILY }}
      className="relative min-h-full bg-[#FAF6EE] text-[#2B211E]"
    >
      {/* 1. NAVBAR ELEGAN */}
      <header className="sticky top-0 z-20 border-b border-[#E8DDC8] bg-[#FAF6EE]/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-7">
          <DapurNusantaraLogo />

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigasi mobile Dapur Nusantara Rasa"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DDC8] bg-white text-[#6B1D2A]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-5">
              <nav className="flex items-center gap-4 text-[11px] font-semibold text-[#5C4942]">
                {[
                  { label: "Beranda", target: "beranda" },
                  { label: "Tentang Kami", target: "tentang" },
                  { label: "Menu", target: "menu" },
                  { label: "Galeri", target: "galeri" },
                  { label: "Lokasi", target: "lokasi" },
                  { label: "Kontak", target: "reservasi" },
                ].map((lnk) => (
                  <button
                    key={lnk.label}
                    type="button"
                    onClick={() => scrollToSection(lnk.target)}
                    className="transition hover:text-[#6B1D2A]"
                  >
                    {lnk.label}
                  </button>
                ))}
              </nav>

              <button
                type="button"
                onClick={() => scrollToSection("reservasi")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6B1D2A] px-4 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#541520]"
              >
                Reservasi Meja →
              </button>
            </div>
          )}
        </div>

        {isMobile && mobileMenuOpen && (
          <div className="border-t border-[#E8DDC8] bg-white px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#2B211E]">
              <button
                type="button"
                onClick={() => scrollToSection("signature")}
                className="rounded-lg bg-[#FAF6EE] px-3 py-2 text-left"
              >
                Menu Andalan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("menu")}
                className="rounded-lg bg-[#FAF6EE] px-3 py-2 text-left"
              >
                Daftar Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("tentang")}
                className="rounded-lg bg-[#FAF6EE] px-3 py-2 text-left"
              >
                Tentang &amp; Chef
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("reservasi")}
                className="rounded-lg bg-[#FAF6EE] px-3 py-2 text-left"
              >
                Reservasi &amp; Lokasi
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Simulasi Pilihan Pesanan */}
      {orderItems.length > 0 && (
        <div className="border-b border-[#C9A24B]/30 bg-white px-4 py-2 text-xs text-[#2B211E] sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <ShoppingBag className="h-3.5 w-3.5 text-[#6B1D2A]" />
              Pesanan Simulasi ({orderItems.length} hidangan):{" "}
              <span className="font-normal text-slate-600">
                {orderItems.slice(-2).join(", ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOrderItems([])}
              className="text-[11px] font-bold text-[#6B1D2A] underline"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      {/* 2. HERO ELEGAN */}
      <section
        id={`${idPrefix}-beranda`}
        className="px-4 pb-6 pt-5 sm:px-7 sm:pt-8"
      >
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          {/* Left Hero Serif Copy */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E7822]">
                RESTORAN INDONESIA • SEJAK 2012
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#6B1D2A] border border-[#E8DDC8]">
                Contoh tampilan
              </span>
            </div>

            <h1
              className={`mt-2.5 font-serif font-bold tracking-tight text-[#2B211E] ${
                isMobile ? "text-2xl leading-[1.15]" : "text-[34px] leading-[1.12]"
              }`}
            >
              Cita Rasa Nusantara, Disajikan dengan{" "}
              <span className="italic text-[#6B1D2A]">Bangga</span>
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-[#5C4942] sm:text-[13px]">
              Menikmati kekayaan rasa dari seluruh penjuru Indonesia, dimasak
              dengan resep turun-temurun dan rempah pilihan terbaik setiap
              hari.
            </p>

            {/* Dual CTA */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("signature")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6B1D2A] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#541520]"
              >
                Lihat Menu
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("reservasi")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24B] bg-white px-4 py-2 text-xs font-bold text-[#2B211E] transition hover:bg-[#FAF6EE]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#6B1D2A]" />
                Pesan Sekarang
              </button>
            </div>

            {/* Social Proof + Cities strip labeled Contoh tampilan */}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E8DDC8] pt-3.5 text-[10.5px] text-[#5C4942]">
              <span className="inline-flex items-center gap-1 font-bold">
                <Star className="h-3.5 w-3.5 fill-[#C9A24B] text-[#C9A24B]" />
                4.9/5.0 · 2.400+ ulasan contoh
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#6B1D2A]" />
                Jakarta • Bali • Yogyakarta (Contoh)
              </span>
            </div>
          </div>

          {/* Right Hero Visual: Foto Rendang + Kartu Rating & Jam Operasional */}
          <div className={isMobile ? "" : "col-span-6"}>
            <div className="relative pt-1">
              <div className="overflow-hidden rounded-t-[140px] rounded-b-3xl border-4 border-white bg-[#2B211E] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/website-cat09/rendang-hero.jpg"
                  alt="Contoh tampilan hidangan rendang daging Dapur Nusantara Rasa"
                  className={`w-full object-cover ${
                    isMobile ? "h-44" : "h-60"
                  }`}
                />
              </div>

              {/* Floating Card 1: Rating */}
              <div
                className={`rounded-2xl border border-[#E8DDC8] bg-white/95 px-3 py-2 shadow-lg backdrop-blur ${
                  isMobile
                    ? "relative -mt-5 mx-3 z-10 inline-flex items-center gap-2"
                    : "absolute -bottom-3 -left-3 z-10"
                }`}
              >
                <div className="flex items-center gap-0.5 text-[#C9A24B]">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star
                      key={idx}
                      className="h-2.5 w-2.5 fill-[#C9A24B] text-[#C9A24B]"
                    />
                  ))}
                </div>
                <p className="mt-0.5 font-serif text-base font-black leading-none text-[#2B211E]">
                  4.9{" "}
                  <span className="font-sans text-[9px] font-bold text-[#6B1D2A]">
                    · Contoh
                  </span>
                </p>
                <p className="text-[9.5px] text-[#5C4942]">
                  1.200+ Ulasan Positif (Contoh)
                </p>
              </div>

              {/* Floating Card 2: Jam Operasional */}
              {!isMobile && (
                <div className="absolute -bottom-3 right-3 z-10 flex items-center gap-2.5 rounded-2xl border border-[#E8DDC8] bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6B1D2A] text-white">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[10px] text-[#5C4942]">
                      Jam Operasional · Contoh
                    </p>
                    <p className="text-[11px] font-extrabold text-[#2B211E]">
                      10.00 – 22.00 WIB
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. HIDANGAN SIGNATURE (Grid 4 Kolom Desktop / Bertumpuk Mobile) */}
      <section
        id={`${idPrefix}-signature`}
        className="border-t border-[#E8DDC8] bg-white px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#9E7822]">
              Menu Andalan · Contoh Harga
            </span>
            <h2 className="mt-1 font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
              Hidangan <span className="italic text-[#6B1D2A]">Signature</span>{" "}
              Kami
            </h2>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("menu")}
            className="text-xs font-bold text-[#6B1D2A] hover:underline"
          >
            Lihat Semua Menu →
          </button>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-4"
          }`}
        >
          {SIGNATURE_DISHES.map((dish) =>
            isMobile ? (
              <div
                key={dish.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8DDC8] bg-[#FAF6EE]/70 p-2.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-[#2B211E]">
                    {dish.name}
                  </p>
                  <p className="text-[11px] font-black text-[#6B1D2A]">
                    {dish.price}{" "}
                    <span className="font-normal text-[9px] text-slate-400">
                      (Contoh)
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOrderItems((prev) => [...prev, dish.name])
                  }
                  aria-label={`Tambah ${dish.name}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8DDC8] bg-white text-[#6B1D2A]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div
                key={dish.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DDC8] bg-[#FAF6EE]/60 shadow-2xs"
              >
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.image}
                    alt={`${dish.name} — Contoh hidangan Dapur Nusantara Rasa`}
                    className="h-28 w-full object-cover"
                  />
                  <div className="p-3.5">
                    <h3 className="text-xs font-extrabold text-[#2B211E] sm:text-sm">
                      {dish.name}
                    </h3>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#5C4942]">
                      {dish.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#E8DDC8]/70 px-3.5 py-2.5">
                  <div>
                    <span className="text-xs font-black text-[#2B211E]">
                      {dish.price}
                    </span>
                    <span className="ml-1 text-[9px] text-slate-400">
                      Contoh
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOrderItems((prev) => [...prev, dish.name])
                    }
                    aria-label={`Tambah ${dish.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6B1D2A] text-white transition hover:bg-[#541520]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* 4. MENU LENGKAP BERKATEGORI TAB */}
      <section
        id={`${idPrefix}-menu`}
        className="border-t border-[#E8DDC8] bg-[#FAF6EE] px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9E7822]">
              Daftar Sajian · Contoh tampilan
            </span>
            <h2 className="mt-1 font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
              Menu Lengkap Pilihan Dapur
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["Pembuka", "Utama", "Penutup", "Minuman"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveMenuTab(tab)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    activeMenuTab === tab
                      ? "bg-[#6B1D2A] text-white"
                      : "border border-[#E8DDC8] bg-white text-[#5C4942]"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3 ${
            isMobile ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {TABBED_MENUS[activeMenuTab].map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8DDC8] bg-white px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#2B211E] sm:text-sm">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#5C4942]">
                  {item.desc}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs font-black text-[#6B1D2A]">
                {item.price}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. TENTANG KAMI + CHEF CONTOH */}
      <section
        id={`${idPrefix}-tentang`}
        className="border-t border-[#E8DDC8] bg-white px-4 py-8 sm:px-7"
      >
        <div
          className={`grid items-center gap-6 rounded-3xl border border-[#E8DDC8] bg-[#FAF6EE] p-5 sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-7"}>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 text-[10px] font-extrabold text-[#6B1D2A] border border-[#E8DDC8]">
              <UtensilsCrossed className="h-3 w-3 text-[#C9A24B]" />
              Tentang Restoran · Contoh tampilan
            </span>
            <h2 className="mt-2 font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
              Menjaga Keaslian Rempah Nusantara Sejak Tahun Pertama
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5C4942]">
              Setiap hidangan Dapur Nusantara Rasa diracik segar menggunakan
              bumbu giling tradisional dan disajikan hangat untuk makan bersama
              keluarga maupun jamuan mitra bisnis.
            </p>
          </div>

          <div className={isMobile ? "" : "col-span-5"}>
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#E8DDC8] bg-white p-4 shadow-2xs">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#6B1D2A] text-[#C9A24B]">
                <ChefHat className="h-6 w-6" />
              </span>
              <div>
                <span className="rounded bg-[#FAF6EE] px-1.5 py-0.5 text-[8.5px] font-bold text-[#9E7822]">
                  Contoh Profil Chef
                </span>
                <p className="mt-1 text-xs font-extrabold text-[#2B211E]">
                  Chef Hadi Wijaya
                </p>
                <p className="text-[10.5px] text-[#5C4942]">
                  Executive Indonesian Culinary Chef · Pengolahan Rempah
                  Tradisional
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GALERI SUASANA RESTORAN */}
      <section
        id={`${idPrefix}-galeri`}
        className="border-t border-[#E8DDC8] bg-[#FAF6EE] px-4 py-7 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#9E7822]">
              <Sparkles className="h-3 w-3" />
              Galeri Suasana · Contoh tampilan
            </span>
            <h2 className="mt-1 font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
              Pilihan Area Bersantap
            </h2>
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {[
            {
              title: "Ruang Utama Pendopo",
              desc: "Meja kayu hangat berkapasitas keluarga & pasangan.",
              img: "/images/website-cat09/rendang-hero.jpg",
            },
            {
              title: "Ruang Privat & Jamuan VIP",
              desc: "Ruang berpendingin tertutup untuk rapat makan siang.",
              img: "/images/website-cat09/nasi-campur-bali.jpg",
            },
            {
              title: "Bar Minuman & Hidangan Pembuka",
              desc: "Penyajian minuman tradisional & kue hangat.",
              img: "/images/website-cat09/es-cendol-durian.jpg",
            },
          ].map((gal) => (
            <div
              key={gal.title}
              className="overflow-hidden rounded-2xl border border-[#E8DDC8] bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gal.img}
                alt={gal.title}
                className="h-28 w-full object-cover"
              />
              <div className="p-3.5">
                <p className="text-xs font-extrabold text-[#2B211E]">
                  {gal.title}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#5C4942]">
                  {gal.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. TESTIMONI TAMU CONTOH */}
      <section className="border-t border-[#E8DDC8] bg-white px-4 py-7 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
            Kesan Tamu Restoran (Contoh Tampilan)
          </h2>
          <span className="rounded bg-[#FAF6EE] px-2 py-0.5 text-[9.5px] font-bold text-[#6B1D2A] border border-[#E8DDC8]">
            Contoh tampilan
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3.5 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {GUEST_REVIEWS.map((rev) => (
            <div
              key={rev.name}
              className="rounded-2xl border border-[#E8DDC8] bg-[#FAF6EE]/60 p-4"
            >
              <div className="flex items-center gap-0.5 text-[#C9A24B]">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star
                    key={s}
                    className="h-3 w-3 fill-[#C9A24B] text-[#C9A24B]"
                  />
                ))}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#2B211E]">
                &ldquo;{rev.quote}&rdquo;
              </p>
              <div className="mt-3 border-t border-[#E8DDC8] pt-2.5">
                <p className="text-xs font-extrabold text-[#2B211E]">
                  {rev.name}
                </p>
                <p className="text-[10px] text-[#9E7822]">{rev.tag}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. RESERVASI MEJA + LOKASI & JAM OPERASIONAL + FOOTER */}
      <section
        id={`${idPrefix}-reservasi`}
        className="border-t border-[#E8DDC8] bg-[#FAF6EE] px-4 py-8 sm:px-7"
      >
        <div
          id={`${idPrefix}-lokasi`}
          className={`grid gap-6 rounded-3xl border border-[#E8DDC8] bg-white p-5 shadow-sm sm:p-7 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-7"}>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EE] px-3 py-0.5 text-[10px] font-extrabold text-[#6B1D2A] border border-[#E8DDC8]">
              <Calendar className="h-3 w-3 text-[#C9A24B]" />
              Formulir Reservasi Meja · Contoh tampilan
            </span>
            <h2 className="mt-2 font-serif text-lg font-bold text-[#2B211E] sm:text-xl">
              Pesan Meja untuk Keluarga atau Acara Spesial
            </h2>

            {reservationSent ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <p className="inline-flex items-center gap-1.5 font-extrabold">
                  <CheckCircle2 className="h-4 w-4" />
                  Simulasi Reservasi Tercatat (Contoh tampilan)
                </p>
                <p className="mt-1">
                  Di website restoran Anda, rincian tanggal &amp; jumlah tamu
                  langsung terkirim ke WhatsApp penerima tamu.
                </p>
                <button
                  type="button"
                  onClick={() => setReservationSent(false)}
                  className="mt-2 font-bold text-[#6B1D2A] underline"
                >
                  Buat simulasi baru
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserveSubmit} className="mt-4 space-y-3">
                <div
                  className={`grid gap-2.5 ${
                    isMobile ? "grid-cols-1" : "grid-cols-3"
                  }`}
                >
                  <input
                    type="date"
                    defaultValue="2026-12-28"
                    className="rounded-xl border border-[#E8DDC8] bg-[#FAF6EE]/60 px-3 py-2 text-xs text-[#2B211E] outline-hidden focus:border-[#6B1D2A]"
                  />
                  <select
                    defaultValue="19:00 WIB"
                    className="rounded-xl border border-[#E8DDC8] bg-[#FAF6EE]/60 px-3 py-2 text-xs font-semibold text-[#2B211E] outline-hidden focus:border-[#6B1D2A]"
                  >
                    <option>12:00 WIB (Siang)</option>
                    <option>19:00 WIB (Malam)</option>
                    <option>20:30 WIB</option>
                  </select>
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#E8DDC8] bg-[#FAF6EE]/60 px-3 py-2 text-xs font-semibold">
                    <Users className="h-3.5 w-3.5 text-[#6B1D2A]" />
                    <select
                      defaultValue="4 Orang"
                      className="w-full bg-transparent outline-hidden"
                    >
                      <option>2 Orang</option>
                      <option>4 Orang</option>
                      <option>6 Orang</option>
                      <option>8+ Orang (VIP)</option>
                    </select>
                  </div>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nama Pemesan & Catatan (misal: meja area tenang)"
                  className="w-full rounded-xl border border-[#E8DDC8] bg-[#FAF6EE]/60 px-3 py-2 text-xs text-[#2B211E] outline-hidden focus:border-[#6B1D2A]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#6B1D2A] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#541520]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#C9A24B]" />
                  Konfirmasi Reservasi Meja
                </button>
              </form>
            )}
          </div>

          <div className={isMobile ? "" : "col-span-5"}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E8DDC8] bg-[#FAF6EE] p-4">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-extrabold text-[#6B1D2A]">
                  <Compass className="h-3.5 w-3.5 text-[#C9A24B]" />
                  Lokasi &amp; Jam Buka · Contoh
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-[#5C4942]">
                  Jl. Gunawarman No. 28, Kebayoran Baru, Jakarta Selatan (Alamat
                  Contoh Tampilan).
                </p>
                <p className="mt-2 text-xs font-bold text-[#2B211E]">
                  Setiap Hari · 10.00 – 22.00 WIB
                </p>
              </div>
              <div className="mt-3 flex h-20 items-center justify-center rounded-xl border border-dashed border-[#C9A24B]/60 bg-white text-[10.5px] font-bold text-[#5C4942]">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-[#6B1D2A]" />
                Pin Lokasi Restoran (Contoh Tampilan)
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#2B211E] px-4 py-6 text-[11px] text-[#E8DDC8] sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DapurNusantaraLogo light />
          <span>
            © Dapur Nusantara Rasa (Restoran Contoh) — Contoh Tampilan ·
            DigiLearn Web Studio
          </span>
        </div>
      </footer>

      {/* KHUSUS MODE MOBILE: CTA "Reservasi Meja" lengket di bawah */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 border-t border-[#E8DDC8] bg-white/95 px-4 py-2.5 shadow-[0_-4px_12px_rgba(43,33,30,0.08)] backdrop-blur">
          <button
            type="button"
            onClick={() => scrollToSection("reservasi")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6B1D2A] py-2.5 text-xs font-extrabold text-white shadow-sm"
          >
            <Calendar className="h-3.5 w-3.5 text-[#C9A24B]" />
            Reservasi Meja
          </button>
        </div>
      )}
    </div>
  );
}
