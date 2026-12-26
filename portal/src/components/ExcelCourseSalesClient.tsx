"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Infinity as InfinityIcon,
  Layers,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Youtube,
} from "lucide-react";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  formatRupiah,
} from "@/lib/constants";
import {
  EXCEL_50_FORMULAS,
  EXCEL_BONUS_WORKBOOK,
  EXCEL_COURSE_FAQS,
  EXCEL_COURSE_MODULES,
  EXCEL_MODUL_5_CASE_PREVIEW,
  buildExcelRegistrationWhatsAppUrl,
} from "@/lib/excel-course";
import {
  formatPromoBadgeLabel,
  getServicePromoPricing,
  type PromoConfig,
} from "@/lib/promo";
import ExcelCertificate from "@/components/ExcelCertificate";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";
import {
  ScrollReveal,
  SmoothAccordionItem,
} from "@/components/motion/MotionPrimitives";

export interface PublicExcelTestimonial {
  id: string;
  displayName: string;
  participantRole: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ExcelCourseSalesClientProps {
  whatsappNumber: string;
  testimonials: PublicExcelTestimonial[];
  averageRating: number;
  totalReviews: number;
  promo?: PromoConfig;
}

export default function ExcelCourseSalesClient({
  whatsappNumber,
  testimonials,
  averageRating,
  totalReviews,
  promo,
}: ExcelCourseSalesClientProps) {
  const [openModule, setOpenModule] = useState<number | null>(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formulaQuery, setFormulaQuery] = useState("");
  const [selectedFormulaCat, setSelectedFormulaCat] = useState<string>("ALL");
  const [formulaSlide, setFormulaSlide] = useState(0);

  const effectivePromo: PromoConfig = promo ?? {
    isActive: false,
    discountPct: 0,
    theme: "",
    target: "ALL",
  };
  const excelPricing = getServicePromoPricing(
    "EXCEL_COURSE",
    EXCEL_COURSE_PRICE_DEFAULT,
    effectivePromo
  );

  const whatsappCtaUrl = buildExcelRegistrationWhatsAppUrl(
    whatsappNumber,
    excelPricing.finalPrice,
    excelPricing.hasPromo
      ? formatPromoBadgeLabel(excelPricing.promoTheme, excelPricing.discountPct)
      : undefined
  );

  const flattenedFormulas = useMemo(() => {
    const q = formulaQuery.trim().toLowerCase();
    const list: Array<{ name: string; usage: string; category: string }> = [];
    for (const cat of EXCEL_50_FORMULAS) {
      if (selectedFormulaCat !== "ALL" && cat.category !== selectedFormulaCat) {
        continue;
      }
      for (const f of cat.formulas) {
        if (
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.usage.toLowerCase().includes(q)
        ) {
          list.push({
            name: f.name,
            usage: f.usage,
            category: cat.category.replace(/\s*\(\d+\s*Rumus\)$/i, ""),
          });
        }
      }
    }
    return list;
  }, [formulaQuery, selectedFormulaCat]);

  const FORMULAS_PER_SLIDE = 6;
  const totalFormulaSlides = Math.max(
    1,
    Math.ceil(flattenedFormulas.length / FORMULAS_PER_SLIDE)
  );
  const safeSlideIndex = Math.min(formulaSlide, totalFormulaSlides - 1);
  const visibleSlideFormulas = flattenedFormulas.slice(
    safeSlideIndex * FORMULAS_PER_SLIDE,
    (safeSlideIndex + 1) * FORMULAS_PER_SLIDE
  );

  return (
    <div className="space-y-16 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-950 via-[#09214f] to-emerald-950 py-14 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-200">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Kursus Pelatihan Microsoft Excel • PT. Digilearn Technology Indonesia
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Siap menghadapi tes Excel masuk kerja
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Kurikulum 5 modul praktis dari{" "}
              <strong className="text-white">Data Cleaning</strong> hingga{" "}
              <strong className="text-white">
                Studi Kasus Payroll &amp; Stok Gudang
              </strong>
              . Dilengkapi 6 file latihan <code>.xlsx</code>, pemeriksa tugas
              otomatis tanpa batas waktu, bonus 3 template kerja + 50 rumus, dan
              sertifikat terverifikasi.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/daftar?serviceType=EXCEL_COURSE"
                className="dl-promo-shimmer inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400"
              >
                <GraduationCap className="h-4 w-4" />
                <span>Daftar Kursus Excel —</span>
                {excelPricing.hasPromo ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-900/60 line-through decoration-rose-600 decoration-2">
                      {formatRupiah(excelPricing.basePrice)}
                    </span>
                    <span className="font-extrabold">
                      {formatRupiah(excelPricing.finalPrice)}
                    </span>
                  </span>
                ) : (
                  <span>{formatRupiah(excelPricing.finalPrice)}</span>
                )}
              </Link>
              <a
                href="/api/excel/download?file=modul-1-data-cleaning.xlsx"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Download className="h-4 w-4" />
                Unduh Pratinjau Modul 1 Gratis (.xlsx)
              </a>
              <a
                href={whatsappCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Admin WA
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <InfinityIcon className="h-4 w-4 text-emerald-300" />
                Akses Materi Seumur Hidup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                Tanpa Timer / Unggah Ulang Bebas
              </span>
              <Link
                href="/kursus-excel/materi"
                className="inline-flex items-center gap-1 font-semibold text-amber-300 underline-offset-4 hover:underline"
              >
                Sudah punya kode &amp; token? Masuk Portal Materi &rarr;
              </Link>
            </div>
          </div>

          {/* RIGHT CARD: PRICING & ACCESS SUMMARY */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white p-6 text-slate-900 shadow-2xl sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  Satu Harga Transparan
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Akses Seumur Hidup
                </span>
              </div>

              <div className="mt-4 border-b border-slate-100 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Investasi Belajar
                </p>
                <div className="mt-1.5">
                  <AnimatedPromoPrice pricing={excelPricing} size="lg" />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">
                  Sekali bayar untuk akses seluruh materi, 6 file <code>.xlsx</code>, dan pembaruan kurikulum.
                </p>
              </div>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-700 sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    5 Modul Kurikulum Terstruktur + Video Pendamping Pilihan (YouTube resmi)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    6 File <code>.xlsx</code> Latihan + Sheet Tugas &amp; Kunci Pembahasan
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Pemeriksaan file hasil kerja <code>.xlsx</code> otomatis (nilai sel &amp; rumus)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Sertifikat Penyelesaian PDF Resmi terverifikasi di digilearn.id/cek-sertifikat
                  </span>
                </li>
              </ul>

              <div className="mt-6 space-y-2.5">
                <Link
                  href="/daftar?serviceType=EXCEL_COURSE"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <GraduationCap className="h-4 w-4" />
                  Daftar Kursus Excel Sekarang
                </Link>
                <a
                  href={whatsappCtaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                  Tanya / Konfirmasi via WhatsApp Admin
                </a>
                <p className="text-center text-[11px] leading-relaxed text-slate-500">
                  Anda langsung menerima Kode &amp; Token akses, lalu konfirmasi transfer ke WhatsApp Admin <strong>0812-9128-4040</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TARGET AUDIENCE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Untuk Siapa Kursus Ini?
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            Dirancang agar langsung terpakai di seleksi kerja &amp; meja kantor
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Briefcase,
              title: "Pencari Kerja",
              desc: "Menguasai soal tes praktik Excel HRD (VLOOKUP, SUMIFS, PivotTable, rekap stok & gaji).",
            },
            {
              icon: GraduationCap,
              title: "Fresh Graduate",
              desc: "Menutup kesenjangan antara teori kampus dan pengolahan tabel ratusan baris di dunia kerja.",
            },
            {
              icon: UserCheck,
              title: "Staff Admin / HR / Finance",
              desc: "Mempercepat laporan absensi, lembur, komisi, dan rekap faktur dengan rumus rapi bebas error.",
            },
            {
              icon: Layers,
              title: "Mahasiswa Tingkat Akhir",
              desc: "Membiasakan kebersihan data (cleaning, validasi, tanggal) sebelum memasuki magang atau kerja penuh.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CURRICULUM 5 MODULES (ACCORDION) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Kurikulum 5 Modul Lengkap
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
              Materi bertahap dari dasar hingga simulasi tes kerja
            </h2>
          </div>
          <a
            href="/api/excel/download?file=modul-1-data-cleaning.xlsx"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            <Download className="h-4 w-4" />
            Unduh Gratis: modul-1-data-cleaning.xlsx
          </a>
        </div>

        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-blue-950 sm:text-sm">
          <strong>Catatan Video Materi:</strong> Seluruh video pendamping
          (disertai ringkasan Bahasa Indonesia &amp; file latihan{" "}
          <code>.xlsx</code>) langsung terbuka di{" "}
          <strong>Portal Materi (/kursus-excel/materi)</strong> begitu akun
          Anda diaktifkan Admin —{" "}
          <span className="font-semibold">
            peserta langsung belajar &amp; menonton video terlebih dahulu (tidak
            perlu tes dulu).
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {EXCEL_COURSE_MODULES.map((mod, idx) => {
            const isOpen = openModule === mod.number;
            return (
              <ScrollReveal key={mod.number} delay={idx * 65}>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenModule(isOpen ? null : mod.number)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50 sm:px-6"
                  >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                        Modul {mod.number}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                        {mod.workbookFile}
                      </span>
                      {mod.videos.length > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                          <Youtube className="h-3 w-3" />
                          {mod.videos.length} Video Pendamping
                        </span>
                      ) : (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                          Studi Kasus Mandiri
                        </span>
                      )}
                      {mod.isFreePreview && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          Pratinjau Gratis
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-600 sm:text-sm">
                      {mod.subtitle}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className="dl-accordion-panel"
                  data-open={isOpen ? "true" : "false"}
                >
                  <div className="dl-accordion-inner">
                    <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                    <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {mod.studyGuideId}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {mod.topics.map((topic) => (
                        <div
                          key={topic}
                          className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{topic}</span>
                        </div>
                      ))}
                    </div>

                    {mod.videos.length > 0 ? (
                      <div className="mt-3 rounded-xl border border-red-200/70 bg-white p-3.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-red-700">
                          <Youtube className="h-3.5 w-3.5" />
                          Daftar Video Pendamping (Tersedia di Portal Materi)
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          {mod.videos.map((v) => (
                            <li key={v.id} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                              <span>
                                <strong>{v.channelName}</strong> — {v.title}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="mt-3 rounded-xl border border-blue-200/70 bg-white p-3 text-xs text-blue-900">
                        Modul 5 berisi simulasi studi kasus nyata khas Digilearn (Kasus Gaji &amp; Kasus Stok Gudang) beserta Kunci Pembahasan tanpa video eksternal.
                      </div>
                    )}
                    {mod.isFreePreview && (
                      <div className="mt-4">
                        <a
                          href="/api/excel/download?file=modul-1-data-cleaning.xlsx"
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Unduh File Latihan Modul 1 Gratis
                        </a>
                      </div>
                    )}
                    </div>
                  </div>
                </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* MODUL 5 CASE PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-slate-50 p-6 sm:p-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
              <Sparkles className="h-3.5 w-3.5" />
              Contoh Studi Kasus Modul 5
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              {EXCEL_MODUL_5_CASE_PREVIEW.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {EXCEL_MODUL_5_CASE_PREVIEW.subtitle}
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {EXCEL_MODUL_5_CASE_PREVIEW.cases.map((c) => (
              <div
                key={c.sheetName}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  {c.sheetName}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {c.challenge}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.skillsTested.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BONUS TEMPLATE & 50 FORMULAS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  Bonus Eksklusif Peserta
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">
                  {EXCEL_BONUS_WORKBOOK.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {EXCEL_BONUS_WORKBOOK.description}
                </p>
                <div className="mt-4 space-y-2 text-xs text-emerald-950">
                  <div className="rounded-xl bg-white px-3.5 py-2.5 font-medium shadow-sm">
                    1. Sheet <strong>Template Rekap Gaji</strong> (Tunjangan, Potongan, Gaji Bersih)
                  </div>
                  <div className="rounded-xl bg-white px-3.5 py-2.5 font-medium shadow-sm">
                    2. Sheet <strong>Template Absensi</strong> (Hadir, Izin, Sakit, Alpha)
                  </div>
                  <div className="rounded-xl bg-white px-3.5 py-2.5 font-medium shadow-sm">
                    3. Sheet <strong>Template Stok</strong> (Masuk, Keluar, Status Reorder)
                  </div>
                </div>
              </div>
              <p className="mt-4 font-mono text-[11px] text-emerald-800">
                File: {EXCEL_BONUS_WORKBOOK.fileName}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                      Daftar 50 Rumus Excel Tes Kerja
                    </h2>
                    <p className="text-xs text-slate-600">
                      Geser slide atau pilih kategori fungsi yang paling sering diuji perusahaan.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={formulaQuery}
                      onChange={(e) => {
                        setFormulaQuery(e.target.value);
                        setFormulaSlide(0);
                      }}
                      placeholder="Cari rumus (misal VLOOKUP)..."
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Filter Kategori Rumus */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFormulaCat("ALL");
                      setFormulaSlide(0);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      selectedFormulaCat === "ALL"
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Semua ({EXCEL_50_FORMULAS.reduce((acc, c) => acc + c.formulas.length, 0)})
                  </button>
                  {EXCEL_50_FORMULAS.map((cat) => {
                    const shortCat = cat.category.split(" (")[0].split(" & ")[0];
                    return (
                      <button
                        key={cat.category}
                        type="button"
                        onClick={() => {
                          setSelectedFormulaCat(cat.category);
                          setFormulaSlide(0);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          selectedFormulaCat === cat.category
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {shortCat}
                      </button>
                    );
                  })}
                </div>

                {/* Grid 6 Rumus Per Slide (Sejajar dengan Card Bonus) */}
                {visibleSlideFormulas.length === 0 ? (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    Tidak ada rumus yang cocok dengan pencarian &ldquo;{formulaQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {visibleSlideFormulas.map((f) => (
                      <div
                        key={`${f.category}-${f.name}`}
                        className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-blue-800">
                            {f.name}
                          </span>
                          <span className="truncate rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                            {f.category}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">
                          {f.usage}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Slider Navigation Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-semibold text-slate-500">
                  Slide {safeSlideIndex + 1} dari {totalFormulaSlides} ({flattenedFormulas.length} rumus)
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaSlide((prev) =>
                        prev <= 0 ? totalFormulaSlides - 1 : prev - 1
                      )
                    }
                    disabled={totalFormulaSlides <= 1}
                    aria-label="Slide rumus sebelumnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="hidden items-center gap-1 sm:flex">
                    {Array.from({ length: totalFormulaSlides }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormulaSlide(idx)}
                        aria-label={`Ke slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === safeSlideIndex
                            ? "w-5 bg-emerald-600"
                            : "w-2 bg-slate-200 hover:bg-slate-300"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFormulaSlide((prev) =>
                        prev >= totalFormulaSlides - 1 ? 0 : prev + 1
                      )
                    }
                    disabled={totalFormulaSlides <= 1}
                    aria-label="Slide rumus berikutnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CERTIFICATE SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 lg:items-center lg:p-8">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Award className="h-3.5 w-3.5" />
              Sertifikat Resmi Terverifikasi
            </span>
            <h2 className="text-2xl font-bold text-slate-900">
              Sertifikat Penyelesaian PDF + Cek Keaslian Publik
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
              Sertifikat diterbitkan langsung setelah seluruh tugas Modul 1 hingga Modul 5 dinyatakan lulus oleh pemeriksa otomatis dan peserta mengisi ulasan singkat. Setiap sertifikat memiliki nomor registrasi unik <code>EXCEL-2026-...</code> yang dapat dicek keasliannya oleh HRD di{" "}
              <Link
                href="/cek-sertifikat"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                digilearn.id/cek-sertifikat
              </Link>
              .
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Nama tertera jelas &amp; dapat dicantumkan pada CV maupun profil LinkedIn Anda.
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ExcelCertificate
              participantName="Muhammad Fazly (Contoh)"
              certificateCode="EXCEL-2026-CONTOH9F4E2D1A"
              completedAt="2026-12-18T00:00:00.000Z"
              isPreviewOnly={true}
            />
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Pratinjau desain sertifikat (nama &amp; kode unik otomatis aktif saat peserta menyelesaikan 5 modul).
            </p>
          </div>
        </div>
      </section>

      {/* REAL APPROVED TESTIMONIALS ONLY */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Ulasan Peserta Terverifikasi
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Pengalaman alumni yang menyelesaikan 5 modul
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              {averageRating}/5 ({totalReviews} ulasan asli)
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
                  <p className="font-bold text-slate-900">{item.displayName}</p>
                  {item.participantRole && (
                    <p className="text-[11px] text-slate-500">
                      {item.participantRole}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ SECTION */}
      <ScrollReveal>
        <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              <HelpCircle className="h-3.5 w-3.5" />
              Pertanyaan yang Sering Diajukan
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              FAQ Kursus Excel Digilearn
            </h2>
          </div>

          <div className="mt-6 space-y-3">
            {EXCEL_COURSE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <SmoothAccordionItem
                  key={faq.question}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={isOpen}
                  onToggle={() => setOpenFaq(isOpen ? null : idx)}
                  variant="brand"
                />
              );
            })}
          </div>

        {/* BOTTOM CTA */}
        <div className="mt-10 rounded-3xl bg-slate-950 p-6 text-center text-white sm:p-8">
          <h3 className="text-xl font-bold sm:text-2xl">
            Siap mulai berlatih materi Excel untuk tes kerja?
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-xs text-slate-300 sm:text-sm">
            Cukup {formatRupiah(excelPricing.finalPrice)} untuk akses seumur hidup ke seluruh modul, 6 file latihan .xlsx, pemeriksa tugas otomatis, dan sertifikat terverifikasi.
          </p>
          {excelPricing.hasPromo && (
            <div className="mt-3 flex justify-center">
              <AnimatedPromoPrice pricing={excelPricing} dark size="md" />
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/daftar?serviceType=EXCEL_COURSE"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <GraduationCap className="h-4 w-4" />
              Daftar Kursus Excel Sekarang
            </Link>
            <a
              href={whatsappCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 px-5 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/15"
            >
              <MessageCircle className="h-4 w-4" />
              Tanya WA Admin (0812-9128-4040)
            </a>
            <Link
              href="/kursus-excel/materi"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Masuk Portal Materi Peserta
            </Link>
          </div>
        </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
