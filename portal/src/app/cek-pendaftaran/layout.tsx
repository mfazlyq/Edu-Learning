import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cek Status Pendaftaran & Pembayaran | Digilearn",
  description:
    "Cek status pendaftaran peserta, unggah bukti pembayaran manual, dan lihat status persetujuan akses TOEFL Prediction Test PT. Digilearn Technology Indonesia.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function CekPendaftaranLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
