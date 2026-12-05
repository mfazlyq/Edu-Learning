"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, Printer, Search } from "lucide-react";

interface PublicQuestion {
  id: string;
  section: "LISTENING" | "STRUCTURE" | "READING";
  context?: string;
  prompt: string;
  options: string[];
}

interface ToeflAttemptResult {
  id: string;
  certificateCode: string;
  participantName: string;
  participantEmail: string;
  listeningCorrect: number;
  structureCorrect: number;
  readingCorrect: number;
  listeningScore: number;
  structureScore: number;
  readingScore: number;
  totalScore: number;
  completedAt: string;
}

interface ReviewItem {
  id: string;
  section: string;
  prompt: string;
  isCorrect: boolean;
  correctOption: string;
  explanation: string;
}

export default function ToeflPage() {
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [participantName, setParticipantName] = useState("");
  const [participantEmail, setParticipantEmail] = useState("");
  const [enrollmentCode, setEnrollmentCode] = useState("");

  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ToeflAttemptResult | null>(null);
  const [review, setReview] = useState<ReviewItem[]>([]);

  const [certQuery, setCertQuery] = useState("");
  const [certLookupError, setCertLookupError] = useState("");

  useEffect(() => {
    fetch("/api/toefl")
      .then((r) => r.json())
      .then((data) => setQuestions(data.questions || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!started || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [started, result]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  async function handleSubmitTest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/toefl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantName,
          participantEmail,
          enrollmentCode: enrollmentCode.trim() || null,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan hasil tes.");
      } else {
        setResult(data.attempt);
        setReview(data.review || []);
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookupCertificate(codeToFind: string) {
    if (!codeToFind.trim()) return;
    setCertLookupError("");
    const res = await fetch(
      `/api/toefl?code=${encodeURIComponent(codeToFind.trim())}`
    );
    const data = await res.json();
    if (!res.ok) {
      setCertLookupError(data.error || "Sertifikat tidak ditemukan.");
    } else {
      setResult(data.attempt);
      setReview([]);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header & Disclaimer */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <Award className="h-3.5 w-3.5" />
            TOEFL ITP Prediction Test
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Tes Simulasi TOEFL ITP Bersertifikat
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Mencakup Listening Comprehension, Structure & Written Expression,
            dan Reading Comprehension.{" "}
            <strong className="text-slate-900">
              Catatan penting: ini adalah tes simulasi/prediksi bersertifikat
              untuk latihan & pemetaan skor, bukan skor resmi ETS.
            </strong>
          </p>
        </div>

        <Link
          href="/daftar?serviceType=TOEFL_PREDICTION"
          className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-semibold text-brand-800 hover:bg-brand-100"
        >
          Daftar Sesi TOEFL Terjadwal
        </Link>
      </div>

      {/* Verifikasi Sertifikat */}
      {!started && !result && (
        <div className="no-print mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">
            Verifikasi / Cetak Sertifikat Prediksi yang Sudah Ada
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Contoh kode uji:{" "}
            <button
              type="button"
              onClick={() => {
                setCertQuery("TOEFL-SIM-2026-0001");
                handleLookupCertificate("TOEFL-SIM-2026-0001");
              }}
              className="font-mono font-semibold text-brand-600 underline"
            >
              TOEFL-SIM-2026-0001
            </button>
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={certQuery}
              onChange={(e) => setCertQuery(e.target.value)}
              placeholder="Kode sertifikat (mis. TOEFL-SIM-2026-0001)"
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs uppercase"
            />
            <button
              type="button"
              onClick={() => handleLookupCertificate(certQuery)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5" /> Cek Sertifikat
            </button>
          </div>
          {certLookupError && (
            <p className="mt-2 text-xs text-red-600">{certLookupError}</p>
          )}
        </div>
      )}

      {/* Mulai Simulasi */}
      {!started && !result && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">
            Mulai Simulasi Cepat ({questions.length} Soal · 20 Menit)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Isi identitas peserta terlebih dahulu untuk menerbitkan sertifikat
            digital setelah selesai.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap (untuk Sertifikat)
              </label>
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email Peserta
              </label>
              <input
                type="email"
                value={participantEmail}
                onChange={(e) => setParticipantEmail(e.target.value)}
                placeholder="email@contoh.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kode Pendaftaran (Opsional)
              </label>
              <input
                type="text"
                value={enrollmentCode}
                onChange={(e) => setEnrollmentCode(e.target.value)}
                placeholder="EDU-..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!participantName.trim() || !participantEmail.trim()) {
                setError("Nama lengkap dan email wajib diisi sebelum mulai.");
                return;
              }
              setError("");
              setStarted(true);
            }}
            className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
          >
            Mulai Simulasi Sekarang
          </button>
          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
        </div>
      )}

      {/* Soal Aktif */}
      {started && !result && (
        <form onSubmit={handleSubmitTest} className="mt-8 space-y-6">
          <div className="sticky top-16 z-20 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <div className="text-xs sm:text-sm">
              Peserta: <strong>{participantName}</strong> · Terjawab:{" "}
              <strong>
                {Object.keys(answers).length}/{questions.length}
              </strong>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-white">
              <Clock className="h-3.5 w-3.5" />
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </div>
          </div>

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                Section: {q.section} · Soal {idx + 1}
              </span>
              {q.context && (
                <div className="mt-3 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {q.context}
                </div>
              )}
              <p className="mt-3 text-sm font-semibold text-slate-900 sm:text-base">
                {q.prompt}
              </p>

              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                      answers[q.id] === optIdx
                        ? "border-brand-600 bg-brand-50 font-medium text-brand-950"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === optIdx}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className="h-4 w-4 text-brand-600"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting
              ? "Menghitung Skor & Menerbitkan Sertifikat..."
              : "Selesaikan & Terbitkan Sertifikat Prediksi"}
          </button>
        </form>
      )}

      {/* Hasil & Sertifikat Digital */}
      {result && (
        <div className="mt-8 space-y-8">
          <div className="rounded-2xl border-4 border-double border-brand-700 bg-white p-8 shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
                  Sertifikat Hasil Simulasi
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                  TOEFL ITP Prediction Test
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Kode Sertifikat:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    {result.certificateCode}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl bg-brand-900 px-6 py-4 text-center text-white">
                <p className="text-[11px] uppercase tracking-wider text-brand-200">
                  Skor Prediksi Total
                </p>
                <p className="text-4xl font-extrabold">{result.totalScore}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs text-slate-500">Diberikan kepada:</p>
              <p className="text-2xl font-bold text-slate-900">
                {result.participantName}
              </p>
              <p className="text-xs text-slate-500">{result.participantEmail}</p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Listening Comprehension
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {result.listeningScore}
                </p>
                <p className="text-xs text-slate-500">
                  Benar: {result.listeningCorrect} / 5
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Structure & Written
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {result.structureScore}
                </p>
                <p className="text-xs text-slate-500">
                  Benar: {result.structureCorrect} / 5
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Reading Comprehension
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {result.readingScore}
                </p>
                <p className="text-xs text-slate-500">
                  Benar: {result.readingCorrect} / 5
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-amber-50 p-3.5 text-xs text-amber-900">
              <strong>Disclaimer:</strong> Sertifikat ini merupakan hasil{" "}
              <em>tes simulasi / prediksi internal</em> dan{" "}
              <strong>bukan skor resmi ETS</strong>.
            </div>

            <div className="no-print mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Printer className="h-4 w-4" /> Cetak / Simpan PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setStarted(false);
                  setAnswers({});
                  setSecondsLeft(20 * 60);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Kembali / Tes Ulang
              </button>
            </div>
          </div>

          {/* Pembahasan Jawaban */}
          {review.length > 0 && (
            <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">
                Pembahasan Soal
              </h3>
              <div className="mt-4 space-y-3">
                {review.map((r, i) => (
                  <div
                    key={r.id}
                    className={`rounded-xl border p-4 text-xs ${
                      r.isCorrect
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-red-200 bg-red-50/50"
                    }`}
                  >
                    <p className="font-bold text-slate-900">
                      {i + 1}. [{r.section}] {r.prompt}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Jawaban benar: {r.correctOption}
                    </p>
                    <p className="mt-1 text-slate-600">{r.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
