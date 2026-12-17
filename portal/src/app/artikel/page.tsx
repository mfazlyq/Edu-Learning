import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, FileText, Sparkles } from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";

export const metadata: Metadata = {
  title: "Artikel & Panduan Belajar TOEFL Prediction | Digilearn",
  description:
    "Ruang artikel dan panduan edukasi persiapan TOEFL ITP Prediction (Listening, Structure, Reading) dari PT. Digilearn Technology Indonesia.",
};

export interface GuideArticleMeta {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  category: string;
}

// Isi daftar ini saat artikel edukasi resmi sudah dipublikasikan oleh tim editorial Digilearn.
const PUBLISHED_ARTICLES: GuideArticleMeta[] = [];

const PLANNED_TOPICS = [
  "Strategi Memahami Pola Dialog Listening Part A, B, dan C",
  "Checklist Kesalahan Umum Structure & Written Expression (Nomor 1–40)",
  "Manajemen Waktu 55 Menit untuk 5 Teks Reading Comprehension",
  "Memahami Cara Konversi Skor TOEFL Prediction Skala 310–677",
];

export default function ArtikelPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
          <BookOpen className="h-3.5 w-3.5" />
          Pusat Edukasi &amp; Artikel
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Artikel &amp; Panduan Persiapan TOEFL Prediction
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Halaman ini disiapkan oleh {SITE_PROFILE.brandName} sebagai indeks
          artikel edukasi bahasa Inggris, tips persiapan asesmen, dan panduan
          belajar terstruktur.
        </p>

        {PUBLISHED_ARTICLES.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {PUBLISHED_ARTICLES.map((post) => (
              <article
                key={post.slug}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="text-xs font-bold text-brand-700">
                  {post.category}
                </span>
                <h2 className="mt-1 text-base font-bold text-slate-900">
                  {post.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {post.summary}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Topik Panduan Dalam Penyusunan Editorial
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Artikel blog publik sedang disiapkan dan akan diterbitkan
                  secara bertahap. Sambil menunggu, Anda sudah dapat mengakses
                  materi belajar aktif yang tersedia di portal:
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700 sm:text-sm">
                  {PLANNED_TOPICS.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/toefl/materi"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
              >
                <BookOpen className="h-4 w-4" />
                Baca Preview Bab 1 E-Book TOEFL
              </Link>
              <Link
                href="/toefl?pack=quick-sim#paket-ujian"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                <Sparkles className="h-4 w-4 text-amber-700" />
                Coba Simulasi Gratis (15 Soal)
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
