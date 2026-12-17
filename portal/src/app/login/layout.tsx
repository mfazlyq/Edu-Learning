import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk Portal Peserta & Admin | Digilearn",
  description:
    "Halaman login akun peserta, pengajar, dan administrator portal PT. Digilearn Technology Indonesia.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
