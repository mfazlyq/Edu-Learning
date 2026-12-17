import Link from "next/link";
import { ShieldCheck, BookOpen, Server } from "lucide-react";
import type { FeatureFlags } from "@/lib/features";

interface FooterProps {
  businessName: string;
  supportEmail: string;
  whatsappNumber: string;
  features: FeatureFlags;
}

export default function Footer({
  businessName,
  supportEmail,
  whatsappNumber,
  features,
}: FooterProps) {
  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="inline-block rounded-lg bg-white px-2.5 py-1.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/digilearn-logo.jpg"
                alt={businessName}
                className="h-8 w-auto object-contain"
              />
            </div>
            <h3 className="mt-3 text-base font-bold text-white">
              {businessName}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Digital Learning, English Training &amp; Assessment, TOEFL ITP
              Prediction Test bersertifikat, serta{" "}
              <strong className="text-slate-200">
                Layanan Instalasi dan Sewa LMS
              </strong>{" "}
              untuk sekolah dan kampus.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Layanan Utama
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              {features.enableWebSolutions && (
                <li>
                  <Link href="/solusi-it" className="hover:text-white">
                    Jasa Web &amp; Sistem Informasi Custom
                  </Link>
                </li>
              )}
              {features.enableLmsServices && (
                <li>
                  <Link href="/lms" className="hover:text-white">
                    Instalasi &amp; Sewa LMS Sekolah/Kampus
                  </Link>
                </li>
              )}
              {features.enableToefl && (
                <>
                  <li>
                    <Link href="/toefl" className="hover:text-white">
                      TOEFL ITP® Prediction Test
                    </Link>
                  </li>
                  <li>
                    <Link href="/toefl/materi" className="hover:text-white">
                      E-Book Panduan Materi TOEFL (PDF)
                    </Link>
                  </li>
                </>
              )}
              {features.enableOnlineClasses && (
                <li>
                  <Link href="/kelas" className="hover:text-white">
                    Katalog Kelas Online (3 Konsep Belajar)
                  </Link>
                </li>
              )}
              <li>
                <Link href="/cek-pendaftaran" className="hover:text-white">
                  Cek Status &amp; Verifikasi Sertifikat
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Kepatuhan & Kontak
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
              <li className="flex items-start gap-2">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong className="text-slate-200">Batas Layanan:</strong>{" "}
                  Seluruh kelas adalah pendampingan belajar, bukan joki tugas
                  atau ujian.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-slate-200">Data & PDP:</strong>{" "}
                  Kepemilikan data lembaga terjaga; peserta di bawah umur wajib
                  persetujuan orang tua/wali.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Server className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>
                  <strong className="text-slate-200">Merek Dagang:</strong>{" "}
                  Dipromosikan sebagai Layanan Instalasi & Sewa LMS; penggunaan
                  merek dagang Moodle mengikuti kebijakan izin/kemitraan resmi.
                </span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-slate-400">
              Email: {supportEmail} · WhatsApp: +{whatsappNumber}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {businessName}. Solusi Sistem Digital,
          LMS Lembaga &amp; Sertifikasi Kompetensi.
        </div>
      </div>
    </footer>
  );
}
