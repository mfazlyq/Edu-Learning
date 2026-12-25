import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { resolvePromoConfig } from "@/lib/promo";
import KategoriCatalogClient from "@/components/KategoriCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kategori Program & Course | Digilearn",
  description:
    "Pilih kategori program belajar, sertifikasi TOEFL ITP Prediction, kursus Microsoft Excel tes kerja, kelas online, dan layanan digital PT. Digilearn Technology Indonesia.",
  alternates: {
    canonical: "https://digilearn.id/kategori",
  },
};

export default async function KategoriPage() {
  const [setting, user, activeOnlineCourseCount] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
    prisma.course.count({ where: { isActive: true } }),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const features = resolveFeatureFlags(setting);
  const promo = resolvePromoConfig(setting);
  const isAdmin = user?.role === "ADMIN";

  return (
    <KategoriCatalogClient
      features={features}
      promo={promo}
      isAdmin={isAdmin}
      businessName={businessName}
      whatsappNumber={whatsappNumber}
      activeOnlineCourseCount={activeOnlineCourseCount}
    />
  );
}
