import type { Metadata } from "next";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsAppWidget from "@/components/FloatingWhatsAppWidget";

export const metadata: Metadata = {
  title:
    "PT. Digilearn Technology Indonesia — Digital Learning, English Training & Layanan Sewa LMS",
  description:
    "Platform pembelajaran digital PT. Digilearn Technology Indonesia: kelas online, TOEFL ITP Prediction Test bersertifikat, serta layanan instalasi dan sewa LMS terisolasi untuk sekolah dan kampus.",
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

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar businessName={businessName} features={features} user={user} />
        <main className="flex-1">{children}</main>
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
