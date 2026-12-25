import type { Metadata } from "next";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { resolvePromoConfig } from "@/lib/promo";
import Navbar from "@/components/Navbar";
import { PromoBanner } from "@/components/PromoPriceVisual";
import Footer from "@/components/Footer";
import FloatingWhatsAppWidget from "@/components/FloatingWhatsAppWidget";
import { DigitalCircuitBackdrop } from "@/components/motion/MotionPrimitives";
import { SITE_PROFILE, SITE_URL } from "@/lib/site-profile";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TOEFL ITP Prediction Test Online Rp89.999 | Digilearn",
    template: "%s",
  },
  description:
    "Platform pembelajaran digital PT. Digilearn Technology Indonesia: TOEFL ITP Prediction Test online Rp89.999 dengan 2x kesempatan, E-Book 5 bab, dan sertifikat terverifikasi token.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PT. Digilearn Technology Indonesia",
    url: SITE_URL,
    images: [{ url: "/icon-192.png", width: 192, height: 192 }],
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [setting, user] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const supportEmail =
    setting?.supportEmail || "digilearntechnology@gmail.com";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const promo = resolvePromoConfig(setting);

  const officialDomainEmail =
    supportEmail || SITE_PROFILE.contact.officialDomainEmail;
  const sameAs = [
    SITE_PROFILE.contact.instagramUrl,
    SITE_PROFILE.contact.tiktokUrl,
  ].filter(Boolean);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: businessName,
    url: SITE_URL,
    logo: `${SITE_URL}/icon-192.png`,
    ...(officialDomainEmail ? { email: officialDomainEmail } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: businessName,
    alternateName: "Digilearn",
    url: SITE_URL,
  };

  return (
    <html lang="id">
      <body className="relative flex min-h-screen flex-col overflow-x-clip antialiased">
        <DigitalCircuitBackdrop fixed />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
        <Navbar businessName={businessName} features={features} user={user} />
        <PromoBanner promo={promo} />
        <main className="relative z-10 flex-1">{children}</main>
        <Footer
          businessName={businessName}
          supportEmail={supportEmail}
          whatsappNumber={whatsappNumber}
          features={features}
        />
        <FloatingWhatsAppWidget
          businessName={businessName}
          whatsappNumber={whatsappNumber}
          features={features}
        />
      </body>
    </html>
  );
}
