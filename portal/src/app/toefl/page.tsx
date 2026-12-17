import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import ToeflExamClient from "@/components/ToeflExamClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export default async function ToeflPage() {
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
        featureName="TOEFL ITP® Prediction Test"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={false}
      />
    );
  }

  return (
    <>
      {!features.enableToefl && isAdmin && (
        <AdminPreviewBanner featureLabel="TOEFL ITP® Prediction Test (/toefl)" />
      )}
      <ToeflExamClient />
    </>
  );
}
