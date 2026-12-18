"use client";

import { useState } from "react";
import { Award, CheckCircle2, Lock, MessageSquarePlus, Star } from "lucide-react";
import { getRatingLabel } from "@/lib/testimonials";

interface UnlockedCertificatePayload {
  verificationToken: string;
  bestAttempt?: {
    certificateCode: string;
    participantName?: string;
    packId?: string;
    attemptNumber?: number;
    listeningCorrect?: number;
    structureCorrect?: number;
    readingCorrect?: number;
    listeningScore: number;
    structureScore: number;
    readingScore: number;
    totalScore: number;
    completedAt: string;
    isPreviewOnly?: boolean;
  };
}

interface ToeflTestimonialGateCardProps {
  enrollmentCode: string;
  accessToken: string;
  participantName: string;
  onUnlocked: (payload: UnlockedCertificatePayload) => void;
}

export default function ToeflTestimonialGateCard({
  enrollmentCode,
  accessToken,
  participantName,
  onUnlocked,
}: ToeflTestimonialGateCardProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeStars = hoverRating || rating;
  const trimmedLen = comment.trim().length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (rating < 1 || rating > 5) {
      setError("Silakan pilih rating bintang 1 sampai 5 terlebih dahulu.");
      return;
    }
    if (trimmedLen < 15) {
      setError("Mohon tulis testimoni minimal 15 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/toefl/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: enrollmentCode.trim().toUpperCase(),
          accessToken: accessToken.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan testimoni.");
        return;
      }

      onUnlocked({
        verificationToken: data.verificationToken || "",
        bestAttempt: data.bestAttempt,
      });
    } catch {
      setError("Koneksi terputus. Coba kirim kembali testimoni Anda.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="no-print mx-auto max-w-2xl rounded-2xl border border-brand-200 bg-white p-6 shadow-md sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Ujian Selesai &amp; Skor Sudah Tersimpan Aman
          </span>
          <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
            1 Langkah Terakhir: Rating &amp; Testimoni untuk Membuka Sertifikat
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Halo <strong>{participantName}</strong>, isi rating dan ulasan
            singkat Anda (cukup <strong>1x per pendaftaran</strong>) agar
            sertifikat PDF dan link verifikasi langsung dapat dibuka &amp;
            diunduh.
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Lock className="h-5 w-5" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            1. Rating Pengalaman Tes (Bintang 1–5) *
          </label>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1.5"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= activeStars;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    aria-label={`Beri ${star} bintang`}
                    aria-pressed={rating === star}
                    className="rounded-lg p-1.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    <Star
                      className={`h-8 w-8 transition ${
                        filled
                          ? "fill-amber-400 text-amber-500"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="ml-1 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {activeStars > 0
                ? `${activeStars}/5 — ${getRatingLabel(activeStars)}`
                : "Klik bintang 1–5"}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="testimonial-comment"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-brand-600" />
              2. Testimoni Singkat Anda *
            </label>
            <span
              className={`text-[11px] font-medium ${
                trimmedLen < 15 ? "text-amber-700" : "text-emerald-700"
              }`}
            >
              {trimmedLen}/400 karakter (min. 15)
            </span>
          </div>
          <textarea
            id="testimonial-comment"
            required
            rows={4}
            maxLength={400}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Contoh: Audio Listening jelas, timer mudah dipantau, dan sangat membantu persiapan tes resmi."
            className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Catatan privasi: Ulasan Anda akan ditinjau Admin terlebih dahulu.
            Jika ditayangkan di halaman Digilearn, nama Anda otomatis
            ditampilkan dalam bentuk inisial (mis. <em>Ahmad R.</em>).
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          <Award className="h-4 w-4" />
          {submitting
            ? "Menyimpan Testimoni & Membuka Sertifikat..."
            : "Simpan Testimoni & Generate Sertifikat"}
        </button>
      </form>
    </div>
  );
}
