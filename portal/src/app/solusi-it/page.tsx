import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import ItSolutionsClient from "@/components/ItSolutionsClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export default async function SolusiItPage() {
  const [setting, user] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableWebSolutions && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Pembuatan Website & Sistem Informasi"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  return (
    <>
      {!features.enableWebSolutions && isAdmin && (
        <AdminPreviewBanner featureLabel="Web & Sistem Informasi (/solusi-it)" />
      )}
      <ItSolutionsClient
        businessName={businessName}
        whatsappNumber={whatsappNumber}
      />
    </>
  );
}
