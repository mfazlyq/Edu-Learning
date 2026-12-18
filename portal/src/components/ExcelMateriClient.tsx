"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Lock,
  Printer,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Upload,
  XCircle,
} from "lucide-react";
import {
  EXCEL_BONUS_WORKBOOK,
  EXCEL_COURSE_MODULES,
  buildExcelRegistrationWhatsAppUrl,
} from "@/lib/excel-course";
import YouTubeLazyEmbed from "@/components/YouTubeLazyEmbed";
import ExcelCertificate from "@/components/ExcelCertificate";
import { getRatingLabel } from "@/lib/testimonials";
import type { ExcelTaskResult } from "@/lib/excel-grader";

interface ParticipantSummary {
  enrollmentCode: string;
  name: string;
  email: string;
  role: string;
}

interface ModuleProgressState {
  moduleNumber: number;
  score: number;
  passed: boolean;
  attemptsCount: number;
  tasks: ExcelTaskResult[];
  updatedAt: string | null;
}

interface CertificateState {
  certificateCode: string;
  participantName: string;
  participantEmail: string;
  averageScore: number;
  completedAt: string;
}

interface AccessResponseState {
  authorized: boolean;
  isAdminPreview: boolean;
  participant: ParticipantSummary;
  modules: ModuleProgressState[];
  passedCount: number;
  totalModules: number;
  allModulesPassed: boolean;
  averageScore: number;
  requiresTestimonial: boolean;
  hasTestimonial: boolean;
  certificate: CertificateState | null;
}

interface ExcelMateriClientProps {
  initialCode?: string;
  initialToken?: string;
  whatsappNumber: string;
  isAdminSession: boolean;
}

