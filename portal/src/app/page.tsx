import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  LEARNING_MODES,
  TOEFL_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import { resolveFeatureFlags } from "@/lib/features";
import { getServicePromoPricing, resolvePromoConfig } from "@/lib/promo";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";
import { DigilearnHeroProofMockup } from "@/components/WebsiteCategoryMockup";
import { SITE_PROFILE } from "@/lib/site-profile";
import {
  RotatingPillarText,
  ScrollReveal,
  SpotlightCard,
  TechCapabilityMarquee,
} from "@/components/motion/MotionPrimitives";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Code2,
  CreditCard,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Layers,
  MessageCircle,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TOEFL ITP Prediction Test Online Rp89.999 | Digilearn",
  description:
    "Ikuti TOEFL ITP Prediction Test online dari PT. Digilearn Technology Indonesia untuk mahasiswa, pelamar kerja, dan persiapan tes resmi. Rp89.999, 2x kesempatan, E-Book 5 bab & sertifikat terverifikasi.",
};

const IT_DIVISIONS = [
  {
    icon: Code2,
    title: "Sistem Informasi & Web App Custom",
    description:
      "Aplikasi operasional khusus seperti portal akademik, HR/absensi, inventory, booking, dan dashboard eksekutif.",
  },
  {
    icon: Globe,
    title: "Portal Operasional & Manajemen Peran",
    description:
      "Dashboard admin terintegrasi dengan hak akses Admin, Staf, Pengajar, dan Peserta yang terpisah ketat.",
  },
  {
    icon: CreditCard,
    title: "Integrasi QRIS, Payment & REST API",
    description:
      "Otomasi verifikasi pembayaran, notifikasi email/WhatsApp, webhook, serta sinkronisasi antar sistem internal.",
  },
  {
    icon: Server,
    title: "Setup Server VPS, Docker & HTTPS",
    description:
      "Konfigurasi production-ready menggunakan Docker, Nginx reverse proxy, SSL TLS, database PostgreSQL, dan backup berkala.",
  },
];

