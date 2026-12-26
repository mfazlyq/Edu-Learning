import Link from "next/link";
import { ShieldCheck, BookOpen, Server } from "lucide-react";
import type { FeatureFlags } from "@/lib/features";
import { SITE_PROFILE } from "@/lib/site-profile";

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
  const officialEmailDisplay =
    supportEmail || SITE_PROFILE.contact.officialDomainEmail;

  const hasSocial =
    Boolean(SITE_PROFILE.contact.instagramUrl) ||
    Boolean(SITE_PROFILE.contact.tiktokUrl);

  return (
    <footer className="no-print relative z-10 mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
                    Sistem Informasi &amp; Solusi IT Custom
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
                    <Link href="/kategori" className="hover:text-white">
                      Program &amp; Layanan
                    </Link>
                  </li>
                  <li>
                    <Link href="/toefl" className="hover:text-white">
                      TOEFL ITP Prediction Test
                    </Link>
                  </li>
                  <li>
                    <Link href="/toefl?tab=ebook" className="hover:text-white">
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
              {features.enableExcelCourse && (
                <li>
                  <Link href="/kursus-excel" className="hover:text-white">
                    Kursus Excel untuk Tes Kerja
                  </Link>
                </li>
              )}
              {features.enableWebsiteService && (
                <li>
                  <Link href="/pembuatan-website" className="hover:text-white">
                    Jasa Pembuatan Website (Sekolah, Lembaga &amp; Bisnis)
                  </Link>
                </li>
              )}
              <li>
                <Link href="/cek-pendaftaran" className="hover:text-white">
                  Cek Status Pendaftaran
                </Link>
              </li>
              <li>
                <Link href="/cek-sertifikat" className="hover:text-white">
                  Verifikasi Sertifikat
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Perusahaan &amp; Legal
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/tentang" className="hover:text-white">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/artikel" className="hover:text-white">
                  Artikel &amp; Panduan Belajar
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-white">
                  Syarat &amp; Ketentuan
                </Link>
              </li>
              <li>
                <Link href="/kebijakan-privasi" className="hover:text-white">
                  Kebijakan Privasi
                </Link>
              </li>
            </ul>
            {hasSocial && (
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
                {SITE_PROFILE.contact.instagramUrl && (
                  <a
                    href={SITE_PROFILE.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 transition hover:border-slate-500 hover:text-white"
                  >
                    Instagram (@digilearntech.id)
                  </a>
                )}
                {SITE_PROFILE.contact.tiktokUrl && (
                  <a
                    href={SITE_PROFILE.contact.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 transition hover:border-slate-500 hover:text-white"
                  >
                    TikTok
                  </a>
                )}
              </div>
            )}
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
            <p className="mt-3 break-words text-xs text-slate-400">
              Email: {officialEmailDisplay}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              WhatsApp: +{whatsappNumber}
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
