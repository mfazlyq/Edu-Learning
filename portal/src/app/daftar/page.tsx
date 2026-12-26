import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import {
  formatPromoBadgeLabel,
  getServicePromoPricing,
  resolvePromoConfig,
} from "@/lib/promo";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  TOEFL_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import { MessageCircle } from "lucide-react";
import RegistrationFormClient from "@/components/RegistrationFormClient";
import PaymentFlowAndSlaSection from "@/components/PaymentFlowAndSlaSection";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";
import { SITE_PROFILE } from "@/lib/site-profile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar Pelatihan & Sertifikasi | Digilearn",
  description:
    "Formulir pendaftaran TOEFL ITP Prediction Test (Rp89.999) dan Kursus Excel untuk Tes Kerja (Rp49.999) PT. Digilearn Technology Indonesia via Transfer Bank BCA.",
};

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{
    courseId?: string;
    serviceType?: string;
    ref?: string;
  }>;
}) {
  const params = await searchParams;

  const [courses, setting, user] = await Promise.all([
    prisma.course.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        category: true,
        priceSingle: true,
        pricePackage: true,
        learningMode: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (
    !features.enableToefl &&
    !features.enableExcelCourse &&
    !features.enableOnlineClasses &&
    !isAdmin
  ) {
    return (
      <FeatureUnavailableView
        featureName="Pendaftaran Program"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={false}
      />
    );
  }

  const paymentInfo = {
    bankName: setting?.bankName || "BCA",
    bankAccountNumber: setting?.bankAccountNumber || "0000000000",
    bankAccountName:
      setting?.bankAccountName?.trim() ||
      SITE_PROFILE.placeholders.bankAccountOwner,
    qrisLabel: setting?.qrisLabel || "QRIS PT. Digilearn Technology Indonesia",
    qrisPayload: setting?.qrisPayload || null,
    whatsappNumber,
  };

  const allowClasses = features.enableOnlineClasses || isAdmin;
  const allowToefl = features.enableToefl || isAdmin;
  const allowExcel = features.enableExcelCourse || isAdmin;
  const promo = resolvePromoConfig(setting);

  const isExcelInitial = params.serviceType === "EXCEL_COURSE" && allowExcel;
  const initialFlowPrice = isExcelInitial
    ? EXCEL_COURSE_PRICE_DEFAULT
    : TOEFL_PRICE_DEFAULT;
  const initialPricing = getServicePromoPricing(
    isExcelInitial ? "EXCEL_COURSE" : "TOEFL_PREDICTION",
    initialFlowPrice,
    promo
  );
  const promoNote = initialPricing.hasPromo
    ? ` [${formatPromoBadgeLabel(
        initialPricing.promoTheme,
        initialPricing.discountPct
      )}]`
    : "";

  const quickWaDaftarUrl = buildWhatsAppUrl(
    whatsappNumber,
    isExcelInitial
      ? `Halo Admin, saya mau daftar Kursus Excel ${formatRupiah(initialPricing.finalPrice)}${promoNote}`
      : `Halo Admin ${businessName}, saya ingin mendaftar pelatihan/sertifikasi (${formatRupiah(
          initialPricing.finalPrice
        )}${promoNote}). Mohon dibantu proses pendaftarannya.`
  );

  return (
    <>
      {!features.enableToefl &&
        !features.enableExcelCourse &&
        !features.enableOnlineClasses &&
        isAdmin && (
        <AdminPreviewBanner featureLabel="Formulir Pendaftaran (/daftar)" />
      )}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Formulir Pendaftaran Peserta
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Pilih program pelatihan yang tersedia (harga menyesuaikan otomatis
            sesuai program pilihan Anda). Pembayaran sementara melalui Transfer
            Bank BCA atau langsung lewat Admin dengan melampirkan bukti transfer
            (QRIS masih dalam proses pengajuan).
          </p>
        </div>

        {/* Opsi Pendaftaran Cepat via WhatsApp Admin */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Pendaftaran Cepat via WhatsApp Admin
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-950 sm:text-sm">
              Ingin dibantu daftar langsung oleh admin? Klik tombol di samping
              untuk mendaftar &amp; konfirmasi via WhatsApp, atau isi formulir
              otomatis di bawah ini.
            </p>
          </div>
          <a
            href={quickWaDaftarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Daftar via WhatsApp Admin
          </a>
        </div>

        <div className="mb-6">
          <PaymentFlowAndSlaSection
            bankName={paymentInfo.bankName}
            bankAccountNumber={paymentInfo.bankAccountNumber}
            bankAccountName={paymentInfo.bankAccountName}
            priceAmount={null}
            compact
          />
        </div>

        <RegistrationFormClient
          courses={courses}
          paymentInfo={paymentInfo}
          initialCourseId={params.courseId}
          initialServiceType={params.serviceType}
          initialRef={params.ref}
          allowClasses={allowClasses}
          allowToefl={allowToefl}
          allowExcel={allowExcel}
          promo={promo}
        />
      </div>
    </>
  );
}
