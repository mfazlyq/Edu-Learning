import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { formatRupiah } from "@/lib/constants";
import LmsLeadFormClient from "@/components/LmsLeadFormClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";
import {
  CheckCircle2,
  Database,
  HardDriveDownload,
  Lock,
  Server,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LmsPage() {
  const [packages, setting, user] = await Promise.all([
    prisma.lmsPackage.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableLmsServices && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Instalasi & Sewa LMS Lembaga"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  return (
    <>
      {!features.enableLmsServices && isAdmin && (
        <AdminPreviewBanner featureLabel="Layanan LMS Lembaga (/lms)" />
      )}
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
          <Server className="h-3.5 w-3.5" />
          Layanan Instalasi dan Sewa LMS
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Solusi LMS Terkelola untuk Sekolah & Kampus Tanpa Bangun Tim Teknis
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Model sewa kami serupa pola layanan cloud untuk lembaga pendidikan
          seperti SEVIMA—namun{" "}
          <strong className="text-slate-900">
            fokus awal hanya pada sistem pembelajaran (LMS)
          </strong>
          , bukan sistem akademik (SIAKAD) penuh. Cocok untuk sekolah dan kampus
          yang ingin cepat online dengan biaya terjangkau.
        </p>
      </div>

      {/* Technical Pillars (POV Software Engineer) */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Database className="h-6 w-6 text-brand-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Instalasi & DB Terpisah
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Setiap sekolah/kampus mendapat direktori, <code>moodledata</code>,
            dan database PostgreSQL 17 terisolasi.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Lock className="h-6 w-6 text-emerald-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            HTTPS, Firewall & 2FA
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Wajib SSL/HTTPS, pembatasan port UFW, serta autentikasi dua langkah
            untuk seluruh akun administrator.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <HardDriveDownload className="h-6 w-6 text-purple-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Backup Off-Site & Restore Drill
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Backup harian dikirim ke penyimpanan luar server dan diuji pemulihan
            secara berkala tiap bulan.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ShieldCheck className="h-6 w-6 text-amber-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Moodle 5.3 LTS + Uji Beban
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Stack VPS Linux, Nginx, PHP 8.4 (sodium, max_input_vars 5000), cron
            tiap menit, dan uji beban sebelum rilis kapasitas.
          </p>
        </div>
      </div>

      {/* Packages */}
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {packages.map((pkg) => {
          let features: string[] = [];
          try {
            features = JSON.parse(pkg.features) as string[];
          } catch {
            features = [];
          }
          return (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm ${
                pkg.isRecommended
                  ? "border-brand-600 bg-brand-50/40 ring-1 ring-brand-600"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {pkg.serviceModel === "INSTALL_PROJECT"
                      ? "Sekali Bayar"
                      : pkg.serviceModel === "RENT_MONTHLY"
                        ? "Bulanan"
                        : "Tahunan"}
                  </span>
                  {pkg.isRecommended && (
                    <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Paling Diminati
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">
                  {pkg.name}
                </h2>
                <p className="mt-3 text-3xl font-extrabold text-slate-900">
                  {formatRupiah(pkg.price)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Kapasitas hingga {pkg.maxUsers} pengguna aktif
                </p>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                  {features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trademark & Data Ownership Notice */}
      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
        <strong>Catatan Kepatuhan Merek Dagang & Kepemilikan Data:</strong>{" "}
        Layanan ini dipromosikan secara resmi sebagai{" "}
        <strong>&ldquo;Layanan Instalasi dan Sewa LMS&rdquo;</strong>. Pemakaian
        merek dagang Moodle untuk materi promosi komersial mengikuti kebijakan
        izin tertulis / kemitraan resmi. Setiap lembaga memperoleh perjanjian
        layanan yang menjamin kepemilikan data akademik lembaga, hak ekspor
        backup, serta perlindungan data pribadi peserta.
      </div>

      {/* Lead Form */}
      <div className="mt-10">
        <LmsLeadFormClient
          packages={packages}
          whatsappNumber={whatsappNumber}
        />
      </div>
    </div>
    </>
  );
}
