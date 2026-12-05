import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LEARNING_MODES, formatRupiah } from "@/lib/constants";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [setting, featuredCourses, packages] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.course.findMany({
      where: { isActive: true },
      include: { instructor: { select: { name: true } } },
      take: 4,
      orderBy: { createdAt: "asc" },
    }),
    prisma.lmsPackage.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    }),
  ]);

  const businessName = setting?.businessName || "EduCore";

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/20 bg-brand-500/20 px-3.5 py-1 text-xs font-semibold text-brand-100">
                <GraduationCap className="h-4 w-4" />
                Dua Lini Layanan: Perorangan & Lembaga Pendidikan
              </span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Pembelajaran Digital Terjangkau & Layanan Sewa LMS Siap Pakai
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                {businessName} membantu siswa dan mahasiswa belajar terarah lewat
                3 pilihan konsep kelas serta TOEFL ITP Prediction Test, sekaligus
                membantu sekolah dan kampus memiliki LMS terisolasi tanpa harus
                membangun tim teknis sendiri.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/daftar?serviceType=FREE_TRIAL"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-900 shadow-lg transition hover:bg-brand-50"
                >
                  Coba Kelas Percobaan Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/lms"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Instalasi & Sewa LMS Lembaga
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <BookOpen className="h-7 w-7 text-blue-300" />
                <h3 className="mt-3 font-bold text-white">Kelas Online</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  Akuntansi, Manajemen, SI, TI, Matematika, B. Inggris, IPA, atau
                  request topik khusus per kelas/paket.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <Award className="h-7 w-7 text-amber-300" />
                <h3 className="mt-3 font-bold text-white">
                  TOEFL ITP Prediction
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  Tes simulasi bersertifikat untuk mahasiswa & umum (bukan skor
                  resmi ETS) dengan evaluasi tiap bagian.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <Layers className="h-7 w-7 text-emerald-300" />
                <h3 className="mt-3 font-bold text-white">
                  Instalasi LMS (By Project)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  Instalasi, konfigurasi Nginx/PHP 8.4/PostgreSQL 17, domain,
                  pelatihan, dan serah terima sekali bayar.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <Server className="h-7 w-7 text-purple-300" />
                <h3 className="mt-3 font-bold text-white">
                  Sewa LMS Berlangganan
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  Model cloud terkelola bulanan/tahunan (fokus pembelajaran, bukan
                  SIAKAD penuh) dengan database terpisah per lembaga.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiga Konsep Belajar */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tiga Konsep Belajar Sesuai Waktu & Kebutuhan
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Pilih pola belajar yang paling cocok untuk ritme Anda—mulai dari
            mandiri di LMS hingga bimbingan intensif penuh.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3.5">Aspek</th>
                <th className="px-5 py-3.5">Full Self Study</th>
                <th className="px-5 py-3.5">Mix Tatap Maya & Self Study</th>
                <th className="px-5 py-3.5">Full Tatap Maya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Cara Belajar
                </td>
                <td className="px-5 py-3.5">Mandiri di LMS</td>
                <td className="px-5 py-3.5">Mandiri di LMS ditambah sesi live</td>
                <td className="px-5 py-3.5">Seluruh pertemuan live</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Materi
                </td>
                <td className="px-5 py-3.5">Video, modul, kuis</td>
                <td className="px-5 py-3.5">
                  Video, modul, kuis, pembahasan live
                </td>
                <td className="px-5 py-3.5">Penjelasan live, modul, latihan</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Jadwal
                </td>
                <td className="px-5 py-3.5">Bebas</td>
                <td className="px-5 py-3.5">Sebagian terjadwal</td>
                <td className="px-5 py-3.5">Terjadwal penuh</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Pendampingan
                </td>
                <td className="px-5 py-3.5">Forum tanya jawab</td>
                <td className="px-5 py-3.5">Forum dan sesi diskusi</td>
                <td className="px-5 py-3.5">Langsung di setiap pertemuan</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Cocok Untuk
                </td>
                <td className="px-5 py-3.5">Peserta yang mandiri</td>
                <td className="px-5 py-3.5">
                  Peserta yang butuh fleksibilitas dan arahan
                </td>
                <td className="px-5 py-3.5">
                  Peserta yang butuh bimbingan intensif
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Tingkat Harga
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    Paling rendah
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800">
                    Menengah
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-800">
                    Paling tinggi
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Katalog Kelas Pilihan */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Kelas Online Populer
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Tersedia per kelas satuan, paket hemat, percobaan gratis, atau
                request topik khusus.
              </p>
            </div>
            <Link
              href="/kelas"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Lihat Semua Kelas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => {
              const mode =
                LEARNING_MODES[
                  course.learningMode as keyof typeof LEARNING_MODES
                ] || LEARNING_MODES.MIX_TATAP_MAYA;
              return (
                <div
                  key={course.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-brand-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-slate-200/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {course.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        {course.audience}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">
                      {course.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {course.description}
                    </p>
                    <div className="mt-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${mode.badgeColor}`}
                      >
                        {mode.label}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-200 pt-4">
                    <div className="flex items-baseline justify-between text-xs text-slate-500">
                      <span>Mulai dari</span>
                      <span className="text-base font-bold text-slate-900">
                        {formatRupiah(course.priceSingle)}
                      </span>
                    </div>
                    <Link
                      href={`/daftar?courseId=${course.id}`}
                      className="mt-3 block w-full rounded-lg bg-brand-600 py-2 text-center text-xs font-semibold text-white transition hover:bg-brand-700"
                    >
                      Daftar / Coba Gratis
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Paket LMS Lembaga & Alur Daftar */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Untuk Sekolah & Kampus
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Layanan Instalasi dan Sewa LMS Terisolasi
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Menggunakan arsitektur Moodle 5.3 LTS (PHP 8.4 + PostgreSQL 17),
              HTTPS wajib, 2FA admin, backup harian off-site, serta database dan
              direktori terpisah untuk setiap lembaga.
            </p>
            <div className="mt-5 space-y-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {pkg.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Kapasitas hingga {pkg.maxUsers} pengguna aktif
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-brand-700">
                      {formatRupiah(pkg.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/lms"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Ajukan Demo / Proyek Percontohan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Alur Penjualan & Kepatuhan
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Mulai Belajar dalam 4 Langkah
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  <strong>1. Pilih Kelas atau Trial Gratis:</strong> Daftar lewat
                  portal ini atau WhatsApp resmi.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  <strong>2. Bayar via Transfer / QRIS:</strong> Verifikasi manual
                  oleh admin untuk aktivasi cepat.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  <strong>3. Ajak Teman dengan Kode Referral:</strong> Gunakan
                  kode tim promosi (contoh: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">ALYA10</code>).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <span>
                  <strong>4. Mulai Pendampingan Belajar:</strong> Akses modul
                  LMS serta sesi Google Meet / Zoom terjadwal.
                </span>
              </li>
            </ol>

            <div className="mt-6 space-y-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  <strong>Batas Layanan:</strong> Kelas adalah pendampingan
                  belajar, bukan joki tugas atau ujian.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  <strong>Perlindungan Data:</strong> Peserta di bawah umur wajib
                  menyertakan persetujuan orang tua/wali.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
