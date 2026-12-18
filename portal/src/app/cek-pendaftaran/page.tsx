"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  LEARNING_MODES,
  PAYMENT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
  formatRupiah,
} from "@/lib/constants";
import { Award, ExternalLink, Eye, EyeOff, FileSpreadsheet, Search } from "lucide-react";
import PaymentInstructionCard, {
  type PublicPaymentInfo,
} from "@/components/PaymentInstructionCard";

interface EnrollmentDetail {
  id: string;
  registrationCode: string;
  serviceType: string;
  preferredMode: string;
  applicantName: string;
  applicantEmailMasked: string;
  applicantPhoneMasked: string;
  amountDue: number;
  paymentMethod: string;
  hasPaymentProof: boolean;
  paymentStatus: string;
  requestedTopic: string | null;
  course: {
    id: string;
    title: string;
    category: string;
    livePlatform: string;
    liveLink: string | null;
    lmsCourseUrl: string | null;
    scheduleNote: string;
  } | null;
}

interface ToeflQuotaInfo {
  attemptsUsed: number;
  maxAttempts: number;
  attemptsRemaining: number;
  lockedPackId: string | null;
  bestScore: number | null;
}

interface ExcelSummaryInfo {
  passedModules: number;
  totalModules: number;
  certificateCode: string | null;
  averageScore: number | null;
}

function CekPendaftaranContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const initialToken = searchParams.get("token") || "";

  const [code, setCode] = useState(initialCode);
  const [token, setToken] = useState(initialToken);
  const [showToken, setShowToken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enrollment, setEnrollment] = useState<EnrollmentDetail | null>(null);
  const [toeflQuota, setToeflQuota] = useState<ToeflQuotaInfo | null>(null);
  const [excelSummary, setExcelSummary] = useState<ExcelSummaryInfo | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<PublicPaymentInfo | null>(null);

  const [proofNote, setProofNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [savingProof, setSavingProof] = useState(false);
  const [proofMessage, setProofMessage] = useState("");

  const lookupCode = useCallback(async (targetCode: string, targetToken: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError("");
    setProofMessage("");
    try {
      const qs = new URLSearchParams({
        code: targetCode.trim(),
        ...(targetToken.trim() ? { token: targetToken.trim() } : {}),
      });
      const res = await fetch(`/api/enrollments?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setEnrollment(null);
        setToeflQuota(null);
        setExcelSummary(null);
        setError(
          data.error || "Pendaftaran tidak ditemukan atau token tidak valid."
        );
      } else {
        setEnrollment(data.enrollment);
        setToeflQuota(data.toeflQuota || null);
        setExcelSummary(data.excelSummary || null);
        setPaymentInfo(data.paymentInfo);
        setPaymentMethod(data.enrollment.paymentMethod || "TRANSFER");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      lookupCode(initialCode, initialToken);
    }
  }, [initialCode, initialToken, lookupCode]);

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollment) return;
    setSavingProof(true);
    setProofMessage("");
    setError("");
    try {
      const res = await fetch(`/api/enrollments/${enrollment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: enrollment.registrationCode,
          lookupToken: token.trim(),
          paymentMethod,
          paymentProofNote: proofNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim catatan bukti pembayaran.");
      } else {
        setEnrollment(data.enrollment);
        setProofMessage(
          "Catatan pembayaran dikirim! Menunggu verifikasi manual admin."
        );
      }
    } finally {
      setSavingProof(false);
    }
  }

  const statusMeta = enrollment
    ? PAYMENT_STATUS_LABELS[enrollment.paymentStatus] || {
        label: enrollment.paymentStatus,
        color: "bg-slate-100 text-slate-800",
      }
    : null;

  const canAccessClass =
    enrollment &&
    (enrollment.paymentStatus === "VERIFIED" ||
      enrollment.paymentStatus === "FREE");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Cek Status Pendaftaran & Pembayaran
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Masukkan kode pendaftaran dan token akses rahasia yang Anda terima saat
        mendaftar (atau gunakan akun Anda di halaman Masuk).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupCode(code, token);
        }}
        className="mt-5 grid gap-3 sm:grid-cols-5"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Kode pendaftaran (EDU-... / EXL-...)"
          className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm uppercase focus:border-brand-500 focus:outline-none"
        />
        <div className="relative sm:col-span-2">
          <input
            type={showToken ? "text" : "password"}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Token akses rahasia"
            autoComplete="off"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-10 font-mono text-sm focus:border-brand-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowToken((prev) => !prev)}
            aria-label={showToken ? "Sembunyikan token" : "Lihat token"}
            className="absolute inset-y-0 right-2 flex items-center px-1.5 text-slate-500 hover:text-slate-800"
          >
            {showToken ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Search className="h-4 w-4" />
          {loading ? "..." : "Cek"}
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {enrollment && statusMeta && (
        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="font-mono text-xs text-slate-500">
                {enrollment.registrationCode}
              </p>
              <h2 className="text-xl font-bold text-slate-900">
                {enrollment.applicantName}
              </h2>
              <p className="text-xs text-slate-500">
                {enrollment.applicantEmailMasked} ·{" "}
                {enrollment.applicantPhoneMasked}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.color}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">Layanan</span>
              <p className="font-semibold text-slate-900">
                {SERVICE_TYPE_LABELS[enrollment.serviceType] ||
                  enrollment.serviceType}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Kelas / Topik</span>
              <p className="font-semibold text-slate-900">
                {enrollment.course?.title ||
                  enrollment.requestedTopic ||
                  (enrollment.serviceType === "EXCEL_COURSE"
                    ? "Kursus Excel untuk Tes Kerja & Kantoran"
                    : "TOEFL ITP Prediction")}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Konsep Belajar</span>
              <p className="font-semibold text-slate-900">
                {LEARNING_MODES[
                  enrollment.preferredMode as keyof typeof LEARNING_MODES
                ]?.label || enrollment.preferredMode}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Tagihan</span>
              <p className="font-bold text-slate-900">
                {enrollment.amountDue === 0
                  ? "GRATIS"
                  : formatRupiah(enrollment.amountDue)}
              </p>
            </div>
          </div>

          {canAccessClass && enrollment.course && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="text-sm font-bold text-emerald-900">
                Akses Belajar Anda Sudah Aktif
              </h3>
              <p className="mt-1 text-xs text-emerald-800">
                Jadwal: {enrollment.course.scheduleNote}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {enrollment.course.lmsCourseUrl && (
                  <a
                    href={enrollment.course.lmsCourseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Buka Modul LMS <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {enrollment.course.liveLink && (
                  <a
                    href={enrollment.course.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Link {enrollment.course.livePlatform}{" "}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {canAccessClass &&
            enrollment.serviceType === "TOEFL_PREDICTION" &&
            toeflQuota && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                      <Award className="h-4 w-4 text-emerald-700" />
                      Akses Ujian TOEFL ITP Prediction Test Aktif
                    </h3>
                    <p className="mt-1 text-xs text-emerald-800">
                      Kesempatan terpakai:{" "}
                      <strong>
                        {toeflQuota.attemptsUsed}/{toeflQuota.maxAttempts}
                      </strong>{" "}
                      · Sisa kesempatan:{" "}
                      <strong>{toeflQuota.attemptsRemaining}x</strong>
                      {toeflQuota.bestScore
                        ? ` · Nilai Tertinggi: ${toeflQuota.bestScore}`
                        : ""}
                    </p>
                  </div>
                  <Link
                    href={`/toefl?regCode=${encodeURIComponent(
                      enrollment.registrationCode
                    )}&regToken=${encodeURIComponent(token.trim())}`}
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    {toeflQuota.attemptsRemaining > 0
                      ? "Mulai / Lanjutkan Ujian →"
                      : "Lihat Sertifikat Nilai Tertinggi →"}
                  </Link>
                </div>
              </div>
            )}

          {canAccessClass && enrollment.serviceType === "EXCEL_COURSE" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                    Akses Portal Belajar Kursus Excel Aktif (Seumur Hidup)
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800">
                    Progres Modul Lulus:{" "}
                    <strong>
                      {excelSummary?.passedModules ?? 0}/
                      {excelSummary?.totalModules ?? 5}
                    </strong>
                    {excelSummary?.certificateCode
                      ? ` · Sertifikat Terbit (${excelSummary.certificateCode})`
                      : " · Video & 6 file latihan .xlsx siap diakses"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/kursus-excel/materi?code=${encodeURIComponent(
                      enrollment.registrationCode
                    )}&token=${encodeURIComponent(token.trim())}`}
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    Masuk Portal Belajar Excel &rarr;
                  </Link>
                  {excelSummary?.certificateCode && (
                    <Link
                      href={`/cek-sertifikat?code=${encodeURIComponent(
                        excelSummary.certificateCode
                      )}`}
                      className="rounded-xl border border-emerald-600 bg-white px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      Lihat Sertifikat PDF
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {!canAccessClass && enrollment.amountDue > 0 && (
            <div className="space-y-4">
              {paymentInfo && (
                <PaymentInstructionCard
                  paymentInfo={paymentInfo}
                  amountDue={enrollment.amountDue}
                  registrationCode={enrollment.registrationCode}
                  applicantName={enrollment.applicantName}
                  serviceLabel={
                    SERVICE_TYPE_LABELS[enrollment.serviceType] ||
                    enrollment.serviceType
                  }
                />
              )}

              <form
                onSubmit={handleSubmitProof}
                className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4"
              >
                <h3 className="text-sm font-bold text-blue-950">
                  Kirim / Perbarui Catatan Bukti Pembayaran
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="TRANSFER">Transfer Bank</option>
                    {Boolean(paymentInfo?.qrisPayload?.trim()) && (
                      <option value="QRIS">QRIS</option>
                    )}
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={300}
                    value={proofNote}
                    onChange={(e) => setProofNote(e.target.value)}
                    placeholder="Nama pengirim / referensi transfer"
                    className="sm:col-span-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProof}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  {savingProof ? "Mengirim..." : "Kirim Catatan Pembayaran"}
                </button>
                {proofMessage && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {proofMessage}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CekPendaftaranPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-slate-500">
          Memuat halaman cek pendaftaran...
        </div>
      }
    >
      <CekPendaftaranContent />
    </Suspense>
  );
}
