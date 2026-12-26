"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  KeyRound,
  MessageCircle,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";
import {
  WEBSITE_CATEGORIES,
  WEBSITE_PACKAGES,
  resolvePembuatanWebsiteWhatsapp,
  type WebsiteCategoryItem,
} from "@/lib/website-templates";
import {
  CategoryConceptMockup,
  CategoryFullPagePreview,
  DigilearnHeroProofMockup,
} from "@/components/WebsiteCategoryMockup";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

interface WebsiteShowcaseClientProps {
  businessName: string;
  whatsappNumber: string;
  enableToefl?: boolean;
  enableExcelCourse?: boolean;
}

const PROBLEM_SOLUTIONS = [
  {
    problemTitle: "Belum Punya Website Resmi",
    problemDesc:
      "Informasi usaha atau lembaga masih tercecer di chat dan media sosial sehingga sulit dicari calon pendaftar atau pelanggan lewat Google.",
    solutionTitle: "Identitas Resmi & Terpercaya",
    solutionDesc:
      "DigiLearn merancang website berdomain resmi (.id / .com / .sch.id) yang merangkum profil, program, dan kontak admin dalam satu tempat.",
  },
  {
    problemTitle: "Website Lama Berat & Berantakan di HP",
    problemDesc:
      "Tampilan terpotong saat dibuka lewat smartphone membuat pengunjung iklan atau orang tua siswa langsung menutup halaman.",
    solutionTitle: "Desain Modern Mobile-First",
    solutionDesc:
      "Dibangun responsif mulai layar HP (360px+) hingga desktop dengan navigasi ringan dan tombol aksi WhatsApp yang mudah dijangkau.",
  },
  {
    problemTitle: "Sulit Update Konten & Alur Admin",
    problemDesc:
      "Website terasa kaku atau membingungkan saat ingin mengganti teks, menambah program, maupun mengelola calon pendaftar masuk.",
    solutionTitle: "Mudah Dikelola + Pendampingan",
    solutionDesc:
      "Alur pengelolaan disederhanakan sesuai kebutuhan tim Anda dan didampingi dari penyusunan materi sampai website resmi online.",
  },
];

const WORKFLOW_3_STEPS = [
  {
    step: "01",
    title: "Konsultasi & Pemetaan Kebutuhan",
    desc: "Hubungi admin WhatsApp untuk membahas jenis website, kategori usaha, tujuan halaman, serta materi yang perlu disiapkan.",
  },
  {
    step: "02",
    title: "Desain, Pengembangan & Revisi",
    desc: "Tim membangun tampilan dan struktur halaman menggunakan identitas brand Anda, lalu mengirim link preview untuk dicek dan direvisi bersama.",
  },
  {
    step: "03",
    title: "Website Online & Pendampingan",
    desc: "Setelah disetujui, website ditayangkan ke domain pilihan Anda lengkap dengan SSL HTTPS, pelatihan singkat pengelolaan konten, dan pendampingan teknis.",
  },
];

const WEBSITE_FAQS = [
  {
    q: "Berapa lama proses pengerjaan website?",
    a: "Durasi pengerjaan menyesuaikan jumlah halaman, kompleksitas fitur (landing page, profil lembaga, atau sistem/LMS), dan kelengkapan materi dari Anda. Jadwal pengerjaan akan disepakati bersama Admin saat konsultasi awal.",
  },
  {
    q: "Apakah paket sudah termasuk domain dan hosting?",
    a: "Kebutuhan domain (.com, .id, .co.id, atau .sch.id) dan hosting/server dibantu penyiapannya serta disesuaikan pilihan Anda bersama Admin, termasuk perincian biaya perpanjangan tahunan secara transparan.",
  },
  {
    q: "Apakah bisa meminta revisi tampilan sebelum website rilis?",
    a: "Bisa. Sebelum website ditayangkan ke domain utama, tim akan mengirimkan link preview agar Anda dapat memeriksa tata letak, warna, teks, maupun tombol WhatsApp dan mengajukan revisi sesuai kesepakatan awal.",
  },
  {
    q: "Apakah saya diajari cara mengubah atau memperbarui konten?",
    a: "Ya. Setelah website selesai dan online, tim memberikan panduan serta sesi pendampingan agar Anda atau admin internal mampu mengelola dan memperbarui konten website secara mandiri.",
  },
  {
    q: "Bagaimana alur pembayarannya?",
    a: "Pembayaran mengikuti alur resmi DigiLearn melalui transfer bank dengan melampirkan bukti transfer ke WhatsApp Admin (0812-9128-4040) untuk diverifikasi secara manual.",
  },
  {
    q: "Apakah ada garansi atau pendampingan setelah website online?",
    a: "Ya. Tim menyediakan garansi perbaikan bug teknis dan pendampingan pasca-tayang sesuai cakupan layanan yang disepakati bersama Admin.",
  },
];

