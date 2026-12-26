"use client";

import type {
  WebsiteCategoryItem,
  WebsiteCategoryMockupVariant,
} from "@/lib/website-templates";
import {
  LandingPromoCardThumbnail,
  LandingPromoFullPage,
} from "@/components/LandingPromoCategoryPreview";
import {
  CompanyProfileCardThumbnail,
  CompanyProfileFullPage,
} from "@/components/CompanyProfileCategoryPreview";
import {
  SchoolPortalCardThumbnail,
  SchoolPortalFullPage,
} from "@/components/SchoolPortalCategoryPreview";
import {
  LmsElearningCardThumbnail,
  LmsElearningFullPage,
} from "@/components/LmsElearningCategoryPreview";
import {
  UmkmBusinessCardThumbnail,
  UmkmBusinessFullPage,
} from "@/components/UmkmBusinessCategoryPreview";
import {
  EcommerceStoreCardThumbnail,
  EcommerceStoreFullPage,
} from "@/components/EcommerceStoreCategoryPreview";
import {
  SimpleSisfoCardThumbnail,
  SimpleSisfoFullPage,
} from "@/components/SimpleSisfoCategoryPreview";
import {
  PersonalPortfolioCardThumbnail,
  PersonalPortfolioFullPage,
} from "@/components/PersonalPortfolioCategoryPreview";
import {
  RestaurantCulinaryCardThumbnail,
  RestaurantCulinaryFullPage,
} from "@/components/RestaurantCulinaryCategoryPreview";
import {
  PropertyRealEstateCardThumbnail,
  PropertyRealEstateFullPage,
} from "@/components/PropertyRealEstateCategoryPreview";
import {
  ClinicHealthCardThumbnail,
  ClinicHealthFullPage,
} from "@/components/ClinicHealthCategoryPreview";
import {
  TravelHotelEventCardThumbnail,
  TravelHotelEventFullPage,
} from "@/components/TravelHotelEventCategoryPreview";
import {
  Award,
  Compass,
  FileSpreadsheet,
  KeyRound,
  Menu,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

/**
 * Mockup browser digilearn.id sebagai bukti karya nyata PT. Digilearn Technology Indonesia.
 * Seluruh teks mencerminkan fitur yang benar-benar berjalan di platform.
 */
export function DigilearnHeroProofMockup() {
  const realModules = [
    {
      title: "TOEFL ITP® Prediction Test",
      meta: "3 Seksi · 140 Soal · E-Book 5 Bab",
      icon: Award,
      iconCls: "bg-amber-400/20 text-amber-300",
    },
    {
      title: "Kursus Excel untuk Tes Kerja",
      meta: "5 Modul · Pemeriksa File .xlsx Otomatis",
      icon: FileSpreadsheet,
      iconCls: "bg-emerald-400/20 text-emerald-300",
    },
    {
      title: "Pendaftaran & Token Akses",
      meta: "Kode Unik · Verifikasi Pembayaran Admin",
      icon: KeyRound,
      iconCls: "bg-sky-400/20 text-sky-300",
    },
    {
      title: "Verifikasi Sertifikat Digital",
      meta: "Cek Keaslian Online Cukup 1 Kode",
      icon: ShieldCheck,
      iconCls: "bg-white/15 text-white",
    },
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)]">
      {/* Browser Chrome */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] font-medium text-slate-600">
          https://digilearn.id
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
          Live
        </span>
      </div>

      {/* Site Mini Navbar */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/digilearn-logo.jpg"
            alt="PT. Digilearn Technology Indonesia"
            className="h-6 w-auto object-contain"
          />
          <span className="hidden border-l border-slate-200 pl-2.5 text-[11px] font-bold text-slate-800 sm:inline">
            PT. Digilearn Technology Indonesia
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
          <span className="hidden sm:inline">Kategori</span>
          <span>Cek Sertifikat</span>
          <span className="rounded-full bg-[#0F172A] px-2.5 py-1 font-bold text-amber-300">
            Cek Status
          </span>
        </div>
      </div>

      {/* DigiLearn Navy Platform Showcase Body */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#132247] to-[#0F172A] p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Studi Kasus Produksi Nyata
          </span>
          <span className="font-mono text-[10px] text-slate-300">
            Next.js · TypeScript · PostgreSQL
          </span>
        </div>

        <p className="mt-3 text-base font-extrabold leading-snug sm:text-lg">
          Portal Pembelajaran, Pendaftaran, &amp; Sertifikasi Digital dalam Satu
          Sistem Terpadu
        </p>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {realModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${mod.iconCls}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {mod.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-slate-300">
                    {mod.meta}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3.5 py-2 text-[10px] text-slate-300">
          <span>Dibangun &amp; dikelola penuh oleh tim PT. Digilearn</span>
          <span className="font-bold text-amber-300">Mobile-Friendly</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Thumbnail berkarakter unik untuk masing-masing dari 12 kategori di carousel.
 */
export function CategoryConceptMockup({
  variant,
  title,
}: {
  variant: WebsiteCategoryMockupVariant;
  title: string;
}) {
  const frameContent = (() => {
    switch (variant) {
      case "landing-promo":
        return <LandingPromoCardThumbnail />;

      case "company-profile":
        return <CompanyProfileCardThumbnail />;

      case "school-portal":
        return <SchoolPortalCardThumbnail />;

      case "lms-elearning":
        return <LmsElearningCardThumbnail />;

      case "umkm-business":
        return <UmkmBusinessCardThumbnail />;

      case "ecommerce-store":
        return <EcommerceStoreCardThumbnail />;

      case "simple-sisfo":
        return <SimpleSisfoCardThumbnail />;

      case "personal-portfolio":
        return <PersonalPortfolioCardThumbnail />;

      case "restaurant-culinary":
        return <RestaurantCulinaryCardThumbnail />;

      case "property-realestate":
        return <PropertyRealEstateCardThumbnail />;

      case "clinic-health":
        return <ClinicHealthCardThumbnail />;

      case "travel-hotel-event":
        return <TravelHotelEventCardThumbnail />;
    }
  })();

  return (
    <div
      aria-label={`Contoh antarmuka kategori ${title}`}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-2xs"
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
        </div>
        <span className="font-mono text-[8px] font-semibold text-slate-400">
          Klik untuk Preview Besar
        </span>
      </div>
      {frameContent}
    </div>
  );
}

/**
 * Styling visual tema per kategori saat dibuka di modal Preview penuh (Hero -> Body -> Footer).
 */
function getFullPageThemeTokens(variant: WebsiteCategoryMockupVariant) {
  switch (variant) {
    case "landing-promo":
      return {
        heroBg: "bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F172A] text-white",
        badgeCls: "bg-amber-400 text-slate-950",
        primaryCtaCls: "bg-amber-400 text-slate-950",
        secondaryCtaCls: "border-white/30 bg-white/10 text-white",
        accentCardCls: "border-blue-100 bg-blue-50/40",
        sectionBadgeCls: "bg-blue-100 text-blue-900",
        footerBg: "bg-[#0F172A] text-slate-300",
        visualAccentBg: "from-amber-400/20 to-blue-400/10 border-white/15",
      };
    case "company-profile":
      return {
        heroBg: "bg-slate-900 text-white",
        badgeCls: "bg-white/15 text-amber-300 border border-amber-300/30",
        primaryCtaCls: "bg-amber-400 text-slate-950",
        secondaryCtaCls: "border-white/25 bg-white/5 text-white",
        accentCardCls: "border-slate-200 bg-slate-50/70",
        sectionBadgeCls: "bg-slate-200 text-slate-800",
        footerBg: "bg-slate-950 text-slate-300",
        visualAccentBg: "from-slate-800 to-slate-700 border-white/10",
      };
    case "school-portal":
      return {
        heroBg: "bg-gradient-to-b from-sky-50 via-white to-white text-slate-950 border-b border-sky-100",
        badgeCls: "bg-[#1E3A8A] text-amber-300",
        primaryCtaCls: "bg-[#1E3A8A] text-white",
        secondaryCtaCls: "border-slate-300 bg-white text-slate-800",
        accentCardCls: "border-sky-200 bg-sky-50/40",
        sectionBadgeCls: "bg-sky-100 text-sky-900",
        footerBg: "bg-[#1E3A8A] text-sky-100",
        visualAccentBg: "from-sky-100 to-amber-50 border-sky-200",
      };
    case "lms-elearning":
      return {
        heroBg: "bg-gradient-to-br from-slate-950 via-[#0F172A] to-emerald-950 text-white",
        badgeCls: "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30",
        primaryCtaCls: "bg-emerald-400 text-slate-950",
        secondaryCtaCls: "border-white/25 bg-white/10 text-white",
        accentCardCls: "border-emerald-200 bg-emerald-50/35",
        sectionBadgeCls: "bg-emerald-100 text-emerald-900",
        footerBg: "bg-slate-950 text-slate-300",
        visualAccentBg: "from-emerald-500/20 to-slate-800 border-emerald-400/25",
      };
    case "umkm-business":
      return {
        heroBg: "bg-gradient-to-b from-amber-50 via-orange-50/40 to-white text-slate-950 border-b border-amber-100",
        badgeCls: "bg-amber-900 text-amber-100",
        primaryCtaCls: "bg-emerald-600 text-white",
        secondaryCtaCls: "border-amber-300 bg-white text-amber-950",
        accentCardCls: "border-amber-200 bg-amber-50/35",
        sectionBadgeCls: "bg-amber-100 text-amber-900",
        footerBg: "bg-stone-900 text-stone-200",
        visualAccentBg: "from-amber-100 to-orange-50 border-amber-200",
      };
    case "ecommerce-store":
      return {
        heroBg: "bg-zinc-950 text-white",
        badgeCls: "bg-white text-zinc-950",
        primaryCtaCls: "bg-white text-zinc-950",
        secondaryCtaCls: "border-zinc-700 bg-zinc-900 text-zinc-100",
        accentCardCls: "border-zinc-200 bg-zinc-50",
        sectionBadgeCls: "bg-zinc-200 text-zinc-900",
        footerBg: "bg-zinc-950 text-zinc-300",
        visualAccentBg: "from-zinc-900 to-zinc-800 border-zinc-700",
      };
    case "simple-sisfo":
      return {
        heroBg: "bg-gradient-to-br from-slate-900 via-sky-950 to-slate-950 text-white",
        badgeCls: "bg-sky-400/20 text-sky-300 border border-sky-400/30",
        primaryCtaCls: "bg-sky-400 text-slate-950",
        secondaryCtaCls: "border-white/25 bg-white/10 text-white",
        accentCardCls: "border-sky-200 bg-slate-50",
        sectionBadgeCls: "bg-sky-100 text-sky-900",
        footerBg: "bg-slate-950 text-slate-300",
        visualAccentBg: "from-sky-500/20 to-slate-900 border-sky-400/20",
      };
    case "personal-portfolio":
      return {
        heroBg: "bg-stone-100 text-stone-950 border-b border-stone-200",
        badgeCls: "bg-stone-900 text-stone-100",
        primaryCtaCls: "bg-stone-950 text-white",
        secondaryCtaCls: "border-stone-300 bg-white text-stone-900",
        accentCardCls: "border-stone-200 bg-stone-50",
        sectionBadgeCls: "bg-stone-200 text-stone-900",
        footerBg: "bg-stone-950 text-stone-300",
        visualAccentBg: "from-stone-200 to-stone-100 border-stone-300",
      };
    case "restaurant-culinary":
      return {
        heroBg: "bg-gradient-to-br from-[#431407] via-[#7C2D12] to-[#431407] text-amber-50",
        badgeCls: "bg-amber-300 text-[#431407]",
        primaryCtaCls: "bg-amber-400 text-[#431407]",
        secondaryCtaCls: "border-amber-200/30 bg-white/10 text-amber-100",
        accentCardCls: "border-orange-200 bg-orange-50/40",
        sectionBadgeCls: "bg-orange-100 text-orange-950",
        footerBg: "bg-[#2C0D04] text-amber-100",
        visualAccentBg: "from-orange-800/70 to-amber-900/50 border-amber-300/25",
      };
    case "property-realestate":
      return {
        heroBg: "bg-gradient-to-b from-slate-100 to-white text-slate-950 border-b border-slate-200",
        badgeCls: "bg-amber-100 text-amber-900 border border-amber-300",
        primaryCtaCls: "bg-[#0F172A] text-amber-300",
        secondaryCtaCls: "border-slate-300 bg-white text-slate-800",
        accentCardCls: "border-slate-200 bg-slate-50",
        sectionBadgeCls: "bg-amber-100 text-amber-900",
        footerBg: "bg-[#0F172A] text-slate-300",
        visualAccentBg: "from-slate-200 to-amber-50 border-slate-300",
      };
    case "clinic-health":
      return {
        heroBg: "bg-gradient-to-b from-[#EFF8F5] to-white text-slate-950 border-b border-teal-100",
        badgeCls: "bg-teal-700 text-white",
        primaryCtaCls: "bg-teal-700 text-white",
        secondaryCtaCls: "border-teal-200 bg-white text-teal-900",
        accentCardCls: "border-teal-100 bg-[#F4FAF8]",
        sectionBadgeCls: "bg-teal-100 text-teal-900",
        footerBg: "bg-teal-950 text-teal-100",
        visualAccentBg: "from-teal-100 to-emerald-50 border-teal-200",
      };
    case "travel-hotel-event":
      return {
        heroBg: "bg-gradient-to-br from-sky-950 via-[#0C4A6E] to-slate-900 text-white",
        badgeCls: "bg-amber-300 text-slate-950",
        primaryCtaCls: "bg-amber-400 text-slate-950",
        secondaryCtaCls: "border-white/30 bg-white/10 text-white",
        accentCardCls: "border-sky-200 bg-sky-50/40",
        sectionBadgeCls: "bg-sky-100 text-sky-950",
        footerBg: "bg-slate-950 text-slate-300",
        visualAccentBg: "from-sky-700/40 to-slate-800 border-sky-400/25",
      };
  }
}

function FullPageSpecializedPanel({
  variant,
  isMobile,
}: {
  variant: WebsiteCategoryMockupVariant;
  isMobile: boolean;
}) {
  switch (variant) {
    case "lms-elearning":
      return (
        <div className="rounded-2xl border border-emerald-400/25 bg-white/10 p-4 text-left text-white backdrop-blur-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Simulasi Ruang Belajar
          </p>
          <div className={`mt-3 grid gap-2 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
            <div className="rounded-xl bg-white/10 p-2.5 text-xs">
              <p className="font-bold">Modul 01 · Materi</p>
              <p className="mt-0.5 text-[11px] text-slate-300">Video &amp; PDF Panduan</p>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 text-xs">
              <p className="font-bold">Evaluasi &amp; Sertifikat</p>
              <p className="mt-0.5 text-[11px] text-emerald-300">Verifikasi Token Unik</p>
            </div>
          </div>
        </div>
      );
    case "clinic-health":
      return (
        <div className="rounded-2xl border border-teal-200 bg-white p-4 text-left text-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-teal-900">
              Jadwal Praktik Hari Ini
            </span>
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
              Daftar Antrean WA
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              <span className="font-semibold">Poli Umum · Sesi Pagi</span>
              <span className="font-mono text-[11px] font-bold text-teal-700">08.00–12.00</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              <span className="font-semibold">Poli Gigi · Sesi Sore</span>
              <span className="font-mono text-[11px] font-bold text-teal-700">14.00–20.00</span>
            </div>
          </div>
        </div>
      );
    case "simple-sisfo":
      return (
        <div className="rounded-2xl border border-sky-400/20 bg-slate-950/80 p-4 text-left text-white">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
            Status Operasional Terpusat
          </p>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Formulir Pendaftaran Online</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                Tervalidasi
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Cek Status Mandiri via Token</span>
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                Aktif
              </span>
            </div>
          </div>
        </div>
      );
    default:
      return (
        <div className="rounded-2xl border border-current/15 bg-white/15 p-4 text-left backdrop-blur-xs">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Compass className="h-4 w-4 shrink-0" />
            <span>Struktur Layout Disesuaikan Karakter Usaha</span>
          </div>
          <p className="mt-1.5 text-xs opacity-85">
            Navigasi ringkas, informasi inti mudah dipindai, dan tombol aksi
            WhatsApp tampil jelas di layar HP maupun desktop.
          </p>
        </div>
      );
  }
}

/**
 * Preview utuh satu halaman (Navbar -> Hero -> Section Fitur/Katalog -> Highlight -> Footer)
 * yang dapat di-scroll di dalam jendela Browser (Desktop) atau Frame HP (Mobile).
 */
export function CategoryFullPagePreview({
  category,
  deviceMode,
}: {
  category: WebsiteCategoryItem;
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";
  const spec = category.fullPageSpec;
  const tokens = getFullPageThemeTokens(category.mockupVariant);

  const pageBody =
    category.mockupVariant === "landing-promo" ? (
      <LandingPromoFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "company-profile" ? (
      <CompanyProfileFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "school-portal" ? (
      <SchoolPortalFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "lms-elearning" ? (
      <LmsElearningFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "umkm-business" ? (
      <UmkmBusinessFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "ecommerce-store" ? (
      <EcommerceStoreFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "simple-sisfo" ? (
      <SimpleSisfoFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "personal-portfolio" ? (
      <PersonalPortfolioFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "restaurant-culinary" ? (
      <RestaurantCulinaryFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "property-realestate" ? (
      <PropertyRealEstateFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "clinic-health" ? (
      <ClinicHealthFullPage deviceMode={deviceMode} />
    ) : category.mockupVariant === "travel-hotel-event" ? (
      <TravelHotelEventFullPage deviceMode={deviceMode} />
    ) : (
      <div className="min-h-full bg-white text-slate-900">
      {/* 1. Website Header / Navbar */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-[10px] font-black text-amber-300">
            {spec.brandLabel.slice(0, 2)}
          </span>
          <span className="text-xs font-extrabold tracking-tight text-slate-900">
            {spec.brandLabel}
          </span>
        </div>

        {isMobile ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700">
            <Menu className="h-4 w-4" />
          </span>
        ) : (
          <nav className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            {spec.navLinks.map((lnk) => (
              <span key={lnk}>{lnk}</span>
            ))}
            <span className="rounded-full bg-[#0F172A] px-3.5 py-1.5 text-[11px] font-bold text-amber-300">
              {spec.heroPrimaryCta}
            </span>
          </nav>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className={`px-5 py-8 sm:px-8 sm:py-10 ${tokens.heroBg}`}>
        <div
          className={`grid items-center gap-6 ${
            isMobile ? "grid-cols-1" : "grid-cols-12"
          }`}
        >
          <div className={isMobile ? "" : "col-span-7"}>
            <span
              className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold ${tokens.badgeCls}`}
            >
              {spec.heroBadge}
            </span>
            <h4
              className={`mt-3 font-extrabold tracking-tight leading-tight ${
                isMobile ? "text-xl" : "text-2xl sm:text-3xl"
              }`}
            >
              {spec.heroHeadline}
            </h4>
            <p className="mt-2.5 text-xs leading-relaxed opacity-85 sm:text-sm">
              {spec.heroSubtext}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-xs ${tokens.primaryCtaCls}`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {spec.heroPrimaryCta}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-4 py-2 text-xs font-bold ${tokens.secondaryCtaCls}`}
              >
                {spec.heroSecondaryCta}
              </span>
            </div>
          </div>

          <div className={isMobile ? "" : "col-span-5"}>
            <FullPageSpecializedPanel
              variant={category.mockupVariant}
              isMobile={isMobile}
            />
          </div>
        </div>
      </section>

      {/* 3. Main Content / Services / Catalog Grid */}
      <section className="px-5 py-8 sm:px-8 sm:py-10">
        <div className="max-w-xl">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tokens.sectionBadgeCls}`}
          >
            Struktur Bagian Inti
          </span>
          <h5 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
            {spec.sectionTitle}
          </h5>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {spec.sectionSubtitle}
          </p>
        </div>

        <div
          className={`mt-5 grid gap-4 ${
            isMobile ? "grid-cols-1" : "grid-cols-3"
          }`}
        >
          {spec.cards.map((card) => (
            <div
              key={card.title}
              className={`flex flex-col justify-between rounded-2xl border p-4 ${tokens.accentCardCls}`}
            >
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {card.tag}
                </span>
                <p className="mt-1.5 text-sm font-bold text-slate-900">
                  {card.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {card.detail}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0F172A]">
                {card.actionLabel} →
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Secondary CTA Band */}
      <section className="px-5 pb-8 sm:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <p className="text-sm font-extrabold text-slate-900 sm:text-base">
            {spec.lowerHighlightTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {spec.lowerHighlightText}
          </p>
        </div>
      </section>

      {/* 5. Example Website Footer */}
      <footer className={`px-5 py-6 text-xs sm:px-8 ${tokens.footerBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold">{spec.brandLabel}</span>
          <span className="opacity-80">{spec.footerNote}</span>
        </div>
      </footer>
    </div>
  );

  if (isMobile) {
    return (
      <div className="flex justify-center py-2">
        <div className="w-[340px] max-w-full overflow-hidden rounded-[36px] border-[7px] border-slate-900 bg-white shadow-2xl">
          {/* Phone Notch & Status */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-5 py-2 text-[10px] font-bold text-slate-800">
            <span>9:41</span>
            <span className="h-2.5 w-16 rounded-full bg-slate-900" />
            <span>5G</span>
          </div>
          <div className="h-[520px] overflow-y-auto">{pageBody}</div>
          <div className="flex justify-center border-t border-slate-100 bg-white py-2">
            <span className="h-1 w-24 rounded-full bg-slate-300" />
          </div>
        </div>
      </div>
    );
  }

  // Desktop Browser Window (scrollable full page)
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] text-slate-600">
          https://{category.sampleDomain}
        </div>
        <span className="font-mono text-[10px] font-bold text-slate-400">
          SCROLL DI DALAM PREVIEW ↓
        </span>
      </div>
      <div className="h-[500px] overflow-y-auto">{pageBody}</div>
    </div>
  );
}
