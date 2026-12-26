"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Printer,
  Search,
  ShieldCheck,
} from "lucide-react";
import ExcelCertificate from "@/components/ExcelCertificate";
import DigilearnCertificate from "@/components/DigilearnCertificate";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";
import { formatDateId } from "@/lib/constants";

interface ExcelVerifyResponse {
  verified: true;
  type: "EXCEL_COURSE";
  certificate: {
    certificateCode: string;
    participantName: string;
    averageScore: number;
    completedAt: string;
    programTitle: string;
    issuer: string;
    validityNote: string;
  };
}

interface ToeflVerifyResponse {
  attempt: {
    certificateCode: string;
    participantName: string;
    listeningScore: number;
    structureScore: number;
    readingScore: number;
    totalScore: number;
    completedAt: string;
    isPreviewOnly: boolean;
  };
  verificationExpiresAt?: string | null;
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code")?.trim() || "";
  const initialToken = searchParams.get("token")?.trim() || "";

  const [codeInput, setCodeInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [excelResult, setExcelResult] = useState<ExcelVerifyResponse | null>(null);
  const [toeflResult, setToeflResult] = useState<ToeflVerifyResponse | null>(null);

  const runVerification = useCallback(async (rawCode: string, token = "") => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setError("Masukkan kode sertifikat (contoh: EXCEL-2026-... atau TOEFL-SIM-...).");
      return;
    }

    setLoading(true);
    setError("");
    setExcelResult(null);
    setToeflResult(null);

    try {
      if (clean.startsWith("EXCEL-")) {
        const res = await fetch(
          `/api/excel/certificate?code=${encodeURIComponent(clean)}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Sertifikat Kursus Excel tidak ditemukan.");
          return;
        }
        setExcelResult(data);
      } else {
        const params = new URLSearchParams({ code: clean });
        if (token) params.set("token", token);
        const res = await fetch(`/api/toefl?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Sertifikat tidak ditemukan.");
          return;
        }
        setToeflResult(data);
      }
    } catch {
      setError("Gagal menghubungi server verifikasi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      void runVerification(initialCode, initialToken);
    }
  }, [initialCode, initialToken, runVerification]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runVerification(codeInput, initialToken);
  }

  return (
    <div className="print-page-container mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-brand-300 hover:shadow-md sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4" />
          Verifikasi Resmi PT. Digilearn Technology Indonesia
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
          Cek Keaslian Sertifikat Digilearn
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Masukkan nomor sertifikat dari dokumen PDF peserta (<code>EXCEL-2026-...</code> atau <code>TOEFL-SIM-2026-...</code>) untuk memvalidasi keasliannya secara real-time.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Contoh: EXCEL-2026-... atau TOEFL-SIM-2026-..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm uppercase text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? "Mengecek..." : "Verifikasi Sertifikat"}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        </div>
      </ScrollReveal>

      {excelResult && (
        <ScrollReveal>
          <div className="print-cert-outer space-y-5 rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Sertifikat Terverifikasi Valid
                </h2>
                <p className="text-xs text-slate-600">
                  {excelResult.certificate.programTitle} &bull;{" "}
                  {excelResult.certificate.issuer}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Salinan
            </button>
          </div>

          <div className="no-print grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">Nama Peserta</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {excelResult.certificate.participantName}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">Nomor Sertifikat</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 break-all">
                {excelResult.certificate.certificateCode}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">Tanggal Selesai</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {formatDateId(excelResult.certificate.completedAt)}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-[11px] font-semibold text-emerald-700">Rata-rata Modul</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-900">
                {excelResult.certificate.averageScore}% (Lulus 5/5 Modul)
              </p>
            </div>
          </div>

          <ExcelCertificate
            participantName={excelResult.certificate.participantName}
            certificateCode={excelResult.certificate.certificateCode}
            completedAt={excelResult.certificate.completedAt}
          />
          </div>
        </ScrollReveal>
      )}

      {toeflResult && (
        <ScrollReveal>
          <div className="print-cert-outer space-y-5 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="no-print flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" />
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Sertifikat TOEFL ITP&reg; Prediction Terverifikasi
                </h2>
                <p className="text-xs text-slate-600">
                  {toeflResult.attempt.participantName} &bull; Skor Total:{" "}
                  <strong>{toeflResult.attempt.totalScore}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Salinan
            </button>
          </div>

          <DigilearnCertificate
            participantName={toeflResult.attempt.participantName}
            certificateCode={toeflResult.attempt.certificateCode}
            listeningScore={toeflResult.attempt.listeningScore}
            structureScore={toeflResult.attempt.structureScore}
            readingScore={toeflResult.attempt.readingScore}
            totalScore={toeflResult.attempt.totalScore}
            completedAt={toeflResult.attempt.completedAt}
            verificationLink={`https://digilearn.id/cek-sertifikat?code=${toeflResult.attempt.certificateCode}`}
            isPreviewOnly={toeflResult.attempt.isPreviewOnly}
          />
          </div>
        </ScrollReveal>
      )}

      <div className="no-print text-center text-xs text-slate-500">
        Ingin mempelajari program sertifikasi? Lihat{" "}
        <Link href="/toefl" className="font-semibold text-blue-700 underline">
          TOEFL ITP Prediction Test
        </Link>{" "}
        atau{" "}
        <Link href="/kursus-excel" className="font-semibold text-emerald-700 underline">
          Kursus Excel untuk Tes Kerja
        </Link>
        .
      </div>
    </div>
  );
}

export default function CekSertifikatPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-slate-600">
          Memuat halaman verifikasi sertifikat...
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
