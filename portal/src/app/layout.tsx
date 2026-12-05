import type { Metadata } from "next";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "EduCore — Pendampingan Belajar Digital & Layanan Sewa LMS",
  description:
    "Kelas online terjangkau untuk siswa & mahasiswa, TOEFL ITP Prediction Test bersertifikat, serta layanan instalasi dan sewa LMS terisolasi untuk sekolah dan kampus.",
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

  const businessName = setting?.businessName || "EduCore";
  const supportEmail = setting?.supportEmail || "support@educore.local";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar businessName={businessName} user={user} />
        <main className="flex-1">{children}</main>
        <Footer
          businessName={businessName}
          supportEmail={supportEmail}
          whatsappNumber={whatsappNumber}
        />
      </body>
    </html>
  );
}