export default function ExcelMateriClient({
  initialCode = "",
  initialToken = "",
  whatsappNumber,
  isAdminSession,
}: ExcelMateriClientProps) {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [tokenInput, setTokenInput] = useState(initialToken);
  const [activeCode, setActiveCode] = useState(initialCode);
  const [activeToken, setActiveToken] = useState(initialToken);

  const [loadingAccess, setLoadingAccess] = useState(true);
  const [accessError, setAccessError] = useState("");
  const [courseState, setCourseState] = useState<AccessResponseState | null>(null);

  const [selectedModule, setSelectedModule] = useState<number>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [lastSubmitResult, setLastSubmitResult] = useState<{
    moduleNumber: number;
    passed: boolean;
    score: number;
  } | null>(null);

  // Testimonial gate before certificate claim
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const fetchAccessState = useCallback(
    async (codeToUse: string, tokenToUse: string, silentIfEmpty = false) => {
      setLoadingAccess(true);
      setAccessError("");
      try {
        const res = await fetch("/api/excel/access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enrollmentCode: codeToUse.trim(),
            accessToken: tokenToUse.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCourseState(null);
          if (!silentIfEmpty || codeToUse.trim()) {
            setAccessError(data.error || "Gagal memverifikasi akses materi.");
          }
          return;
        }
        setCourseState(data);
        setActiveCode(data.participant?.enrollmentCode || codeToUse.trim());
        setActiveToken(tokenToUse.trim());
      } catch {
        setAccessError("Terjadi gangguan koneksi saat memuat data materi.");
      } finally {
        setLoadingAccess(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchAccessState(initialCode, initialToken, !initialCode && !isAdminSession);
  }, [fetchAccessState, initialCode, initialToken, isAdminSession]);

  async function handleUnlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetchAccessState(codeInput, tokenInput, false);
  }

  async function handleUploadModule(e: React.FormEvent) {
    e.preventDefault();
    if (!courseState) return;
    if (!selectedFile) {
      setUploadError("Pilih file .xlsx hasil pengerjaan Anda terlebih dahulu.");
      return;
    }

    setUploading(true);
    setUploadError("");
    setLastSubmitResult(null);

    try {
      const formData = new FormData();
      formData.append("moduleNumber", String(selectedModule));
      formData.append("enrollmentCode", activeCode);
      formData.append("accessToken", activeToken);
      formData.append("file", selectedFile);

      const res = await fetch("/api/excel/submit", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Pemeriksaan file gagal.");
        return;
      }

      setLastSubmitResult({
        moduleNumber: data.result.moduleNumber,
        passed: data.result.passed,
        score: data.result.score,
      });
      setCourseState((prev) =>
        prev
          ? {
              ...prev,
              modules: data.modules,
              passedCount: data.passedCount,
              totalModules: data.totalModules,
              allModulesPassed: data.allModulesPassed,
              averageScore: data.averageScore,
              requiresTestimonial: data.requiresTestimonial,
              hasTestimonial: data.hasTestimonial,
              certificate: data.certificate,
            }
          : prev
      );
      setSelectedFile(null);
    } catch {
      setUploadError("Gagal mengunggah file untuk pemeriksaan.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmitTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!courseState) return;
    if (rating < 1 || rating > 5) {
      setReviewError("Silakan pilih rating bintang 1 sampai 5 terlebih dahulu.");
      return;
    }
    if (comment.trim().length < 15) {
      setReviewError("Mohon tulis ulasan minimal 15 karakter.");
      return;
    }
    setSubmittingReview(true);
    setReviewError("");
    try {
      const res = await fetch("/api/excel/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: activeCode,
          accessToken: activeToken,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Gagal menyimpan ulasan.");
        return;
      }
      await fetchAccessState(activeCode, activeToken, true);
    } catch {
      setReviewError("Gangguan koneksi saat menyimpan ulasan.");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleClaimCertificateIfReviewed() {
    if (!courseState) return;
    setSubmittingReview(true);
    setReviewError("");
    try {
      const res = await fetch("/api/excel/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: activeCode,
          accessToken: activeToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Belum dapat menerbitkan sertifikat.");
        return;
      }
      await fetchAccessState(activeCode, activeToken, true);
    } catch {
      setReviewError("Gagal memproses sertifikat.");
    } finally {
      setSubmittingReview(false);
    }
  }

  function buildDownloadUrl(file: string): string {
    const params = new URLSearchParams({ file });
    if (activeCode) params.set("code", activeCode);
    if (activeToken) params.set("token", activeToken);
    return `/api/excel/download?${params.toString()}`;
  }

  if (loadingAccess && !courseState) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <RefreshCw className="mx-auto h-7 w-7 animate-spin text-emerald-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Memeriksa akses Portal Belajar Kursus Excel...
        </p>
      </div>
    );
  }

  // LOCKED GATE SCREEN
  if (!courseState) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            Portal Materi Peserta Kursus Excel
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Masukkan Kode Pendaftaran &amp; Token Akses
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Gunakan kode (contoh: <code>EXL-2026-...</code>) dan token yang dikirimkan Admin setelah pembayaran terverifikasi, atau{" "}
            <Link href="/login" className="font-semibold text-blue-700 underline">
              login akun peserta
            </Link>{" "}
            bila email akun Anda terdaftar.
          </p>

          {accessError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{accessError}</span>
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kode Pendaftaran
              </label>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="EXL-2026-XXXXXX"
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Token Akses Peserta
              </label>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Masukkan token akses"
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loadingAccess}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              {loadingAccess ? "Memverifikasi..." : "Buka Materi Kursus Excel"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
            Belum mendaftar Kursus Excel?{" "}
            <a
              href={buildExcelRegistrationWhatsAppUrl(whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-700 underline underline-offset-2"
            >
              Hubungi Admin via WhatsApp
            </a>{" "}
            atau{" "}
            <Link href="/kursus-excel" className="font-semibold text-blue-700 underline">
              lihat detail kurikulum
            </Link>
            .
          </div>
        </div>
      </div>
    );
  }

  const currentModule =
    EXCEL_COURSE_MODULES.find((m) => m.number === selectedModule) ||
    EXCEL_COURSE_MODULES[0];
  const currentProgress =
    courseState.modules.find((m) => m.moduleNumber === selectedModule) || {
      moduleNumber: selectedModule,
      score: 0,
      passed: false,
      attemptsCount: 0,
      tasks: [],
      updatedAt: null,
    };
  const progressPct = Math.round(
    (courseState.passedCount / courseState.totalModules) * 100
  );

  const certVerificationUrl = courseState.certificate
    ? `https://digilearn.id/cek-sertifikat?code=${encodeURIComponent(
        courseState.certificate.certificateCode
      )}`
    : "";

  const linkedInUrl = courseState.certificate
    ? `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
        "Excel for Work & Job Test Preparation"
      )}&organizationName=${encodeURIComponent(
        "PT. Digilearn Technology Indonesia"
      )}&issueYear=${new Date(courseState.certificate.completedAt).getFullYear()}&issueMonth=${
        new Date(courseState.certificate.completedAt).getMonth() + 1
      }&certUrl=${encodeURIComponent(certVerificationUrl)}&certId=${encodeURIComponent(
        courseState.certificate.certificateCode
      )}`
    : "";

  return (
    <div className="print-page-container mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* HEADER & OVERALL PROGRESS */}
      <div className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                Akses Seumur Hidup Aktif
              </span>
              {courseState.isAdminPreview && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  Mode Pratinjau Admin
                </span>
              )}
              <span className="font-mono text-xs text-slate-500">
                Kode: {courseState.participant.enrollmentCode}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Halo, {courseState.participant.name}
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Unduh file latihan tiap modul, kerjakan di Microsoft Excel atau Google Sheets tanpa batas waktu, lalu unggah file <code>.xlsx</code> Anda untuk pemeriksaan otomatis.
            </p>
          </div>

          <div className="min-w-[220px] rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Progres Kelulusan</span>
              <span className="text-emerald-700">
                {courseState.passedCount}/{courseState.totalModules} Modul
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {courseState.allModulesPassed
                ? "Semua 5 modul lulus! Klaim sertifikat di bagian bawah."
                : "Selesaikan seluruh 5 modul untuk membuka sertifikat PDF."}
            </p>
          </div>
        </div>

        {/* BONUS WORKBOOK BAR */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs text-blue-950 sm:text-sm">
            <FileSpreadsheet className="h-5 w-5 shrink-0 text-blue-700" />
            <span>
              <strong>{EXCEL_BONUS_WORKBOOK.title}</strong> ({EXCEL_BONUS_WORKBOOK.fileName})
            </span>
          </div>
          <a
            href={buildDownloadUrl(EXCEL_BONUS_WORKBOOK.fileName)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-blue-800"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Bonus Template (.xlsx)
          </a>
        </div>
      </div>

      {/* MODULE STEPPER TABS */}
      <div className="no-print grid gap-2 sm:grid-cols-5">
        {EXCEL_COURSE_MODULES.map((mod) => {
          const p = courseState.modules.find((m) => m.moduleNumber === mod.number);
          const isSelected = selectedModule === mod.number;
          return (
            <button
              key={mod.number}
              type="button"
              onClick={() => {
                setSelectedModule(mod.number);
                setSelectedFile(null);
                setUploadError("");
                setLastSubmitResult(null);
              }}
              className={`flex flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-emerald-600 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Modul {mod.number}
                </span>
                {p?.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {p && p.attemptsCount > 0 ? `${p.score}%` : "Belum"}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs font-bold text-slate-900 line-clamp-2">
                {mod.shortTitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* ACTIVE MODULE WORKSPACE */}
      <div className="no-print grid gap-8 lg:grid-cols-12">
        {/* LEFT: STUDY GUIDE + VIDEOS + WORKBOOK DOWNLOAD */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                  Modul {currentModule.number}
                </span>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {currentModule.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  {currentModule.studyGuideId}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="text-xs text-emerald-950">
                <p className="font-bold">File Latihan + Sheet Tugas + Kunci Pembahasan</p>
                <p className="mt-0.5 font-mono text-[11px]">{currentModule.workbookFile}</p>
              </div>
              <a
                href={buildDownloadUrl(currentModule.workbookFile)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                Unduh File Latihan (.xlsx)
              </a>
            </div>
          </div>

          {currentModule.videos.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Video Pendamping Modul {currentModule.number}
              </h3>
              {currentModule.videos.map((v) => (
                <YouTubeLazyEmbed key={v.id} video={v} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-6">
              <h3 className="text-base font-bold text-blue-950">
                Simulasi Studi Kasus Mandiri (Tanpa Video Eksternal)
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-blue-900 sm:text-sm">
                Modul 5 adalah simulasi tes kerja khas Digilearn untuk menguji kemampuan mandiri Anda mengerjakan rekap gaji/absensi (sheet <code>Kasus Gaji</code>) dan sistem peringatan stok gudang (sheet <code>Kasus Stok</code>). Gunakan referensi <strong>Kunci Pembahasan</strong> di dalam workbook hanya untuk belajar setelah mencoba mengunggah hasil kerja Anda.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT: TASK LIST + UNLIMITED UPLOAD GRADER */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Pemeriksa Tugas Otomatis (.xlsx)
              </h3>
              {currentProgress.passed ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Lulus ({currentProgress.score}%)
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  Skor: {currentProgress.score}%
                </span>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
              <strong className="text-slate-800">Tanpa Timer &amp; Tanpa Tenggat (Minimal Lulus 50%):</strong> Unggah file <code>.xlsx</code> maksimal 2 MB. File diperiksa langsung di memori dan tidak disimpan permanen di server. Anda boleh mengunggah ulang berkali-kali hingga lulus atau menyempurnakan ke 100%.
            </div>

            <form onSubmit={handleUploadModule} className="mt-4 space-y-3">
              <label className="block rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="mx-auto h-6 w-6 text-emerald-600" />
                <span className="mt-2 block text-xs font-semibold text-slate-800">
                  {selectedFile
                    ? selectedFile.name
                    : `Pilih file .xlsx hasil Modul ${currentModule.number}`}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  Format .xlsx (maks. 2 MB)
                </span>
                <input
                  type="file"
                  accept=".xlsx"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setSelectedFile(f);
                    setUploadError("");
                  }}
                />
              </label>

              {uploadError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {lastSubmitResult && lastSubmitResult.moduleNumber === currentModule.number && (
                <div
                  className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                    lastSubmitResult.passed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  {lastSubmitResult.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <span>
                    {lastSubmitResult.passed
                      ? `Selamat! Modul ${currentModule.number} Lulus dengan skor ${lastSubmitResult.score}%.`
                      : `Skor pemeriksaan saat ini ${lastSubmitResult.score}% (minimal 50%). Silakan perbaiki poin bertanda merah lalu unggah ulang.`}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {uploading
                  ? "Memeriksa File Excel..."
                  : "Periksa File Hasil Kerja (.xlsx)"}
              </button>
            </form>

            {/* PER-TASK CHECKLIST */}
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Daftar Poin Pemeriksaan Modul {currentModule.number}
              </p>

              {currentModule.tasks.map((spec) => {
                const evaluated = currentProgress.tasks.find(
                  (t) => t.number === spec.number
                );
                return (
                  <div
                    key={spec.number}
                    className={`rounded-xl border p-3 text-xs ${
                      evaluated
                        ? evaluated.ok
                          ? "border-emerald-200 bg-emerald-50/70"
                          : "border-red-200 bg-red-50/70"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {spec.number}. {spec.label}
                      </span>
                      {evaluated ? (
                        evaluated.ok ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                        )
                      ) : (
                        <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                          Menunggu unggahan
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {evaluated ? evaluated.hint : spec.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* TESTIMONIAL GATE & CERTIFICATE CLAIM */}
      <div className="print-cert-outer rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Award className="h-3.5 w-3.5" />
              Tahap Akhir: Klaim Sertifikat PDF
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Sertifikat Resmi PT. Digilearn Technology Indonesia
            </h2>
          </div>
        </div>

        {!courseState.allModulesPassed && (
          <div className="no-print mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 sm:text-sm">
            Selesaikan dan lolos pemeriksaan otomatis pada seluruh{" "}
            <strong>5 modul</strong> ({courseState.passedCount}/5 selesai) untuk membuka pengisian ulasan dan klaim Sertifikat Penyelesaian PDF.
          </div>
        )}

        {courseState.allModulesPassed && courseState.requiresTestimonial && (
          <form
            onSubmit={handleSubmitTestimonial}
            className="no-print mt-5 space-y-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6"
          >
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Selamat! Semua 5 Modul Lulus 🎉
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Sebelum mengunduh Sertifikat Resmi Anda, mohon berikan rating dan testimoni jujur terkait pengalaman belajar Kursus Excel di Digilearn.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800">
                Rating Bintang (1–5)
              </label>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="rounded-lg p-1 transition hover:scale-110"
                    aria-label={`Beri rating ${star} bintang`}
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= (hoverRating || rating)
                          ? "fill-amber-400 text-amber-500"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-slate-700">
                  {rating > 0
                    ? `${rating}/5 (${getRatingLabel(hoverRating || rating)})`
                    : "Pilih bintang (1–5)"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800">
                Ulasan Anda (minimal 15 karakter)
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                minLength={15}
                maxLength={600}
                placeholder="Ceritakan bagian modul atau studi kasus Excel yang paling membantu untuk persiapan tes kerja..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {reviewError && (
              <p className="text-xs font-semibold text-red-700">{reviewError}</p>
            )}

            <button
              type="submit"
              disabled={submittingReview || rating < 1 || comment.trim().length < 15}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submittingReview
                ? "Menerbitkan Sertifikat..."
                : "Kirim Ulasan & Terbitkan Sertifikat PDF"}
            </button>
          </form>
        )}

        {courseState.allModulesPassed &&
          !courseState.requiresTestimonial &&
          !courseState.certificate && (
            <div className="no-print mt-5">
              {reviewError && (
                <p className="mb-2 text-xs font-semibold text-red-700">
                  {reviewError}
                </p>
              )}
              <button
                type="button"
                onClick={handleClaimCertificateIfReviewed}
                disabled={submittingReview}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <Award className="h-4 w-4" />
                Klaim &amp; Tampilkan Sertifikat Sekarang
              </button>
            </div>
          )}

        {courseState.certificate && (
          <div className="mt-6 space-y-5">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="space-y-1 text-xs text-emerald-950">
                <p className="font-bold">Sertifikat Resmi Terbit &amp; Siap Cetak</p>
                <p className="font-mono text-[11px]">
                  No. Sertifikat: {courseState.certificate.certificateCode}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak / Simpan PDF
                </button>
                <a
                  href={linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A66C2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#004182]"
                >
                  Tambahkan ke LinkedIn
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/cek-sertifikat?code=${encodeURIComponent(
                    courseState.certificate.certificateCode
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Cek Link Verifikasi
                </Link>
              </div>
            </div>

            <ExcelCertificate
              participantName={courseState.certificate.participantName}
              certificateCode={courseState.certificate.certificateCode}
              completedAt={courseState.certificate.completedAt}
            />
          </div>
        )}
      </div>
    </div>
  );
}
