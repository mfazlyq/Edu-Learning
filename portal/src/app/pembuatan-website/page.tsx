import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { SITE_URL } from "@/lib/site-profile";
import WebsiteShowcaseClient from "@/components/WebsiteShowcaseClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jasa Pembuatan Website Sekolah, Lembaga & Bisnis | Digilearn",
  description:
    "Layanan pembuatan website profesional dari PT. Digilearn Technology Indonesia untuk sekolah, lembaga pelatihan, UMKM, perusahaan, dan komunitas.",
};

export default async function PembuatanWebsitePage() {
  const [setting, user] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableWebsiteService && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Jasa Pembuatan Website"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Jasa Pembuatan Website Sekolah, Lembaga & Bisnis",
    serviceType: "Jasa Pembuatan Website",
    description:
      "Layanan pembuatan website profesional untuk sekolah, lembaga pelatihan, UMKM, perusahaan, toko online, dan sistem informasi sederhana oleh tim PT. Digilearn Technology Indonesia.",
    url: `${SITE_URL}/pembuatan-website`,
    areaServed: "Indonesia",
    provider: {
      "@type": "Organization",
      name: businessName,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema).replace(/</g, "\\u003c"),
        }}
      />
      {!features.enableWebsiteService && isAdmin && (
        <AdminPreviewBanner featureLabel="Jasa Pembuatan Website (/pembuatan-website)" />
      )}
      <WebsiteShowcaseClient
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
        enableExcelCourse={features.enableExcelCourse}
      />
    </>
  );
}
