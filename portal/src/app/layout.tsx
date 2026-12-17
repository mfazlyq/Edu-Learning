import type { Metadata } from "next";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsAppWidget from "@/components/FloatingWhatsAppWidget";
import { DigitalCircuitBackdrop } from "@/components/motion/MotionPrimitives";
import { SITE_PROFILE, SITE_URL } from "@/lib/site-profile";

export const metadata: Metadata = {
  title: {
    default: "TOEFL ITP Prediction Test Online Rp89.999 | Digilearn",
    template: "%s",
  },
  description:
    "Platform pembelajaran digital PT. Digilearn Technology Indonesia: TOEFL ITP Prediction Test online Rp89.999 dengan 2x kesempatan, E-Book 5 bab, dan sertifikat terverifikasi token.",
  icons: {
    icon: "/images/digilearn-logo.jpg",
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
    logo: `${SITE_URL}/images/digilearn-logo.jpg`,
    ...(officialDomainEmail ? { email: officialDomainEmail } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <html lang="id">
      <body className="relative flex min-h-screen flex-col overflow-x-clip antialiased">
        <DigitalCircuitBackdrop fixed />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
        <Navbar businessName={businessName} features={features} user={user} />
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
