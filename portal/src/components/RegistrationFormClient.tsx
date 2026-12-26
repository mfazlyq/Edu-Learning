"use client";

import { useState } from "react";
import Link from "next/link";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  LEARNING_MODES,
  SERVICE_TYPE_LABELS,
  TOEFL_PRICE_DEFAULT,
  formatRupiah,
} from "@/lib/constants";
import { Check, CheckCircle2, Copy, KeyRound, ShieldAlert, X } from "lucide-react";
import {
  formatPromoBadgeLabel,
  getServicePromoPricing,
  type PromoConfig,
} from "@/lib/promo";
import PaymentInstructionCard, {
  type PublicPaymentInfo,
} from "@/components/PaymentInstructionCard";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";

interface CourseOption {
  id: string;
  title: string;
  category: string;
  priceSingle: number;
  pricePackage: number;
  learningMode: string;
}

interface Props {
  courses: CourseOption[];
  paymentInfo: PublicPaymentInfo;
  initialCourseId?: string;
  initialServiceType?: string;
  initialRef?: string;
  allowClasses?: boolean;
  allowToefl?: boolean;
  allowExcel?: boolean;
  promo?: PromoConfig;
}

export default function RegistrationFormClient({
  courses,
  paymentInfo,
  initialCourseId,
  initialServiceType,
  initialRef,
  allowClasses = true,
  allowToefl = true,
  allowExcel = false,
  promo,
}: Props) {
  const defaultServiceType = (() => {
    if (initialServiceType === "EXCEL_COURSE" && allowExcel) {
      return "EXCEL_COURSE";
    }
    if (initialServiceType === "TOEFL_PREDICTION" && allowToefl) {
      return "TOEFL_PREDICTION";
    }
    if (
      initialServiceType &&
      initialServiceType !== "TOEFL_PREDICTION" &&
      initialServiceType !== "EXCEL_COURSE" &&
      allowClasses
    ) {
      return initialServiceType;
    }
    if (!allowClasses && allowToefl) {
      return "TOEFL_PREDICTION";
    }
    if (!allowClasses && allowExcel) {
      return "EXCEL_COURSE";
    }
    return "FREE_TRIAL";
  })();

  const [serviceType, setServiceType] = useState(defaultServiceType);
  const [courseId, setCourseId] = useState(
    initialCourseId || courses[0]?.id || ""
  );
  const [requestedTopic, setRequestedTopic] = useState("");
  const [preferredMode, setPreferredMode] = useState("MIX_TATAP_MAYA");

  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantRole, setApplicantRole] = useState("Mahasiswa");

  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);

  const [antiJokiAgreed, setAntiJokiAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [referralCodeUsed, setReferralCodeUsed] = useState(initialRef || "");

  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [paymentProofNote, setPaymentProofNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [copiedCredentials, setCopiedCredentials] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    registrationCode: string;
    lookupToken: string;
    amountDue: number;
    paymentStatus: string;
    applicantName: string;
    serviceType: string;
  } | null>(null);

  const selectedCourse = courses.find((c) => c.id === courseId);

  const effectivePromo: PromoConfig = promo ?? {
    isActive: false,
    discountPct: 0,
    theme: "",
    target: "ALL",
  };
  const toeflPricing = getServicePromoPricing(
    "TOEFL_PREDICTION",
    TOEFL_PRICE_DEFAULT,
    effectivePromo
  );
  const excelPricing = getServicePromoPricing(
    "EXCEL_COURSE",
    EXCEL_COURSE_PRICE_DEFAULT,
    effectivePromo
  );

  let rawEstimatedPrice = 0;
  if (serviceType === "FREE_TRIAL") {
    rawEstimatedPrice = 0;
  } else if (serviceType === "TOEFL_PREDICTION") {
    rawEstimatedPrice = TOEFL_PRICE_DEFAULT;
  } else if (serviceType === "EXCEL_COURSE") {
    rawEstimatedPrice = EXCEL_COURSE_PRICE_DEFAULT;
  } else if (serviceType === "CLASS_PACKAGE") {
    rawEstimatedPrice = selectedCourse?.pricePackage ?? 390000;
  } else if (serviceType === "CUSTOM_REQUEST") {
    rawEstimatedPrice = 150000;
  } else {
    rawEstimatedPrice = selectedCourse?.priceSingle ?? 120000;
  }

  const activePricing = getServicePromoPricing(
    serviceType,
    rawEstimatedPrice,
    effectivePromo
  );
  const estimatedPrice = activePricing.finalPrice;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          courseId:
            serviceType === "TOEFL_PREDICTION" ||
            serviceType === "EXCEL_COURSE" ||
            serviceType === "CUSTOM_REQUEST"
              ? null
              : courseId,
          requestedTopic:
            serviceType === "CUSTOM_REQUEST" ? requestedTopic : null,
          preferredMode:
            serviceType === "TOEFL_PREDICTION" || serviceType === "EXCEL_COURSE"
              ? "FULL_SELF_STUDY"
              : preferredMode,
          applicantName,
          applicantEmail,
          applicantPhone,
          applicantRole,
          isMinor,
          guardianName: isMinor ? guardianName : null,
          guardianPhone: isMinor ? guardianPhone : null,
          guardianConsent: isMinor ? guardianConsent : false,
          antiJokiAgreed,
          privacyAgreed,
          referralCodeUsed: referralCodeUsed.trim() || null,
          paymentMethod: estimatedPrice === 0 ? "FREE_TRIAL" : paymentMethod,
          paymentProofNote: paymentProofNote.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pendaftaran.");
      } else {
        setCreatedResult({
          registrationCode: data.enrollment.registrationCode,
          lookupToken: data.lookupToken,
          amountDue: data.enrollment.amountDue,
          paymentStatus: data.enrollment.paymentStatus,
          applicantName: data.enrollment.applicantName,
          serviceType: data.enrollment.serviceType,
        });
        setShowCredentialsModal(true);
        setCopiedCredentials(false);
      }
    } catch {
      setError("Koneksi bermasalah. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCredentials() {
    if (!createdResult) return;
    const serviceName =
      SERVICE_TYPE_LABELS[createdResult.serviceType] || createdResult.serviceType;
    const textToCopy = [
      `Program: ${serviceName}`,
      `Kode Pendaftaran: ${createdResult.registrationCode}`,
      `Token Akses: ${createdResult.lookupToken}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = textToCopy;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedCredentials(true);
    window.setTimeout(() => setCopiedCredentials(false), 2500);
  }

  if (createdResult) {
    return (
      <>
        {showCredentialsModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-credentials-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7">
              <button
                type="button"
                onClick={() => setShowCredentialsModal(false)}
                aria-label="Tutup pop-up"
                className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2.5 text-emerald-700">
                <CheckCircle2 className="h-7 w-7 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Pendaftaran Berhasil Disimpan
                  </span>
                  <h2
                    id="popup-credentials-title"
                    className="text-lg font-extrabold text-slate-900 sm:text-xl"
                  >
                    Simpan Kode &amp; Token Akses Anda
                  </h2>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <strong className="block text-amber-900">
                  WAJIB DISIMPAN / DI-SCREENSHOT (SS)!
                </strong>
                <p>
                  Simpan atau screenshot Kode Pendaftaran dan Token Akses ini
                  sekarang (tidak ditampilkan ulang setelah halaman ditutup).
                </p>
                <p>
                  Setelah Anda melakukan transfer dan melampirkan bukti
                  pembayaran ke Admin, Admin akan melakukan verifikasi. Jika
                  status sudah terverifikasi, Anda dapat membuka menu{" "}
                  <strong>Cek Status</strong> dengan Kode &amp; Token ini untuk
                  langsung melanjutkan ke{" "}
                  {createdResult.serviceType === "EXCEL_COURSE"
                    ? "Portal Materi Kursus Excel"
                    : createdResult.serviceType === "TOEFL_PREDICTION"
                      ? "ujian TOEFL Anda"
                      : "course / tes Anda"}
                  .
                </p>
              </div>

              <div className="mt-4 space-y-3 rounded-2xl bg-slate-900 p-4 text-white">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Kode Pendaftaran
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold tracking-wide text-white">
                    {createdResult.registrationCode}
                  </p>
                </div>
                <div className="border-t border-slate-700 pt-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-amber-300">
                    <KeyRound className="h-3.5 w-3.5" />
                    Token Akses Rahasia
                  </p>
                  <p className="mt-0.5 break-all font-mono text-xs text-slate-100">
                    {createdResult.lookupToken}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 sm:text-sm"
                >
                  {copiedCredentials ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-300" />
                      Tersalin (Kode &amp; Token)
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Salin Kode &amp; Token Sekaligus
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCredentialsModal(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
                >
                  Tutup &amp; Lihat Pembayaran
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-8 w-8 shrink-0" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Pendaftaran Berhasil Disimpan!
              </h2>
              <p className="text-sm text-slate-600">
                {createdResult.serviceType === "EXCEL_COURSE"
                  ? "Simpan atau screenshot kode pendaftaran dan token akses rahasia Anda untuk mengecek status pembayaran dan membuka Portal Materi Kursus Excel setelah konfirmasi ke Admin."
                  : "Simpan atau screenshot kode pendaftaran dan token akses rahasia Anda untuk mengecek status, konfirmasi pembayaran ke Admin, dan membuka akses program."}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 rounded-xl bg-slate-900 p-5 text-white">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Kode Pendaftaran Anda
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wide">
                  {createdResult.registrationCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
              >
                {copiedCredentials ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    Kode &amp; Token Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Kode &amp; Token
                  </>
                )}
              </button>
            </div>
            <div className="border-t border-slate-700 pt-3">
              <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-amber-300">
                <KeyRound className="h-3.5 w-3.5" /> Token Akses Rahasia (Wajib disimpan / di-SS, tidak ditampilkan ulang)
              </p>
              <p className="mt-1 break-all font-mono text-xs text-slate-100">
                {createdResult.lookupToken}
              </p>
            </div>
            <p className="text-xs text-slate-300">
              Total Tagihan:{" "}
              <strong className="text-white">
                {createdResult.amountDue === 0
                  ? "GRATIS (Kelas Percobaan)"
                  : formatRupiah(createdResult.amountDue)}
              </strong>
            </p>
          </div>

        {createdResult.amountDue > 0 && (
          <div className="mt-6">
            <PaymentInstructionCard
              paymentInfo={paymentInfo}
              amountDue={createdResult.amountDue}
              registrationCode={createdResult.registrationCode}
              applicantName={createdResult.applicantName}
              serviceLabel={
                SERVICE_TYPE_LABELS[createdResult.serviceType] ||
                createdResult.serviceType
              }
            />
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {createdResult.serviceType === "TOEFL_PREDICTION" && (
            <Link
              href={`/toefl?regCode=${encodeURIComponent(
                createdResult.registrationCode
              )}&regToken=${encodeURIComponent(createdResult.lookupToken)}`}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Masuk Ujian TOEFL (Setelah Verifikasi)
            </Link>
          )}
          {createdResult.serviceType === "EXCEL_COURSE" && (
            <Link
              href={`/kursus-excel/materi?code=${encodeURIComponent(
                createdResult.registrationCode
              )}&token=${encodeURIComponent(createdResult.lookupToken)}`}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Masuk Portal Materi Excel (Setelah Verifikasi)
            </Link>
          )}
          <Link
            href={`/cek-pendaftaran?code=${encodeURIComponent(
              createdResult.registrationCode
            )}&token=${encodeURIComponent(createdResult.lookupToken)}`}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Cek Status / Kirim Bukti Bayar
          </Link>
        </div>
        </div>
      </>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 1. Jenis Layanan */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            1. Pilih Pelatihan &amp; Konsep Belajar
          </h2>
          {estimatedPrice === 0 ? (
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-extrabold text-brand-700">
              Tagihan: GRATIS
            </span>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50/80 px-3 py-1.5">
              <span className="text-xs font-bold text-brand-800">Tagihan:</span>
              <AnimatedPromoPrice pricing={activePricing} size="sm" />
            </div>
          )}
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pilihan Pelatihan / Layanan
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              {allowToefl && (
                <option value="TOEFL_PREDICTION">
                  TOEFL ITP® Prediction Test — {formatRupiah(toeflPricing.finalPrice)}
                  {toeflPricing.hasPromo
                    ? ` (Normal ${formatRupiah(toeflPricing.basePrice)} · ${formatPromoBadgeLabel(
                        toeflPricing.promoTheme,
                        toeflPricing.discountPct
                      )})`
                    : ""}
                </option>
              )}
              {allowExcel && (
                <option value="EXCEL_COURSE">
                  Kursus Excel untuk Tes Kerja —{" "}
                  {formatRupiah(excelPricing.finalPrice)}
                  {excelPricing.hasPromo
                    ? ` (Normal ${formatRupiah(excelPricing.basePrice)} · ${formatPromoBadgeLabel(
                        excelPricing.promoTheme,
                        excelPricing.discountPct
                      )})`
                    : ""}
                </option>
              )}
              {allowClasses && (
                <>
                  <option value="FREE_TRIAL">
                    Kelas Percobaan Gratis (Rp 0)
                  </option>
                  <option value="CLASS_SINGLE">
                    Kelas Online — Per Kelas
                  </option>
                  <option value="CLASS_PACKAGE">
                    Kelas Online — Paket Hemat
                  </option>
                  <option value="CUSTOM_REQUEST">
                    Request Topik / Mata Kuliah Khusus
                  </option>
                </>
              )}
            </select>
          </div>

          {serviceType !== "TOEFL_PREDICTION" &&
            serviceType !== "EXCEL_COURSE" &&
            serviceType !== "CUSTOM_REQUEST" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih Kelas
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.category}] {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

          {serviceType === "CUSTOM_REQUEST" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Topik / Materi yang Diinginkan
              </label>
              <input
                type="text"
                required
                maxLength={250}
                placeholder="Contoh: Basis Data Lanjut / Akuntansi Biaya"
                value={requestedTopic}
                onChange={(e) => setRequestedTopic(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {serviceType !== "TOEFL_PREDICTION" &&
          serviceType !== "EXCEL_COURSE" && (
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700">
              Pilihan Konsep Belajar
            </label>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {Object.values(LEARNING_MODES).map((mode) => (
                <button
                  type="button"
                  key={mode.code}
                  onClick={() => setPreferredMode(mode.code)}
                  className={`rounded-xl border p-3 text-left transition ${
                    preferredMode === mode.code
                      ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">
                    {mode.label}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {mode.wayOfLearning} · {mode.priceTier}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Data Peserta */}
      <div className="border-t border-slate-100 pt-6">
        <h2 className="text-base font-bold text-slate-900">
          2. Data Peserta (Dikumpulkan Seperlunya)
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Nama peserta"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Status Peserta
            </label>
            <select
              value={applicantRole}
              onChange={(e) => setApplicantRole(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="Siswa">Siswa (SMP / SMA / SMK)</option>
              <option value="Mahasiswa">Mahasiswa</option>
              <option value="Umum">Umum</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email Aktif
            </label>
            <input
              type="email"
              required
              maxLength={160}
              value={applicantEmail}
              onChange={(e) => setApplicantEmail(e.target.value)}
              placeholder="email@contoh.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={applicantPhone}
              onChange={(e) => setApplicantPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            Peserta berusia di bawah 18 tahun (butuh persetujuan orang tua/wali)
          </label>

          {isMinor && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Orang Tua / Wali
                </label>
                <input
                  type="text"
                  required={isMinor}
                  maxLength={120}
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  WhatsApp Orang Tua / Wali
                </label>
                <input
                  type="text"
                  required={isMinor}
                  maxLength={20}
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <label className="col-span-full flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  required={isMinor}
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300"
                />
                Orang tua/wali menyetujui keikutsertaan peserta dan pengelolaan
                data belajar seperlunya.
              </label>
            </div>
          )}
        </div>
      </div>

      {/* 3. Referral & Pembayaran */}
      <div className="border-t border-slate-100 pt-6">
        <h2 className="text-base font-bold text-slate-900">
          3. Kode Referral & Pembayaran
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Kode Referral (Opsional)
            </label>
            <input
              type="text"
              maxLength={32}
              value={referralCodeUsed}
              onChange={(e) => setReferralCodeUsed(e.target.value)}
              placeholder="Contoh: PROMO10"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="text-xs text-slate-500">Estimasi Biaya</span>
            {estimatedPrice === 0 ? (
              <p className="text-xl font-extrabold text-brand-700">GRATIS</p>
            ) : (
              <div className="mt-1">
                <AnimatedPromoPrice pricing={activePricing} size="lg" />
              </div>
            )}
          </div>
        </div>

        {estimatedPrice > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Metode Pembayaran (Verifikasi Manual)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="TRANSFER">
                  Transfer Bank ({paymentInfo.bankName} -{" "}
                  {paymentInfo.bankAccountNumber})
                </option>
                {Boolean(paymentInfo.qrisPayload?.trim()) && (
                  <option value="QRIS">QRIS ({paymentInfo.qrisLabel})</option>
                )}
              </select>
              {!paymentInfo.qrisPayload?.trim() && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-amber-800">
                  Info: QRIS BCA masih dalam proses pengajuan merchant. Saat
                  ini pembayaran dilakukan via Transfer Bank atau langsung
                  melalui Admin dengan melampirkan bukti transfer.
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Catatan Bukti Bayar (Bisa diisi nanti)
              </label>
              <input
                type="text"
                maxLength={300}
                value={paymentProofNote}
                onChange={(e) => setPaymentProofNote(e.target.value)}
                placeholder="Misal: Transfer a.n. Nama Pengirim"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Persetujuan Kepatuhan */}
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-bold text-amber-900">
          <ShieldAlert className="h-4 w-4" />
          Komitmen Layanan & Perlindungan Data
        </div>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={antiJokiAgreed}
            onChange={(e) => setAntiJokiAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-amber-400"
          />
          <span>
            Saya memahami bahwa seluruh kelas adalah{" "}
            <strong>pendampingan belajar, bukan joki tugas atau ujian</strong>.
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={privacyAgreed}
            onChange={(e) => setPrivacyAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-amber-400"
          />
          <span>
            Saya telah membaca dan menyetujui{" "}
            <Link
              href="/syarat-ketentuan"
              target="_blank"
              className="font-semibold text-brand-700 underline hover:text-brand-800"
            >
              Syarat &amp; Ketentuan
            </Link>{" "}
            serta{" "}
            <Link
              href="/kebijakan-privasi"
              target="_blank"
              className="font-semibold text-brand-700 underline hover:text-brand-800"
            >
              Kebijakan Privasi
            </Link>{" "}
            (termasuk persetujuan orang tua/wali bila peserta berusia di bawah
            18 tahun dan perlindungan data pribadi).
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? "Memproses Pendaftaran..." : "Kirim Pendaftaran"}
      </button>
    </form>
  );
}
