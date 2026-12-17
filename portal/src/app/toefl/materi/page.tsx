import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { TOEFL_EBOOK_CHAPTERS } from "@/lib/toefl-ebook";
import ToeflEbookClient from "@/components/ToeflEbookClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "E-Book Panduan TOEFL Prediction 5 Bab | Digilearn",
  description:
    "Preview gratis Bab 1 E-Book panduan strategi TOEFL ITP Prediction (Listening, Structure, Reading) dan akses penuh 5 bab siap unduh PDF oleh PT. Digilearn Technology Indonesia.",
};

export default async function ToeflMateriPage() {
  const [setting, user] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableToefl && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="E-Book & Materi TOEFL ITP® Prediction"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={false}
      />
    );
  }

  // Hanya kirim konten penuh bab preview ke HTML awal publik; bab berbayar dibuka lewat API /api/toefl/ebook
  const previewChapters = TOEFL_EBOOK_CHAPTERS.map((ch) =>
    ch.isPublicPreview
      ? ch
      : {
          id: ch.id,
          number: ch.number,
          title: ch.title,
          subtitle: ch.subtitle,
          readingMinutes: ch.readingMinutes,
          isPublicPreview: false,
          objectives: ch.objectives,
          concepts: [],
          drills: [],
        }
  );

  return (
    <>
      {!features.enableToefl && isAdmin && (
        <AdminPreviewBanner featureLabel="E-Book TOEFL (/toefl/materi)" />
      )}
      <ToeflEbookClient
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        isAdmin={isAdmin}
        previewChapters={previewChapters}
      />
    </>
  );
}
