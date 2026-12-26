import Link from "next/link";
import { ArrowLeft, Award, Eye, MessageCircle, Wrench } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";

export function AdminPreviewBanner({ featureLabel }: { featureLabel: string }) {
  return (
    <div className="no-print border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:px-2">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Mode Preview Admin:</strong> Halaman{" "}
            <strong>{featureLabel}</strong> saat ini <strong>NONAKTIF</strong>{" "}
            untuk pengunjung umum.
          </span>
        </div>
        <Link
          href="/admin?tab=SETTINGS"
          className="font-bold text-amber-900 underline underline-offset-4 hover:text-amber-700"
        >
          Kelola Visibilitas Menu →
        </Link>
      </div>
    </div>
  );
}

export default function FeatureUnavailableView({
  featureName,
  businessName,
  whatsappNumber,
  enableToefl,
}: {
  featureName: string;
  businessName: string;
  whatsappNumber: string;
  enableToefl: boolean;
}) {
  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Halo Admin ${businessName}, saya ingin menanyakan jadwal rilis layanan ${featureName}.`
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Wrench className="h-7 w-7" />
        </div>
        <span className="mt-4 inline-block rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
          Dalam Pengembangan · Segera Hadir
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Layanan {featureName} Sedang Dipersiapkan
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
          Saat ini {businessName} sedang menyempurnakan modul{" "}
          <strong>{featureName}</strong> agar siap digunakan secara optimal.
          Silakan gunakan layanan aktif yang sudah tersedia atau hubungi admin
          untuk informasi lebih lanjut.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {enableToefl && (
            <Link
              href="/toefl"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              <Award className="h-4 w-4" />
              Buka TOEFL ITP Prediction Test
            </Link>
          )}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            Tanya Admin WhatsApp
          </a>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
