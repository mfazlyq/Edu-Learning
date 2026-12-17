import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_PROFILE } from "@/lib/site-profile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | PT. Digilearn Technology Indonesia",
  description:
    "Kebijakan privasi dan perlindungan data pribadi peserta layanan PT. Digilearn Technology Indonesia sesuai prinsip UU PDP termasuk persetujuan orang tua/wali untuk peserta di bawah 18 tahun.",
};

export default async function KebijakanPrivasiPage() {
  const setting = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  const businessName = setting?.businessName || SITE_PROFILE.brandName;
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const officialEmail =
    setting?.supportEmail || SITE_PROFILE.contact.officialDomainEmail;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          <Lock className="h-3.5 w-3.5" />
          Perlindungan Data Pribadi
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Kebijakan Privasi — {businessName}
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Disusun untuk menjaga transparansi pengumpulan, penggunaan, dan
          perlindungan data pribadi pengguna di digilearn.id.
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Data yang Dikumpulkan Seperlunya
            </h2>
            <p className="mt-1.5">
              Kami hanya mengumpulkan data yang diperlukan untuk administrasi
              layanan, verifikasi pembayaran, penerbitan sertifikat TOEFL
              Prediction, dan komunikasi layanan: nama lengkap, alamat email,
              nomor WhatsApp, status peserta, bukti pembayaran (jika diunggah),
              serta riwayat skor ujian.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Tujuan Pemrosesan Data &amp; Verifikasi Sertifikat
            </h2>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
              <li>
                Memvalidasi pendaftaran, pembayaran manual, dan akses 2x
                kesempatan ujian menggunakan kode pendaftaran dan token akses.
              </li>
              <li>
                Mencetak nama peserta serta skor konversi ke sertifikat PDF dan
                memungkinkan verifikasi keaslian sertifikat menggunakan kode
                sertifikat beserta token verifikasi resmi.
              </li>
              <li>
                Kami tidak memperjualbelikan data pribadi peserta kepada pihak
                ketiga untuk kepentingan pemasaran di luar layanan{" "}
                {businessName}.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Perlindungan Data Anak di Bawah 18 Tahun
            </h2>
            <p className="mt-1.5">
              Sesuai prinsip perlindungan data pribadi Indonesia (UU PDP),
              peserta yang berusia di bawah 18 tahun wajib menyertakan nama dan
              kontak orang tua/wali serta memperoleh persetujuan orang tua/wali
              sebelum mengirimkan data pribadi melalui formulir pendaftaran.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              4. Keamanan Token, Penyimpanan &amp; Retensi Data
            </h2>
            <p className="mt-1.5">
              Akses sertifikat dan status pendaftaran dilindungi oleh kombinasi
              kode dan token verifikasi rahasia. Masa penyimpanan/retensi serta
              prosedur permintaan penghapusan data:{" "}
              <strong>{SITE_PROFILE.placeholders.dataRetentionPolicy}</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              5. Permintaan Akses, Perbaikan, atau Penghapusan Data
            </h2>
            <p className="mt-1.5">
              Peserta atau orang tua/wali dapat mengajukan perbaikan nama atau
              permintaan terkait data pribadi melalui Email:{" "}
              <strong>{officialEmail}</strong> atau WhatsApp Admin: +
              {whatsappNumber}.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            href="/syarat-ketentuan"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Syarat &amp; Ketentuan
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
