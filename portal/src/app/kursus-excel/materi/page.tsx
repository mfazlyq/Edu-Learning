import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";
import ExcelMateriClient from "@/components/ExcelMateriClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal Materi Kursus Excel | Digilearn",
  description:
    "Portal belajar peserta Kursus Excel PT. Digilearn Technology Indonesia: video pendamping, unduh file latihan .xlsx, periksa tugas otomatis, dan klaim sertifikat resmi.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function KursusExcelMateriPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; token?: string }>;
}) {
  const [resolvedParams, setting, user] = await Promise.all([
    searchParams,
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableExcelCourse && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Portal Materi Kursus Excel"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  return (
    <>
      {!features.enableExcelCourse && isAdmin && (
        <AdminPreviewBanner featureLabel="Portal Materi Kursus Excel (/kursus-excel/materi)" />
      )}
      <ExcelMateriClient
        initialCode={resolvedParams.code || ""}
        initialToken={resolvedParams.token || ""}
        whatsappNumber={whatsappNumber}
        isAdminSession={isAdmin}
      />
    </>
  );
}
