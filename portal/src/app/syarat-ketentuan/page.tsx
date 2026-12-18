import type { Metadata } from "next";
import Link from "next/link";
import { Scale } from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | PT. Digilearn Technology Indonesia",
  description:
    "Syarat dan ketentuan layanan TOEFL ITP Prediction Test, aturan 2x kesempatan ujian, pembayaran manual, refund/reschedule, dan batas penggunaan sertifikat PT. Digilearn Technology Indonesia.",
};

export default function SyaratKetentuanPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          <Scale className="h-3.5 w-3.5" />
          Ketentuan Layanan
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Syarat &amp; Ketentuan Layanan — {SITE_PROFILE.brandName}
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Berlaku untuk seluruh layanan di portal digilearn.id yang dikelola
          oleh {SITE_PROFILE.brandName}.
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Ruang Lingkup Layanan &amp; Status Prediction
            </h2>
            <p className="mt-1.5">
              Program TOEFL ITP® Prediction Test yang diselenggarakan{" "}
              {SITE_PROFILE.brandName} merupakan asesmen simulasi dan latihan
              persiapan bahasa Inggris online (140 soal untuk Paket Final Test;
              15 soal preview untuk Simulasi Gratis). Sertifikat yang diterbitkan
              bukan sertifikat resmi ETS/IIEF. Penerimaan sertifikat untuk
              kebutuhan akademik, kerja, CPNS, BUMN, atau beasiswa bergantung
              sepenuhnya pada kebijakan instansi tujuan peserta.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Integritas Akademik (Anti-Joki)
            </h2>
            <p className="mt-1.5">
              Seluruh peserta wajib mengerjakan asesmen dan mengikuti program
              pembelajaran secara mandiri dan jujur. {SITE_PROFILE.brandName}{" "}
              tidak menyediakan dan melarang keras praktik perjokian tugas atau
              ujian. Kunci jawaban tidak ditampilkan setelah ujian selesai.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Pendaftaran, Pembayaran Manual &amp; Verifikasi Admin
            </h2>
            <p className="mt-1.5">
              Pendaftaran paket berbayar (Rp 89.999) untuk sementara diproses
              melalui transfer bank BCA atau langsung melalui WhatsApp Admin
              dengan melampirkan bukti transfer (pembayaran QRIS BCA masih dalam
              proses pengajuan merchant). Verifikasi bukti bayar dilakukan
              secara manual oleh Admin dengan SLA{" "}
              {SITE_PROFILE.placeholders.paymentSlaHours} pada jam layanan{" "}
              {SITE_PROFILE.placeholders.adminServiceHours}. Token akses
              dikirimkan melalui {SITE_PROFILE.placeholders.tokenDeliveryChannel}{" "}
              dan tes dapat dimulai {SITE_PROFILE.placeholders.examStartTiming}.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              4. Kuota 2x Kesempatan, Masa Berlaku Token &amp; Sertifikat
            </h2>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
              <li>
                Setiap pendaftaran yang telah disetujui memperoleh 2x kesempatan
                ujian pada paket soal yang sama, dengan nilai tertinggi masuk ke
                sertifikat PDF.
              </li>
              <li>
                Jeda antarpercobaan:{" "}
                <strong>{SITE_PROFILE.placeholders.attemptGapPolicy}</strong>.
              </li>
              <li>
                Masa berlaku token akses:{" "}
                <strong>{SITE_PROFILE.placeholders.tokenExpiryPolicy}</strong>.
              </li>
              <li>
                Waktu terbit sertifikat:{" "}
                <strong>
                  {SITE_PROFILE.placeholders.certificateTurnaround}
                </strong>
                ; masa berlaku sertifikat:{" "}
                <strong>{SITE_PROFILE.placeholders.certificateValidity}</strong>.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              5. Kebijakan Refund, Reschedule &amp; Gangguan Teknis
            </h2>
            <p className="mt-1.5">
              {SITE_PROFILE.placeholders.refundReschedulePolicy}
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              6. Peserta di Bawah Usia 18 Tahun
            </h2>
            <p className="mt-1.5">
              Peserta berusia di bawah 18 tahun wajib mencantumkan data serta
              memperoleh persetujuan orang tua/wali sah sebelum mendaftar dan
              mengirimkan data melalui formulir portal.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            href="/daftar?serviceType=TOEFL_PREDICTION"
            className="inline-flex items-center rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            Lanjut ke Formulir Pendaftaran
          </Link>
          <Link
            href="/kebijakan-privasi"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Baca Kebijakan Privasi
          </Link>
          <Link
            href="/tentang"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Tentang Perusahaan
          </Link>
        </div>
      </div>
    </div>
  );
}