export default async function HomePage() {
  const [setting, featuredCourses, packages] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.course.findMany({
      where: { isActive: true },
      include: { instructor: { select: { name: true } } },
      take: 4,
      orderBy: { createdAt: "asc" },
    }),
    prisma.lmsPackage.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    }),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const toeflPrice = TOEFL_PRICE_DEFAULT;
  const excelPrice = EXCEL_COURSE_PRICE_DEFAULT;
  const features = resolveFeatureFlags(setting);
  const promo = resolvePromoConfig(setting);
  const toeflPricing = getServicePromoPricing("TOEFL_PREDICTION", toeflPrice, promo);
  const excelPricing = getServicePromoPricing("EXCEL_COURSE", excelPrice, promo);

  const onlyToeflActive =
    features.enableToefl &&
    !features.enableWebsiteService &&
    !features.enableWebSolutions &&
    !features.enableLmsServices &&
    !features.enableOnlineClasses &&
    !features.enableExcelCourse;

  const consultUrl = buildWhatsAppUrl(
    whatsappNumber,
    onlyToeflActive
      ? `Halo Tim ${businessName}, saya ingin bertanya terkait pendaftaran atau token TOEFL ITP® Prediction.`
      : `Halo Tim ${businessName}, saya ingin konsultasi terkait layanan website, sistem IT, atau program pelatihan.`
  );

  const directoryItems = [
    ...(features.enableWebsiteService
      ? [
          {
            code: "01",
            href: "/pembuatan-website",
            title: "Jasa Pembuatan Website",
            desc: "12 kategori website untuk sekolah, lembaga, UMKM & bisnis — konsultasi gratis via WA.",
            badgeBg: "bg-[#0F172A] text-amber-300",
            cardCls:
              "border-amber-200 bg-amber-50/50 hover:border-[#0F172A] hover:bg-white",
            arrowCls: "text-[#0F172A]",
          },
        ]
      : []),
    ...(features.enableWebSolutions
      ? [
          {
            code: "02",
            href: "/solusi-it",
            title: "Sistem Informasi & Solusi IT",
            desc: "Aplikasi web operasional custom, integrasi API/pembayaran & server deployment.",
            badgeBg: "bg-slate-900 text-white",
            cardCls:
              "border-slate-200 bg-slate-50/70 hover:border-slate-900 hover:bg-white",
            arrowCls: "text-slate-400 group-hover:text-slate-900",
          },
        ]
      : []),
    ...(features.enableLmsServices
      ? [
          {
            code: "03",
            href: "/lms",
            title: "Infrastruktur & Sewa LMS Moodle",
            desc: "LMS terisolasi untuk sekolah, kampus, dan pelatihan korporasi.",
            badgeBg: "bg-brand-600 text-white",
            cardCls:
              "border-slate-200 bg-slate-50/70 hover:border-brand-500 hover:bg-white",
            arrowCls: "text-slate-400 group-hover:text-brand-600",
          },
        ]
      : []),
    ...(features.enableToefl
      ? [
          {
            code: onlyToeflActive ? "01" : "03",
            href: "/toefl",
            title: "TOEFL ITP Prediction Test",
            desc: toeflPricing.hasPromo
              ? `Promo ${toeflPricing.promoTheme || ""} (-${toeflPricing.discountPct}%) · Jadi ${formatRupiah(toeflPricing.finalPrice)} (normal ${formatRupiah(toeflPrice)}) · 2x kesempatan tes.`
              : `Biaya ${formatRupiah(toeflPrice)} · 2x kesempatan tes + sertifikat PDF terverifikasi.`,
            badgeBg: "bg-emerald-600 text-white",
            cardCls:
              "border-brand-200 bg-brand-50/50 hover:border-brand-500 hover:bg-white",
            arrowCls: "text-brand-600",
          },
        ]
      : []),
    ...(features.enableExcelCourse
      ? [
          {
            code: "04",
            href: "/kursus-excel",
            title: "Kursus Excel untuk Tes Kerja",
            desc: excelPricing.hasPromo
              ? `Promo ${excelPricing.promoTheme || ""} (-${excelPricing.discountPct}%) · Jadi ${formatRupiah(excelPricing.finalPrice)} (normal ${formatRupiah(excelPrice)}) · Akses seumur hidup.`
              : `Biaya ${formatRupiah(excelPrice)} · Akses seumur hidup, 6 file .xlsx & sertifikat terverifikasi.`,
            badgeBg: "bg-emerald-700 text-white",
            cardCls:
              "border-emerald-200 bg-emerald-50/50 hover:border-emerald-600 hover:bg-white",
            arrowCls: "text-emerald-700",
          },
        ]
      : []),
    ...(features.enableOnlineClasses
      ? [
          {
            code: "04",
            href: "/kelas",
            title: "Katalog Kelas Online",
            desc: "Pendampingan belajar interaktif 3 konsep fleksibel untuk siswa & mahasiswa.",
            badgeBg: "bg-purple-600 text-white",
            cardCls:
              "border-slate-200 bg-slate-50/70 hover:border-purple-500 hover:bg-white",
            arrowCls: "text-slate-400 group-hover:text-purple-600",
          },
        ]
      : []),
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50/75 via-white/70 to-white/75">
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div
                className="dl-hero-stagger inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/90 px-3.5 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm"
                style={{ animationDelay: "0ms" }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
                </span>
                <Building2 className="h-3.5 w-3.5" />
                <span>{businessName} · Digital + Learning + Technology</span>
              </div>

              {onlyToeflActive ? (
                <div className="dl-hero-stagger" style={{ animationDelay: "80ms" }}>
                  <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.14]">
                    Tes{" "}
                    <span className="bg-gradient-to-r from-brand-600 via-sky-600 to-brand-700 bg-clip-text text-transparent">
                      TOEFL ITP® Prediction
                    </span>{" "}
                    &amp; Sertifikat Digital Terverifikasi
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    Ujian simulasi online 3 seksi (140 soal, skala 310–677)
                    dengan <strong>2x kesempatan tes</strong>, bonus E-Book 5
                    Bab, dan sertifikat terverifikasi token untuk mahasiswa dan
                    pelamar kerja.
                  </p>
                </div>
              ) : (
                <div className="dl-hero-stagger" style={{ animationDelay: "80ms" }}>
                  <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.14]">
                    Solusi <RotatingPillarText /> Terpadu untuk Bisnis, Lembaga
                    &amp; Talenta
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    Platform pembelajaran &amp; sertifikasi mandiri{" "}
                    {businessName} — mulai dari{" "}
                    <strong>TOEFL ITP Prediction Test</strong>,{" "}
                    <strong>Kursus Excel untuk Tes Kerja</strong>, hingga{" "}
                    <strong>Jasa Pembuatan Website</strong>.
                  </p>
                </div>
              )}

              <div
                className="dl-hero-stagger mt-7 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "160ms" }}
              >
                {features.enableToefl && (
                  <Link
                    href="/toefl"
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:w-auto"
                  >
                    <Award className="h-4 w-4" />
                    TOEFL ITP Prediction Test ({formatRupiah(toeflPricing.finalPrice)})
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </Link>
                )}
                {features.enableExcelCourse && (
                  <Link
                    href="/kursus-excel"
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100 sm:w-auto"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                    Kursus Excel untuk Tes Kerja ({formatRupiah(excelPricing.finalPrice)})
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </Link>
                )}
                {features.enableToefl && (
                  <Link
                    href="/toefl?pack=quick-sim#paket-ujian"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950 transition hover:bg-amber-100 sm:w-auto"
                  >
                    <Sparkles className="h-4 w-4 text-amber-700" />
                    Simulasi Gratis (15 Soal)
                  </Link>
                )}
                {!onlyToeflActive && (
                  <Link
                    href="/kategori"
                    className="group inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 sm:w-auto"
                  >
                    Program &amp; Layanan
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </Link>
                )}
                {onlyToeflActive && (
                  <Link
                    href="/cek-sertifikat"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Cek Sertifikat
                  </Link>
                )}
              </div>

              <div
                className="dl-hero-stagger mt-9 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6"
                style={{ animationDelay: "240ms" }}
              >
                <div>
                  <p className="text-lg font-bold text-slate-900 sm:text-2xl">
                    {onlyToeflActive ? "3 Seksi" : `${directoryItems.length} Layanan`}
                  </p>
                  <p className="text-xs text-slate-500">
                    {onlyToeflActive
                      ? "Listening · Structure · Reading"
                      : "Aktif & siap digunakan"}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900 sm:text-2xl">
                    2x Kesempatan
                  </p>
                  <p className="text-xs text-slate-500">
                    Nilai tertinggi masuk sertifikat
                  </p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900 sm:text-2xl">
                    Terverifikasi
                  </p>
                  <p className="text-xs text-slate-500">
                    Nomor &amp; Token kriptografi
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Dynamic Directory Card */}
            <div
              className="dl-hero-stagger lg:col-span-5"
              style={{ animationDelay: "300ms" }}
            >
              <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-xl shadow-slate-200/70 backdrop-blur-sm transition-all duration-200 hover:border-brand-300">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {onlyToeflActive ? "Akses Cepat TOEFL" : "Direktori Layanan"}
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                      {onlyToeflActive
                        ? "Layanan Sertifikasi Aktif"
                        : "Pilih Kebutuhan Anda"}
                    </h2>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    PT. Digilearn
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {directoryItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-start justify-between gap-3 rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.cardCls}`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${item.badgeBg}`}
                        >
                          {item.code}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] ${item.arrowCls}`}
                      />
                    </Link>
                  ))}

                  {onlyToeflActive && (
                    <>
                      <Link
                        href="/toefl?tab=ebook"
                        className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-brand-500 hover:bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
                            02
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              E-Book Panduan Belajar 5 Bab (PDF)
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              Materi Listening, 12 Pola Structure, Reading &amp;
                              Kosakata (Preview gratis + full akses peserta).
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                      </Link>
                      <Link
                        href="/toefl#verifikasi"
                        className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-500 hover:bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                            03
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              Verifikasi Sertifikat Digital HRD
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              Validasi keaslian nomor sertifikat &amp; token
                              verifikasi peserta secara online.
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                      </Link>
                    </>
                  )}

                  {directoryItems.length === 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                      Seluruh menu layanan saat ini sedang dalam pemeliharaan.
                      Silakan hubungi admin melalui WhatsApp untuk bantuan.
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
                  <span>Sudah mendaftar program?</span>
                  <Link
                    href="/cek-pendaftaran"
                    className="font-semibold text-white underline decoration-brand-400 underline-offset-4 hover:text-brand-200"
                  >
                    Cek Status →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TechCapabilityMarquee onlyToefl={onlyToeflActive} />

      {/* 2B. Divisi 1 — Sistem Informasi & Solusi IT Custom */}
      {features.enableWebSolutions && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Engineering &amp; IT Solutions
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Sistem Informasi, Integrasi API &amp; Solusi IT Custom
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Kami membantu bisnis, startup, dan institusi membangun aplikasi
                operasional custom yang aman, cepat, dan siap scale-up.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/solusi-it"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Detail Layanan &amp; Alur Kerja
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4" />
                Konsultasi WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {IT_DIVISIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={idx * 75} className="h-full">
                  <SpotlightCard className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-brand-300">
                    <div className="inline-flex rounded-xl bg-slate-100 p-3 text-slate-900 transition group-hover:bg-brand-50 group-hover:text-brand-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Divisi 2 — Layanan LMS Lembaga */}
      {features.enableLmsServices && (
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  EdTech Infrastructure
                </span>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Instalasi &amp; Sewa LMS Berbasis Moodle
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Setiap sekolah, kampus, atau lembaga pelatihan mendapatkan
                  lingkungan Moodle terisolasi (database, penyimpanan media, dan
                  domain sendiri) agar data akademik dan privasi peserta terjaga.
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Arsitektur Docker + PostgreSQL + HTTPS siap produksi
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Custom tema &amp; logo resmi lembaga Anda</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Backup harian terenkripsi &amp; verifikasi restore berkala
                    </span>
                  </li>
                </ul>

                <Link
                  href="/lms"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  Ajukan Demo / Lihat Paket Lengkap
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  {packages.map((pkg, idx) => {
                    const serviceModelLabel =
                      pkg.serviceModel === "INSTALL_PROJECT"
                        ? "Instalasi Proyek"
                        : pkg.serviceModel === "RENT_MONTHLY"
                          ? "Sewa Bulanan"
                          : "Sewa Tahunan";
                    let topFeatures: string[] = [];
                    try {
                      const parsed = JSON.parse(pkg.features);
                      if (Array.isArray(parsed)) {
                        topFeatures = parsed.slice(0, 2).map(String);
                      }
                    } catch {
                      topFeatures = [];
                    }
                    return (
                      <ScrollReveal
                        key={pkg.id}
                        delay={idx * 80}
                        className="h-full"
                      >
                        <SpotlightCard
                          glowColor="rgba(16, 185, 129, 0.10)"
                          className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-300"
                        >
                          <div className="flex h-full flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-md bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                                  {serviceModelLabel}
                                </span>
                                <Server className="h-4 w-4 text-slate-400 transition group-hover:text-brand-600" />
                              </div>
                              <h3 className="mt-3 text-base font-bold text-slate-900">
                                {pkg.name}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                Kapasitas hingga {pkg.maxUsers} pengguna aktif
                              </p>
                              {topFeatures.length > 0 && (
                                <ul className="mt-2.5 space-y-1 text-xs text-slate-600">
                                  {topFeatures.map((feat) => (
                                    <li key={feat} className="line-clamp-1">
                                      • {feat}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="text-base font-bold text-brand-700">
                                {formatRupiah(pkg.price)}
                              </span>
                              <Link
                                href="/lms"
                                className="text-xs font-semibold text-slate-700 hover:text-brand-700"
                              >
                                Ajukan →
                              </Link>
                            </div>
                          </div>
                        </SpotlightCard>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. TOEFL Prediction, Kursus Excel, Pembuatan Website & Kelas Online */}
      {(features.enableToefl ||
        features.enableExcelCourse ||
        features.enableWebsiteService ||
        features.enableOnlineClasses) && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {features.enableToefl && (
            <div className="overflow-hidden rounded-3xl border border-brand-200 bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 p-6 text-white shadow-lg sm:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    English Assessment &amp; Certification
                  </div>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    TOEFL ITP® Prediction Test — {businessName}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
                    Ujian simulasi 3 seksi lengkap (Listening, Structure &amp;
                    Written Expression, Reading) dengan konversi skor 310–677.
                    Peserta mendapatkan{" "}
                    <strong>2x kesempatan mengerjakan</strong> dan nilai
                    tertinggi otomatis tercatat di sertifikat PDF terverifikasi{" "}
                    {businessName}.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-200">
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2">
                      <span className="mr-2 text-[11px] text-slate-300">Biaya Program:</span>
                      <AnimatedPromoPrice pricing={toeflPricing} dark size="sm" />
                    </div>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      Bonus: E-Book 5 Bab (PDF)
                    </span>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      Pembayaran Transfer BCA (QRIS dalam proses)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                  <Link
                    href="/toefl"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 lg:w-auto"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Mulai / Daftar TOEFL ({formatRupiah(toeflPricing.finalPrice)})
                  </Link>
                  <Link
                    href="/toefl?tab=ebook"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 lg:w-auto"
                  >
                    <BookOpen className="h-4 w-4" />
                    Baca E-Book Materi Belajar
                  </Link>
                  <Link
                    href="/cek-sertifikat"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 lg:w-auto"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Verifikasi Sertifikat Digital
                  </Link>
                </div>
              </div>
            </div>
          )}

          {features.enableExcelCourse && (
            <div
              className={`${
                features.enableToefl ? "mt-8" : ""
              } overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-6 text-white shadow-lg sm:p-10`}
            >
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Excel for Work &amp; Job Test Preparation
                  </div>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    Kursus Excel untuk Tes Kerja — {businessName}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
                    Siap menghadapi tes praktik Excel Admin, HR, dan Finance.
                    Pelajari 5 modul terstruktur mulai dari Data Cleaning,
                    VLOOKUP/XLOOKUP, SUMIFS, PivotTable Dashboard, hingga studi
                    kasus gaji &amp; stok gudang dengan pemeriksa file{" "}
                    <code>.xlsx</code> otomatis tanpa batas waktu.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-200">
                    <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2">
                      <span className="mr-2 text-[11px] text-slate-300">Biaya Program:</span>
                      <AnimatedPromoPrice pricing={excelPricing} dark size="sm" />
                    </div>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      Akses Seumur Hidup + 6 File .xlsx
                    </span>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      Bonus 3 Template + 50 Rumus + Sertifikat PDF
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                  <Link
                    href="/daftar?serviceType=EXCEL_COURSE"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 lg:w-auto"
                  >
                    <GraduationCap className="h-4 w-4" />
                    Daftar Kursus Excel ({formatRupiah(excelPricing.finalPrice)})
                  </Link>
                  <Link
                    href="/kursus-excel"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 lg:w-auto"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Detail Kurikulum &amp; Modul Gratis
                  </Link>
                  <Link
                    href="/kursus-excel/materi"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 lg:w-auto"
                  >
                    Masuk Portal Materi Peserta
                  </Link>
                </div>
              </div>
            </div>
          )}

          {features.enableWebsiteService && (
            <div
              className={`${
                features.enableToefl || features.enableExcelCourse ? "mt-8" : ""
              } overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-[#0F172A] via-[#132247] to-[#0F172A] p-6 text-white shadow-lg sm:p-10`}
            >
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                    <Globe className="h-3.5 w-3.5" />
                    Layanan Baru DigiLearn · Web Development
                  </div>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    Jasa Pembuatan Website Sekolah, Lembaga &amp; Bisnis — {businessName}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
                    Dibangun langsung oleh tim yang mengembangkan{" "}
                    <strong>digilearn.id</strong>. Tersedia 12 kategori mulai
                    Landing Page Promosi, Company Profile, Website Sekolah, LMS,
                    UMKM, Toko Online, hingga Klinik — didampingi hingga website
                    online.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-200">
                    <span className="rounded-lg border border-amber-400/35 bg-amber-400/15 px-3 py-1.5 font-bold text-amber-200">
                      Penawaran via Konsultasi Admin
                    </span>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      12 Pilihan Kategori · Mobile-First
                    </span>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                      Portofolio Nyata: digilearn.id
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                  <Link
                    href="/pembuatan-website"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 lg:w-auto"
                  >
                    <Globe className="h-4 w-4" />
                    Lihat Jasa Pembuatan Website
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber && whatsappNumber !== "6280000000000"
                        ? whatsappNumber
                        : "6281291284040",
                      `Halo Admin ${businessName} (0812-9128-4040), saya ingin konsultasi gratis layanan Jasa Pembuatan Website.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 lg:w-auto"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Konsultasi Gratis via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}

          {features.enableOnlineClasses && (
            <>
              <div className={features.enableToefl ? "mt-14" : ""}>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                      Katalog Kelas Online Pilihan
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Tersedia dengan 3 konsep pembelajaran fleksibel: Belajar
                      Mandiri, Mix Tatap Maya, dan Full Tatap Maya.
                    </p>
                  </div>
                  <Link
                    href="/kelas"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Lihat Semua Kelas <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {featuredCourses.map((course, idx) => {
                    const mode =
                      LEARNING_MODES[
                        course.learningMode as keyof typeof LEARNING_MODES
                      ] || LEARNING_MODES.MIX_TATAP_MAYA;
                    return (
                      <ScrollReveal
                        key={course.id}
                        delay={idx * 75}
                        className="h-full"
                      >
                        <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-300">
                          <div className="flex h-full flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                  {course.category}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {course.audience}
                                </span>
                              </div>
                              <h3 className="mt-3 text-base font-bold text-slate-900">
                                {course.title}
                              </h3>
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                                {course.description}
                              </p>
                            </div>

                            <div className="mt-4 border-t border-slate-100 pt-3">
                              <div className="flex items-center justify-between text-xs text-slate-500">
                                <span>
                                  Pengajar:{" "}
                                  {course.instructor?.name || "Tim Pengajar"}
                                </span>
                                <span>{mode.label}</span>
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <div>
                                  <span className="text-base font-bold text-brand-700">
                                    {formatRupiah(course.priceSingle)}
                                  </span>
                                  <p className="text-[11px] text-slate-500">
                                    Paket: {formatRupiah(course.pricePackage)}
                                  </p>
                                </div>
                                <Link
                                  href={`/daftar?courseId=${course.id}`}
                                  className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                                >
                                  Daftar
                                </Link>
                              </div>
                            </div>
                          </div>
                        </SpotlightCard>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>

              <div className="mt-12 grid gap-4 sm:grid-cols-3">
                {Object.entries(LEARNING_MODES).map(([key, item], idx) => (
                  <ScrollReveal key={key} delay={idx * 75} className="h-full">
                    <div className="h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white hover:shadow-sm">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-brand-600" />
                        <span
                          className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${item.badgeColor}`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm font-bold text-slate-900">
                        {item.wayOfLearning} · {item.priceTier}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.materials} · {item.mentoring} ({item.audienceFit}).
                      </p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* 5. Bukti Nyata Platform & Verifikasi Sertifikat */}
      <section className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Bukti Nyata Sistem Berjalan
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Coba Gratis &amp; Cek Keasliannya Sebelum Mendaftar
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Tidak perlu menebak isi platformnya. Anda bisa mencoba langsung
                  simulasi soal gratis, mengunduh file latihan Excel pertama,
                  dan menguji sistem verifikasi sertifikat di halaman resmi{" "}
                  <strong>digilearn.id</strong>.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {features.enableToefl && (
                    <Link
                      href="/toefl?pack=quick-sim#paket-ujian"
                      className="group inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700"
                    >
                      Coba Simulasi TOEFL Gratis
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
                    </Link>
                  )}
                  {features.enableExcelCourse && (
                    <a
                      href="/api/excel/download?file=modul-1-data-cleaning.xlsx"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                      Unduh Modul 1 Excel Gratis (.xlsx)
                    </a>
                  )}
                  <Link
                    href="/cek-sertifikat"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Cek Sertifikat Online
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <DigilearnHeroProofMockup />
              </div>
            </div>
          </ScrollReveal>

          <div
            className={`grid gap-8 ${
              features.enableToefl
                ? "lg:grid-cols-2"
                : "mx-auto max-w-3xl grid-cols-1"
            }`}
          >
          {features.enableToefl && (
            <ScrollReveal>
              <div className="h-full rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-lg sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Transparansi &amp; Keaslian Sertifikat
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    Verifikasi Online
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-bold">
                  Sistem Verifikasi Sertifikat Digital
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Setiap sertifikat TOEFL ITP® Prediction yang diterbitkan oleh{" "}
                  {businessName} dilengkapi Nomor Sertifikat unik dan Token
                  Kriptografi (serta Verification Link otomatis) sehingga HRD
                  atau instansi dapat mengecek keaslian nama dan skor peserta
                  secara langsung.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/cek-sertifikat"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Cek Verifikasi Sertifikat
                  </Link>
                  <Link
                    href="/cek-pendaftaran"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                  >
                    Cek Status Pendaftaran
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal delay={100}>
            <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Kepatuhan &amp; Perlindungan Data
              </span>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Komitmen Profesionalisme Layanan
              </h2>
              <div className="mt-5 space-y-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-950">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <span>
                    <strong>Batas Layanan Akademik:</strong> Seluruh program
                    asesmen dan pendampingan belajar terstandar, bukan layanan
                    joki tugas atau ujian.
                  </span>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-950">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <span>
                    <strong>Perlindungan Data Pribadi:</strong> Data peserta di
                    bawah umur wajib disertai persetujuan orang tua/wali sesuai
                    ketentuan perlindungan data pribadi Indonesia.
                  </span>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-slate-700">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <span>
                    <strong>Disclaimer TOEFL Prediction:</strong>{" "}
                    {SITE_PROFILE.nonEtsDisclaimerText}
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
        </div>
      </section>
    </div>
  );
}