export default function WebsiteShowcaseClient({
  businessName,
  whatsappNumber,
  enableToefl = true,
  enableExcelCourse = false,
}: WebsiteShowcaseClientProps) {
  const [activeSlide, setActiveSlide] = useState<1 | 2>(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewCategory, setPreviewCategory] =
    useState<WebsiteCategoryItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [showStickyPreviewBar, setShowStickyPreviewBar] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  const waNumber = resolvePembuatanWebsiteWhatsapp(whatsappNumber);

  useEffect(() => {
    if (!previewCategory) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewCategory(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewCategory]);

  function openCategoryPreview(cat: WebsiteCategoryItem) {
    setPreviewCategory(cat);
    setPreviewDevice("desktop");
    setShowStickyPreviewBar(false);
    window.setTimeout(() => {
      modalScrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
    }, 0);
  }

  function stepPreviewCategory(direction: -1 | 1) {
    if (!previewCategory) return;
    const idx = WEBSITE_CATEGORIES.findIndex((c) => c.id === previewCategory.id);
    if (idx === -1) return;
    const nextIdx =
      (idx + direction + WEBSITE_CATEGORIES.length) %
      WEBSITE_CATEGORIES.length;
    const nextCat = WEBSITE_CATEGORIES[nextIdx];
    setPreviewCategory(nextCat);
    setShowStickyPreviewBar(false);
    modalScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  const slideCategories = WEBSITE_CATEGORIES.filter(
    (item) => item.slide === activeSlide
  );

  const mainConsultWaUrl = buildWhatsAppUrl(
    waNumber,
    `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi gratis mengenai layanan Jasa Pembuatan Website. Mohon informasinya.`
  );

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) >= 40) {
      if (delta < 0 && activeSlide === 1) {
        setActiveSlide(2);
      } else if (delta > 0 && activeSlide === 2) {
        setActiveSlide(1);
      }
    }
    touchStartX.current = null;
  }

  return (
    <div className="overflow-x-hidden text-slate-900">
      {/* 1. HERO */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-slate-50/45 via-white/30 to-transparent">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="dl-fade-up lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-900">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Layanan Baru DigiLearn
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl sm:leading-[1.15] lg:text-[42px]">
                Website profesional untuk sekolah, lembaga, dan bisnis Anda —
                dibuat oleh tim yang membangun digilearn.id
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Hadirkan tampilan usaha atau institusi yang rapi, cepat diakses
                dari HP maupun laptop, serta siap membantu pengunjung langsung
                menghubungi admin Anda.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={mainConsultWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-6 py-3.5 text-sm font-bold text-amber-300 shadow-md transition hover:bg-slate-800 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-amber-300" />
                  Konsultasi Gratis via WhatsApp
                </a>
                <a
                  href="#portofolio-digilearn"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 sm:w-auto"
                >
                  Lihat Portofolio
                  <ArrowRight className="h-4 w-4 text-slate-500" />
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Identitas warna &amp; logo milik Anda
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Responsif di layar HP 360px+ &amp; desktop
                </span>
              </div>
            </div>

            <div
              className="dl-fade-up lg:col-span-6"
              style={{ animationDelay: "100ms" }}
            >
              <DigilearnHeroProofMockup />
            </div>
          </div>
        </div>
      </section>

      {/* 2. MASALAH -> SOLUSI */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Masalah Umum &amp; Solusi
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Kenapa Banyak Sekolah, Lembaga &amp; UMKM Tertahan di Pembuatan
              Website?
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PROBLEM_SOLUTIONS.map((item, idx) => (
            <ScrollReveal key={item.problemTitle} delay={idx * 75} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Kendala Umum
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {item.problemTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.problemDesc}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Solusi DigiLearn
                  </div>
                  <p className="mt-2 text-sm font-bold text-[#0F172A]">
                    {item.solutionTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.solutionDesc}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. JENIS WEBSITE — 12 KATEGORI, 2 SLIDE CAROUSEL (6 + 6) */}
      <section
        id="jenis-website"
        className="border-y border-slate-200/80 bg-slate-50/45 py-14 backdrop-blur-[1px] sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                12 Pilihan Kategori
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                Pilih Jenis Website Sesuai Bidang Anda
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Menampilkan kategori {activeSlide === 1 ? "1–6" : "7–12"} dari 12
                kategori. Geser slide di mobile atau gunakan tombol navigasi di
                bawah.
              </p>
            </div>

            {/* Top Carousel Slide Indicators */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSlide(1)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeSlide === 1
                    ? "bg-[#0F172A] text-amber-300 shadow-xs"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Slide 1 (1–6)
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide(2)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeSlide === 2
                    ? "bg-[#0F172A] text-amber-300 shadow-xs"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Slide 2 (7–12)
              </button>
            </div>
          </div>

          {/* Swipeable 6-Card Grid */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {slideCategories.map((cat) => {
              const catWaUrl = buildWhatsAppUrl(
                waNumber,
                `Halo Admin ${businessName} (0812-9128-4040), saya ingin berkonsultasi layanan Jasa Pembuatan Website dan memilih kategori: ${cat.name}. Mohon informasi detail & penawarannya.`
              );

              return (
                <article
                  key={cat.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openCategoryPreview(cat)}
                      aria-label={`Buka preview besar ${cat.name}`}
                      className="block w-full text-left transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#0F172A] focus:rounded-2xl"
                    >
                      <CategoryConceptMockup
                        variant={cat.mockupVariant}
                        title={cat.name}
                      />
                    </button>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-amber-700">
                        #{String(cat.order).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {cat.accentTag}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold tracking-tight text-[#0F172A]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      Untuk siapa:{" "}
                      <span className="font-normal text-slate-600">
                        {cat.targetAudience}
                      </span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {cat.summary}
                    </p>

                    <ul className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700">
                      {cat.coreFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openCategoryPreview(cat)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <a
                      href={catWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-slate-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Pilih Kategori Ini
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Carousel Controls (Prev / Dots / Next) */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveSlide(activeSlide === 1 ? 2 : 1)}
              aria-label="Slide sebelumnya"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              {([1, 2] as const).map((slideNum) => (
                <button
                  key={slideNum}
                  type="button"
                  onClick={() => setActiveSlide(slideNum)}
                  aria-label={`Tampilkan Slide ${slideNum}`}
                  className={`h-3 rounded-full transition-all ${
                    activeSlide === slideNum
                      ? "w-8 bg-[#0F172A]"
                      : "w-3 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSlide(activeSlide === 1 ? 2 : 1)}
              aria-label="Slide berikutnya"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. PORTOFOLIO — DIGILEARN.ID SEBAGAI STUDI KASUS UTAMA */}
      <section
        id="portofolio-digilearn"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-amber-50/40 p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              Studi Kasus Karya Nyata
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              digilearn.id — Dibangun Langsung oleh Tim Kami
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Anda tidak perlu menebak kualitas hasil kerja kami. Seluruh alur
              platform yang sedang Anda akses saat ini adalah portofolio hidup
              yang kami rancang, bangun, dan operasikan sendiri:
            </p>

            <ul className="mt-5 space-y-3 text-xs text-slate-700 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>TOEFL ITP® Prediction Test Online:</strong> Ujian 3
                  seksi ber-timer, 2x kesempatan ujian, E-Book 5 Bab, dan
                  penilaian otomatis.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Kursus Excel untuk Tes Kerja:</strong> Portal belajar 5
                  modul praktik lengkap pemeriksa file <code>.xlsx</code>{" "}
                  otomatis dan wajib testimoni sebelum cetak sertifikat.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  <strong>Pendaftaran, Pembayaran &amp; Token Akses:</strong>{" "}
                  Kode pendaftaran unik, token kriptografi, verifikasi transfer
                  manual oleh Admin di dashboard, dan menu Cek Status.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>
                  <strong>Verifikasi Sertifikat Digital:</strong> Pengecekan
                  keaslian sertifikat online cukup menggunakan 1 kode sertifikat.
                </span>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              {enableToefl && (
                <Link
                  href="/toefl"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  Lihat Halaman TOEFL <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {enableExcelCourse && (
                <Link
                  href="/kursus-excel"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  Lihat Kursus Excel <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              <Link
                href="/cek-sertifikat"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                Coba Cek Sertifikat <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DigilearnHeroProofMockup />
          </div>
        </div>
      </section>

      {/* 5. CARA KERJA 3 LANGKAH */}
      <section className="border-y border-slate-200/80 bg-slate-50/45 py-14 backdrop-blur-[1px] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
              Cara Kerja
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              3 Langkah Sederhana Sampai Website Anda Online
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {WORKFLOW_3_STEPS.map((w, idx) => (
              <ScrollReveal key={w.step} delay={idx * 75} className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F172A] font-mono text-sm font-black text-amber-300">
                    {w.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#0F172A]">
                    {w.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {w.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PAKET & HARGA (Tanpa Angka Harga / Tanpa Harga Coret) */}
      <section
        id="paket-website"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
            Pilihan Paket Layanan
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Sesuaikan Paket dengan Skala Kebutuhan Anda
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Penawaran biaya disepakati terbuka bersama Admin berdasarkan jumlah
            halaman, fitur khusus, dan kebutuhan domain Anda.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {WEBSITE_PACKAGES.map((pkg) => {
            const pkgWaUrl = buildWhatsAppUrl(
              waNumber,
              `Halo Admin ${businessName} (0812-9128-4040), saya ingin berkonsultasi layanan Jasa Pembuatan Website untuk paket: ${pkg.name}. Mohon info penawarannya.`
            );

            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition sm:p-7 ${
                  pkg.highlighted
                    ? "border-[#0F172A] bg-[#0F172A] text-white ring-2 ring-amber-400"
                    : "border-slate-200 bg-white text-slate-900"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        pkg.highlighted
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight">
                    {pkg.name}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed sm:text-sm ${
                      pkg.highlighted ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {pkg.description}
                  </p>

                  <div
                    className={`mt-5 rounded-2xl border px-4 py-3 text-xs font-extrabold sm:text-sm ${
                      pkg.highlighted
                        ? "border-amber-400/40 bg-white/10 text-amber-300"
                        : "border-slate-200 bg-slate-50 text-[#0F172A]"
                    }`}
                  >
                    {pkg.priceDisplay}
                  </div>

                  <ul
                    className={`mt-5 space-y-2.5 text-xs sm:text-sm ${
                      pkg.highlighted ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            pkg.highlighted
                              ? "text-amber-400"
                              : "text-emerald-600"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-2">
                  <a
                    href={pkgWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold transition sm:text-sm ${
                      pkg.highlighted
                        ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                        : "bg-[#0F172A] text-amber-300 hover:bg-slate-800"
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Konsultasi Paket Ini
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section
        id="faq-pembuatan-website"
        className="border-t border-slate-200/80 bg-slate-50/45 py-14 backdrop-blur-[1px] sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
              Pertanyaan Umum
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Hal yang Sering Ditanyakan Sebelum Membuat Website
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {WEBSITE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border transition ${
                    isOpen
                      ? "border-[#0F172A] bg-white ring-2 ring-amber-300/70 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-xs font-bold text-[#0F172A] sm:text-sm"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                        isOpen ? "rotate-180 text-[#0F172A]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CTA PENUTUP */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0F172A] p-7 text-center text-white shadow-lg sm:p-12">
          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-bold text-amber-300">
            Konsultasi Tanpa Komitmen Awal
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Siap Membangun Website Profesional Bersama Tim DigiLearn?
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            Diskusikan kebutuhan website sekolah, lembaga, UMKM, atau perusahaan
            Anda langsung dengan Admin WhatsApp{" "}
            <strong className="text-white">0812-9128-4040</strong>.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={mainConsultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              Konsultasi Gratis via WhatsApp
            </a>
            {enableToefl && (
              <Link
                href="/toefl"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/20 sm:w-auto"
              >
                TOEFL ITP Prediction Test
              </Link>
            )}
            {enableExcelCourse && (
              <Link
                href="/kursus-excel"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/20 sm:w-auto"
              >
                Kursus Excel untuk Tes Kerja
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* PREVIEW SHOT MODAL (Konsep halaman shot Dribbble dengan sticky sub-header) */}
      {previewCategory &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={modalScrollRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-preview-title"
            onScroll={(e) => {
              const st = e.currentTarget.scrollTop;
              setShowStickyPreviewBar(st > 105);
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewCategory(null);
            }}
            className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-xs sm:p-6"
          >
            <div className="mx-auto my-2 max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl">
              {/* Sub-header lengket saat preview di-scroll melewati judul */}
              {showStickyPreviewBar && (
                <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-xs backdrop-blur sm:px-8">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-amber-700">
                      #{String(previewCategory.order).padStart(2, "0")}
                    </span>
                    <span className="truncate text-sm font-extrabold text-[#0F172A]">
                      {previewCategory.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice("desktop")}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          previewDevice === "desktop"
                            ? "bg-white text-slate-950 shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        <Monitor className="h-3 w-3" /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDevice("mobile")}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          previewDevice === "mobile"
                            ? "bg-white text-slate-950 shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        <Smartphone className="h-3 w-3" /> Mobile
                      </button>
                    </div>

                    <a
                      href={buildWhatsAppUrl(
                        waNumber,
                        `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi Jasa Pembuatan Website dan memilih desain kategori: ${previewCategory.name} (tampilan yang sedang dilihat: ${
                          previewDevice === "desktop" ? "Desktop" : "Mobile"
                        }).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-slate-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Pilih Desain Ini
                    </a>

                    <button
                      type="button"
                      onClick={() => setPreviewCategory(null)}
                      aria-label="Tutup preview"
                      className="rounded-full border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Header Shot Utama */}
              <div className="border-b border-slate-100 px-5 py-5 sm:px-8 sm:py-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/digilearn-logo.jpg"
                        alt={businessName}
                        className="h-5 w-auto object-contain"
                      />
                      <span className="text-xs font-bold text-slate-600">
                        {businessName}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        Kategori #{String(previewCategory.order).padStart(2, "0")}
                      </span>
                    </div>

                    <h3
                      id="category-preview-title"
                      className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl"
                    >
                      {previewCategory.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {previewCategory.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        waNumber,
                        `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi Jasa Pembuatan Website dan memilih desain kategori: ${previewCategory.name} (tampilan yang sedang dilihat: ${
                          previewDevice === "desktop" ? "Desktop" : "Mobile"
                        }).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-amber-300 shadow-sm transition hover:bg-slate-800 sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Pilih Desain Ini
                    </a>
                    <button
                      type="button"
                      onClick={() => setPreviewCategory(null)}
                      aria-label="Tutup preview dan kembali ke carousel"
                      className="rounded-full border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Bar Kontrol Prev/Next Kategori + Switcher Desktop/Mobile */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepPreviewCategory(-1)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Kategori Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPreviewCategory(1)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Kategori Berikutnya
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("desktop")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                        previewDevice === "desktop"
                          ? "bg-white text-slate-950 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("mobile")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                        previewDevice === "mobile"
                          ? "bg-white text-slate-950 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" /> Mobile
                    </button>
                  </div>
                </div>
              </div>

              {/* Konten Preview Shot */}
              <div className="mx-auto max-w-4xl space-y-8 px-4 py-7 sm:px-8 sm:py-9">
                {/* Media Preview Besar Bersudut Membulat (Bisa Di-Scroll di Dalamnya) */}
                <div className="rounded-3xl border border-slate-200 bg-slate-100/90 p-3 sm:p-6">
                  <CategoryFullPagePreview
                    category={previewCategory}
                    deviceMode={previewDevice}
                  />
                </div>

                {/* Strip Palet Warna Desain */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Strip Palet Warna Konsep
                  </span>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
                    {previewCategory.paletteSwatches.map((sw) => (
                      <div
                        key={sw.label}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2"
                      >
                        <span
                          className="h-7 w-7 shrink-0 rounded-lg border border-black/10"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="min-w-0 leading-tight">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {sw.label}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {sw.hex}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deskripsi Mini Studi Kasus: Masalah -> Solusi -> Fitur -> CTA */}
                <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div>
                      <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                        Masalah di Bidang Ini
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {previewCategory.caseStudy.problem}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-4">
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        Solusi Desain DigiLearn
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {previewCategory.caseStudy.solution}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        Fitur Inti Disiapkan
                      </p>
                      <ul className="mt-3 space-y-2 text-xs text-slate-800">
                        {previewCategory.coreFeatures.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={buildWhatsAppUrl(
                        waNumber,
                        `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi Jasa Pembuatan Website dan memilih desain kategori: ${previewCategory.name} (tampilan yang sedang dilihat: ${
                          previewDevice === "desktop" ? "Desktop" : "Mobile"
                        }).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-slate-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Pilih Desain Ini
                    </a>
                  </div>
                </div>

                {/* Grid "Kategori Lainnya" */}
                <div className="border-t border-slate-200 pt-6">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-extrabold text-[#0F172A]">
                      Kategori Lainnya
                    </h4>
                    <button
                      type="button"
                      onClick={() => setPreviewCategory(null)}
                      className="text-xs font-bold text-brand-700 hover:text-brand-800"
                    >
                      Kembali ke Carousel 12 Kategori →
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    {previewCategory.relatedIds
                      .map((id) => WEBSITE_CATEGORIES.find((c) => c.id === id))
                      .filter(
                        (item): item is WebsiteCategoryItem => Boolean(item)
                      )
                      .map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => openCategoryPreview(rel)}
                          className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-slate-400 hover:shadow-sm"
                        >
                          <CategoryConceptMockup
                            variant={rel.mockupVariant}
                            title={rel.name}
                          />
                          <p className="mt-3 text-sm font-bold text-[#0F172A] group-hover:text-brand-700">
                            {rel.name}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                            {rel.targetAudience}
                          </p>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
