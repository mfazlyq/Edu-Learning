"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileImage,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";
import type { PublicTestimonialDto } from "@/lib/testimonials";

const TESTIMONIALS_PER_SLIDE = 6;

interface ToeflSampleAndTestimonialsProps {
  testimonials?: PublicTestimonialDto[];
}

export default function ToeflSampleAndTestimonials({
  testimonials = [],
}: ToeflSampleAndTestimonialsProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const sampleImagePath = SITE_PROFILE.sampleCertificate.imagePath;
  const averageRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((acc, item) => acc + item.rating, 0) /
          testimonials.length
        ).toFixed(1)
      : null;

  const totalSlides = Math.max(
    1,
    Math.ceil(testimonials.length / TESTIMONIALS_PER_SLIDE)
  );
  const safeSlide = Math.min(slideIndex, totalSlides - 1);
  const visibleTestimonials = testimonials.slice(
    safeSlide * TESTIMONIALS_PER_SLIDE,
    (safeSlide + 1) * TESTIMONIALS_PER_SLIDE
  );

  return (
    <div className="space-y-8">
      {/* Section Contoh Sertifikat */}
      <section
        aria-labelledby="contoh-sertifikat-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
              <Award className="h-3.5 w-3.5" />
              Pratinjau Output Sertifikat
            </span>
            <h2
              id="contoh-sertifikat-heading"
              className="mt-2 text-xl font-extrabold text-slate-900"
            >
              Contoh Sertifikat TOEFL ITP® Prediction
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Sertifikat PDF berorientasi landscape diterbitkan oleh{" "}
              {SITE_PROFILE.brandName} dengan skor tertinggi dari 2x
              kesempatan tes serta kode &amp; token verifikasi digital.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            Terverifikasi Token
          </span>
        </div>

        <div className="mt-5">
          {sampleImagePath ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sampleImagePath}
                alt="Contoh Sertifikat TOEFL ITP Prediction PT. Digilearn Technology Indonesia (data disamarkan)"
                className="mx-auto max-h-[420px] w-auto rounded-lg object-contain shadow-sm"
              />
              <p className="mt-2 text-center text-xs text-slate-500">
                *Data peserta pada gambar contoh telah disamarkan untuk menjaga
                privasi.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <FileImage className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900">
                Slot Gambar Contoh Sertifikat (Data Disamarkan)
              </p>
              <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-amber-900">
                {SITE_PROFILE.placeholders.sampleCertificateFile}
              </p>
              <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-center gap-2 text-[11px] text-slate-700">
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Nama Peserta &amp; Tanggal Tes
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Skor Section 1, 2, 3 &amp; Total (310–677)
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Kode Credential &amp; Link Verifikasi
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section Testimoni: hanya tampil jika data testimoni nyata yang disetujui Admin tersedia */}
      {testimonials.length > 0 && (
        <section
          aria-labelledby="testimoni-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2
                id="testimoni-heading"
                className="text-xl font-extrabold text-slate-900"
              >
                Testimoni Peserta Terverifikasi
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Ulasan asli dari peserta yang telah menyelesaikan TOEFL ITP®
                Prediction Test di digilearn.id.
              </p>
            </div>
            {averageRating && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>
                  {averageRating} / 5.0 ({testimonials.length} ulasan)
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTestimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700"
              >
                <div>
                  <div
                    className="mb-2 flex items-center gap-0.5"
                    aria-label={`Rating ${t.rating} dari 5 bintang`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= t.rating
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p>&ldquo;{t.comment}&rdquo;</p>
                </div>
                <footer className="mt-3 border-t border-slate-200 pt-2">
                  <p className="font-bold text-slate-900">{t.displayName}</p>
                  <p className="text-slate-500">
                    {t.participantRole || "Peserta"}
                    {t.totalScoreSnapshot
                      ? ` · Skor ${t.totalScoreSnapshot}`
                      : ""}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>

          {totalSlides > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Slide {safeSlide + 1} dari {totalSlides} (maks.{" "}
                {TESTIMONIALS_PER_SLIDE} testimoni per halaman)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) =>
                      prev <= 0 ? totalSlides - 1 : prev - 1
                    )
                  }
                  aria-label="Slide testimoni sebelumnya"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalSlides }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Pilih slide testimoni ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === safeSlide
                          ? "w-6 bg-brand-600"
                          : "w-2.5 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) =>
                      prev >= totalSlides - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Slide testimoni berikutnya"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
