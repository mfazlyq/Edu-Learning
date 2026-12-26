"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Layers,
  MessageCircle,
  Search,
  Server,
} from "lucide-react";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  TOEFL_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import type { FeatureFlags } from "@/lib/features";
import {
  formatPromoBadgeLabel,
  getServicePromoPricing,
  type PromoConfig,
  type ServicePromoPricing,
} from "@/lib/promo";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";
import { buildExcelRegistrationWhatsAppUrl } from "@/lib/excel-course";
import { resolvePembuatanWebsiteWhatsapp } from "@/lib/website-templates";

interface KategoriCatalogClientProps {
  features: FeatureFlags;
  promo: PromoConfig;
  isAdmin: boolean;
  businessName: string;
  whatsappNumber: string;
  activeOnlineCourseCount: number;
}

type CategoryFilter =
  | "ALL"
  | "BAHASA"
  | "SKILL_KERJA"
  | "WEBSITE"
  | "SISTEM_LMS";

export default function KategoriCatalogClient({
  features,
  promo,
  isAdmin,
  businessName,
  whatsappNumber,
  activeOnlineCourseCount,
}: KategoriCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("ALL");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const toeflPricing = getServicePromoPricing(
      "TOEFL_PREDICTION",
      TOEFL_PRICE_DEFAULT,
      promo
    );
    const excelPricing = getServicePromoPricing(
      "EXCEL_COURSE",
      EXCEL_COURSE_PRICE_DEFAULT,
      promo
    );
    const excelWaUrl = excelPricing.hasPromo
      ? buildExcelRegistrationWhatsAppUrl(
          whatsappNumber,
          excelPricing.finalPrice,
          formatPromoBadgeLabel(excelPricing.promoTheme, excelPricing.discountPct)
        )
      : buildExcelRegistrationWhatsAppUrl(whatsappNumber);

    const raw = [
      {
        id: "toefl",
        category: "BAHASA" as const,
        categoryLabel: "Sertifikasi Bahasa",
        title: "TOEFL ITP Prediction Test",
        subtitle:
          "Ujian simulasi bahasa Inggris 3 seksi lengkap (140 soal, 310–677) lengkap dengan bonus E-Book Strategi 5 Bab dalam 1 halaman terpadu.",
        priceLabel: formatRupiah(toeflPricing.finalPrice),
        promoPricing: toeflPricing as ServicePromoPricing | null,
        priceNote: "2x kesempatan ujian (ambil skor tertinggi)",
        enabled: features.enableToefl,
        href: "/toefl",
        ctaLabel: "Buka TOEFL ITP Prediction Test",
        secondaryHref: "/toefl?pack=quick-sim#paket-ujian",
        secondaryLabel: "Coba Simulasi Gratis (15 Soal)",
        icon: GraduationCap,
        accent: "border-brand-200 bg-brand-50/40",
        badgeCls: "bg-brand-600 text-white",
        highlights: [
          "140 soal (Listening 50, Structure 40, Reading 50)",
          "Sudah termasuk E-Book Panduan 5 Bab siap cetak PDF",
          "Sertifikat digital terverifikasi 1 kode di /cek-sertifikat",
        ],
      },
      {
        id: "excel",
        category: "SKILL_KERJA" as const,
        categoryLabel: "Skill Kerja & Kantoran",
        title: "Kursus Excel untuk Tes Kerja",
        subtitle:
          "Kurikulum praktik 5 modul (Data Cleaning, VLOOKUP/XLOOKUP, SUMIFS, PivotTable Dashboard, Studi Kasus Gaji & Stok) dengan pemeriksa file .xlsx otomatis.",
        priceLabel: formatRupiah(excelPricing.finalPrice),
        promoPricing: excelPricing as ServicePromoPricing | null,
        priceNote: "Akses materi & pembaruan kurikulum seumur hidup",
        enabled: features.enableExcelCourse,
        href: "/kursus-excel",
        ctaLabel: "Lihat Kursus Excel",
        secondaryHref: "/api/excel/download?file=modul-1-data-cleaning.xlsx",
        secondaryLabel: "Unduh Modul 1 Gratis (.xlsx)",
        isDownloadSecondary: true,
        externalPrimaryWa: excelWaUrl,
        icon: FileSpreadsheet,
        accent: "border-emerald-200 bg-emerald-50/40",
        badgeCls: "bg-emerald-700 text-white",
        highlights: [
          "6 file latihan .xlsx + pemeriksa otomatis tanpa timer",
          "Bonus 3 template siap pakai + daftar 50 rumus tes kerja",
          "Sertifikat PDF terverifikasi kode unik EXCEL-2026-...",
        ],
      },
      {
        id: "kelas",
        category: "SISTEM_LMS" as const,
        categoryLabel: "Kelas Pendampingan",
        title: "Katalog Kelas Online (3 Konsep Belajar)",
        subtitle: `${
          activeOnlineCourseCount > 0
            ? `${activeOnlineCourseCount} program aktif`
            : "Program belajar"
        } tersedia dengan pilihan Belajar Mandiri, Mix Tatap Maya, dan Full Tatap Maya.`,
        priceLabel: "Mulai Rp120.000",
        promoPricing: null as ServicePromoPricing | null,
        priceNote: "Tersedia kelas satuan, paket, atau request topik",
        enabled: features.enableOnlineClasses,
        href: "/kelas",
        ctaLabel: "Lihat Katalog Kelas",
        icon: Layers,
        accent: "border-purple-200 bg-purple-50/40",
        badgeCls: "bg-purple-700 text-white",
        highlights: [
          "Pilihan belajar mandiri, mix tatap maya, & full live",
          "Kategori Akuntansi, Manajemen, TI, Matematika, & Bahasa",
        ],
      },
      {
        id: "pembuatan-website",
        category: "WEBSITE" as const,
        categoryLabel: "Jasa Pembuatan Website",
        title: "Jasa Pembuatan Website",
        subtitle:
          "12 kategori website untuk sekolah, lembaga & bisnis (Landing Page, Company Profile, Sekolah/Lembaga, LMS, UMKM, Toko Online, hingga Klinik) dibangun oleh tim digilearn.id.",
        priceLabel: "Hubungi Admin",
        promoPricing: null as ServicePromoPricing | null,
        priceNote: "Penawaran biaya dibicarakan sesuai kebutuhan via WA Admin",
        enabled: features.enableWebsiteService,
        href: "/pembuatan-website",
        ctaLabel: "Lihat Jasa Pembuatan Website",
        externalPrimaryWa: buildWhatsAppUrl(
          resolvePembuatanWebsiteWhatsapp(whatsappNumber),
          `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi layanan Jasa Pembuatan Website.`
        ),
        icon: Globe,
        accent: "border-amber-200 bg-amber-50/40",
        badgeCls: "bg-[#0F172A] text-amber-300",
        highlights: [
          "Paket Landing Page, Company Profile, & LMS / Sistem",
          "Portofolio nyata: platform digilearn.id (TOEFL & Kursus Excel)",
        ],
      },
      {
        id: "lms",
        category: "SISTEM_LMS" as const,
        categoryLabel: "Infrastruktur Edukasi",
        title: "Instalasi & Sewa LMS Moodle Terisolasi",
        subtitle:
          "Solusi LMS khusus sekolah, kampus, dan pelatihan korporat dengan domain, database, dan backup terisolasi.",
        priceLabel: "Hubungi Admin",
        promoPricing: null as ServicePromoPricing | null,
        priceNote: "Paket Proyek Instalasi / Sewa Bulanan & Tahunan",
        enabled: features.enableLmsServices,
        href: "/lms",
        ctaLabel: "Lihat Layanan LMS",
        icon: Server,
        accent: "border-sky-200 bg-sky-50/40",
        badgeCls: "bg-sky-700 text-white",
        highlights: [
          "Setup Docker + PostgreSQL + HTTPS siap produksi",
          "Custom branding lembaga & backup harian terenkripsi",
        ],
      },
      {
        id: "solusi-it",
        category: "SISTEM_LMS" as const,
        categoryLabel: "Sistem IT Custom",
        title: "Sistem Informasi, API & Infrastruktur IT",
        subtitle:
          "Pengembangan aplikasi web operasional custom, integrasi pembayaran/API, dashboard internal, dan setup VPS/Docker.",
        priceLabel: "Konsultasi Gratis",
        promoPricing: null as ServicePromoPricing | null,
        priceNote: "Estimasi proyek sesuai cakupan sistem",
        enabled: features.enableWebSolutions,
        href: "/solusi-it",
        ctaLabel: "Lihat Solusi Sistem IT",
        externalPrimaryWa: buildWhatsAppUrl(
          whatsappNumber,
          `Halo Tim ${businessName}, saya ingin konsultasi pengembangan Sistem Informasi atau infrastruktur IT.`
        ),
        icon: Globe,
        accent: "border-slate-200 bg-slate-50/80",
        badgeCls: "bg-slate-900 text-white",
        highlights: [
          "Portal akademik, HR, inventory, dashboard & integrasi REST API",
          "Deployment Docker, reverse proxy HTTPS, & monitoring",
        ],
      },
    ];

    const q = query.trim().toLowerCase();
    return raw.filter((item) => {
      if (!item.enabled && !isAdmin) return false;
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [
    features,
    promo,
    isAdmin,
    selectedCategory,
    query,
    whatsappNumber,
    businessName,
    activeOnlineCourseCount,
  ]);

  const filterButtons: { key: CategoryFilter; label: string }[] = [
    { key: "ALL", label: "Semua Program & Layanan" },
    { key: "BAHASA", label: "Sertifikasi Bahasa" },
    { key: "SKILL_KERJA", label: "Skill Kerja & Excel" },
    { key: "WEBSITE", label: "Jasa Pembuatan Website" },
    { key: "SISTEM_LMS", label: "Sistem IT, LMS & Kelas" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <ScrollReveal>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            <BookOpen className="h-3.5 w-3.5" />
            Program &amp; Layanan Digilearn
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Program &amp; Layanan Belajar serta Sertifikasi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Semua layanan course, simulasi ujian, dan pelatihan skill kerja{" "}
            {businessName} tersedia dalam satu halaman ringkas. Pilih program
            yang paling sesuai dengan kebutuhan Anda.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari TOEFL, Excel, kelas..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-900 focus:border-brand-600 focus:outline-none sm:text-sm"
          />
        </div>
        </div>
      </ScrollReveal>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            type="button"
            onClick={() => setSelectedCategory(btn.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              selectedCategory === btn.key
                ? "bg-slate-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Course Cards */}
      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Award className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada program pada kategori atau kata kunci ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setQuery("");
            }}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
          >
            Tampilkan Semua Program
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.id} delay={idx * 70} className="h-full">
                <div
                  className={`flex h-full flex-col justify-between rounded-3xl border p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md ${item.accent}`}
                >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${item.badgeCls}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.categoryLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      {!item.enabled && isAdmin && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          Off (Preview Admin)
                        </span>
                      )}
                      {item.promoPricing?.hasPromo ? (
                        <AnimatedPromoPrice pricing={item.promoPricing} size="sm" />
                      ) : (
                        <span className="text-sm font-extrabold text-slate-900">
                          {item.priceLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.subtitle}
                  </p>
                  <p className="mt-2 text-[11px] font-semibold text-slate-500">
                    {item.priceNote}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-slate-200/70 pt-4 text-xs text-slate-700">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    {item.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </Link>

                  {item.secondaryHref &&
                    item.secondaryLabel &&
                    (item.isDownloadSecondary ? (
                      <a
                        href={item.secondaryHref}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {item.secondaryLabel}
                      </a>
                    ) : (
                      <Link
                        href={item.secondaryHref}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        {item.secondaryLabel}
                      </Link>
                    ))}

                  {item.externalPrimaryWa && (
                    <a
                      href={item.externalPrimaryWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Daftar / Tanya WA
                    </a>
                  )}
                </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
