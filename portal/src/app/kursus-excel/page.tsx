import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { getServicePromoPricing, resolvePromoConfig } from "@/lib/promo";
import { EXCEL_COURSE_PRICE } from "@/lib/excel-course";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";
import ExcelCourseSalesClient from "@/components/ExcelCourseSalesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kursus Excel untuk Tes Kerja & Kantoran | Digilearn",
  description:
    "Kursus Microsoft Excel praktis 5 modul untuk tes kerja Admin, HR, Finance, dan mahasiswa tingkat akhir. Lengkap dengan 6 file latihan .xlsx, pemeriksa tugas otomatis, dan sertifikat terverifikasi PT. Digilearn Technology Indonesia.",
  alternates: {
    canonical: "https://digilearn.id/kursus-excel",
  },
  openGraph: {
    title: "Kursus Excel untuk Tes Kerja & Kantoran | Digilearn",
    description:
      "Siap menghadapi tes Excel masuk kerja: Data Cleaning, VLOOKUP/XLOOKUP, SUMIFS, PivotTable & Dashboard, plus Studi Kasus Gaji & Stok Gudang.",
    url: "https://digilearn.id/kursus-excel",
    type: "website",
  },
};

export default async function KursusExcelPage() {
  const [setting, user, approvedTestimonials] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
    prisma.excelTestimonial.findMany({
      where: { isApproved: true },
      select: {
        id: true,
        displayName: true,
        participantRole: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const features = resolveFeatureFlags(setting);
  const promo = resolvePromoConfig(setting);
  const excelPricing = getServicePromoPricing(
    "EXCEL_COURSE",
    EXCEL_COURSE_PRICE,
    promo
  );
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableExcelCourse && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Kursus Excel untuk Tes Kerja & Kantoran"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  const totalReviews = approvedTestimonials.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            approvedTestimonials.reduce((acc, item) => acc + item.rating, 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "Kursus Excel untuk Tes Kerja & Kantoran",
    description:
      "Pelatihan praktik Microsoft Excel 5 modul: Fondasi & Data Cleaning, Rumus Logika & Pencarian Data, Agregasi & Analisis Laporan, PivotTable & Mini Dashboard, dan Simulasi Studi Kasus Tes Kerja.",
    provider: {
      "@type": "Organization",
      name: "PT. Digilearn Technology Indonesia",
      url: "https://digilearn.id",
    },
    offers: {
      "@type": "Offer",
      price: String(excelPricing.finalPrice),
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: "https://digilearn.id/kursus-excel",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      {!features.enableExcelCourse && isAdmin && (
        <AdminPreviewBanner featureLabel="Kursus Excel (/kursus-excel)" />
      )}
      <ExcelCourseSalesClient
        whatsappNumber={whatsappNumber}
        promo={promo}
        testimonials={approvedTestimonials.map((t) => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
        }))}
        averageRating={averageRating}
        totalReviews={totalReviews}
      />
    </>
  );
}
