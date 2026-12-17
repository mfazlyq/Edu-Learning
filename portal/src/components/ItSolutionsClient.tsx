"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  Globe,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";
import {
  DigitalCircuitBackdrop,
  ScrollReveal,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

interface ItSolutionsClientProps {
  businessName: string;
  whatsappNumber: string;
}

const SERVICE_CATALOG = [
  {
    badge: "Web Presence",
    title: "Website Company Profile & Portal Bisnis",
    desc: "Website resmi perusahaan, sekolah, klinik, atau instansi dengan desain modern, responsif di semua perangkat, dan struktur SEO yang rapi.",
    deliverables: [
      "Desain UI/UX profesional sesuai identitas brand/PT",
      "Halaman layanan, profil legalitas, dan CTA WhatsApp terintegrasi",
      "Optimasi kecepatan muat & keamanan header HTTP",
    ],
    icon: Globe,
  },
  {
    badge: "Custom Software",
    title: "Sistem Informasi & Aplikasi Web Custom",
    desc: "Pengembangan aplikasi operasional sesuai alur kerja bisnis Anda—mulai dari portal pendaftaran, manajemen peserta, inventory, hingga laporan.",
    deliverables: [
      "Arsitektur full-stack modern (Next.js, TypeScript, PostgreSQL)",
      "Hak akses berbasis peran (Admin, Staf, Pengajar, Pengguna)",
      "Validasi input ketat & pencatatan audit aktivitas",
    ],
    icon: Code2,
  },
  {
    badge: "Integrasi Sistem",
    title: "Portal Pembayaran, QRIS & Integrasi API",
    desc: "Menghubungkan website atau aplikasi internal Anda dengan alur pembayaran, verifikasi token, notifikasi WhatsApp, maupun sistem LMS.",
    deliverables: [
      "Alur checkout, kode pendaftaran unik, dan QR Code pembayaran",
      "Dashboard verifikasi transaksi & rekap komisi/mitra",
      "Integrasi Web Services / REST API antar aplikasi",
    ],
    icon: Workflow,
  },
  {
    badge: "Infrastruktur & LMS",
    title: "Setup Server, Backup & LMS Terisolasi",
    desc: "Penyiapan lingkungan produksi berbasis Docker, Nginx HTTPS, PostgreSQL, serta strategi backup dan uji pemulihan berkala.",
    deliverables: [
      "Konfigurasi HTTPS/TLS & isolasi database per proyek/klien",
      "Skrip backup harian terkompresi + validasi SHA-256",
      "Pendampingan tim operasional & dokumentasi teknis lengkap",
    ],
    icon: Database,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Konsultasi & Audit Kebutuhan",
    desc: "Diskusi tujuan bisnis, alur pengguna, fitur prioritas, serta target waktu peluncuran bersama tim kami.",
  },
  {
    step: "02",
    title: "Proposal Teknis & Desain UI/UX",
    desc: "Penyusunan ruang lingkup, arsitektur database, wireframe tampilan, dan penawaran biaya transparan.",
  },
  {
    step: "03",
    title: "Pengembangan & Pengujian",
    desc: "Implementasi bertahap disertai uji fungsional, validasi keamanan, serta demo berkala untuk revisi cepat.",
  },
  {
    step: "04",
    title: "Deploy, Pelatihan & Dukungan",
    desc: "Peluncuran ke domain/server Anda, serah terima panduan admin, serta opsi pemeliharaan berkelanjutan.",
  },
];

export default function ItSolutionsClient({
  businessName,
  whatsappNumber,
}: ItSolutionsClientProps) {
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [serviceNeed, setServiceNeed] = useState(
    "Website Company Profile & Portal Bisnis"
  );
  const [notes, setNotes] = useState("");

  function handleConsultSubmit(e: React.FormEvent) {
    e.preventDefault();
    const msg = [
      `Halo Tim ${businessName}, saya ingin berkonsultasi mengenai jasa Web & Sistem IT.`,
      `Nama: ${name.trim() || "-"}`,
      `Instansi / Usaha: ${organization.trim() || "-"}`,
      `Kebutuhan: ${serviceNeed}`,
      notes.trim() ? `Detail Singkat: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const url = buildWhatsAppUrl(whatsappNumber, msg);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const directWaUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Halo Tim ${businessName}, saya ingin diskusi kebutuhan pembuatan Website / Sistem Informasi untuk instansi atau usaha saya.`
  );

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <DigitalCircuitBackdrop />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="dl-fade-up lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-bold text-brand-800">
                <Sparkles className="h-3.5 w-3.5" />
                Divisi Pengembangan Software &amp; IT Solutions — {businessName}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
                Jasa Pembuatan Website &amp; Sistem Informasi yang Rapi, Aman, dan
                Siap Berkembang
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Dari website profil perusahaan hingga sistem informasi custom
                dengan portal pembayaran, manajemen akses berbasis peran, dan
                arsitektur produksi yang siap di-scale.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#konsultasi-proyek"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
                >
                  Ajukan Konsultasi Proyek
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat WhatsApp Admin
                </a>
                <Link
                  href="/lms"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Lihat Paket LMS Lembaga
                </Link>
              </div>
            </div>

            <div
              className="dl-fade-up lg:col-span-5"
              style={{ animationDelay: "120ms" }}
            >
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 p-6 text-white shadow-lg transition duration-300 hover:shadow-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-300">
                  Standar Engineering PT
                </p>
                <h2 className="mt-2 text-lg font-bold">
                  Dibangun dengan Standar Produksi &amp; Keamanan Modern
                </h2>
                <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Keamanan Aplikasi:</strong> Validasi input sisi
                      server, proteksi session cookie HttpOnly, rate limiting,
                      dan prinsip least privilege.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <span>
                      <strong>Modular &amp; Mudah Dikembangkan:</strong> Kode
                      terstruktur rapi dengan TypeScript, PostgreSQL, dan Docker.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      <strong>1 Pintu Operasional:</strong> Dapat terhubung
                      langsung ke portal peserta, verifikasi sertifikat, atau
                      LMS Moodle bila dibutuhkan.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Katalog Layanan IT */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
            Layanan Web &amp; Sistem
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Solusi yang Dapat Disesuaikan dengan Skala Bisnis Anda
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Setiap proyek dikerjakan berdasarkan ruang lingkup kebutuhan agar
            tepat guna dan efisien secara anggaran (*custom quotation*).
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {SERVICE_CATALOG.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} delay={idx * 80} className="h-full">
                <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-brand-300">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {item.desc}
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                        {item.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          whatsappNumber,
                          `Halo Tim ${businessName}, saya tertarik konsultasi layanan: ${item.title}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-800"
                      >
                        Diskusikan Layanan Ini via WhatsApp{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Alur Kerja Sama */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Alur Kerja Sama B2B
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Dari Diskusi Awal Hingga Sistem Siap Dipakai
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((w, idx) => (
              <ScrollReveal key={w.step} delay={idx * 75} className="h-full">
                <div className="h-full rounded-2xl border border-slate-200 bg-slate-50 p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:bg-white hover:shadow-md">
                  <span className="inline-block rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {w.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {w.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {w.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Form Konsultasi Cepat -> WhatsApp Admin */}
      <section
        id="konsultasi-proyek"
        className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Konsultasi &amp; Permintaan Penawaran Custom
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Isi ringkasan kebutuhan Anda di bawah ini. Pesan terstruktur akan
            langsung dibuka ke WhatsApp resmi <strong>{businessName}</strong>{" "}
            untuk dijadwalkan diskusi.
          </p>

          <form onSubmit={handleConsultSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Perusahaan / Instansi *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="PT / Sekolah / Kampus / UMKM"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kategori Layanan
              </label>
              <select
                value={serviceNeed}
                onChange={(e) => setServiceNeed(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                {SERVICE_CATALOG.map((item) => (
                  <option key={item.title} value={item.title}>
                    {item.title}
                  </option>
                ))}
                <option value="Konsultasi Gabungan (Web + LMS + Asesmen)">
                  Konsultasi Gabungan (Web + LMS + Asesmen)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ringkasan Kebutuhan / Fitur yang Diinginkan
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Butuh website company profile + sistem pendaftaran online dan dashboard admin..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim Detail ke WhatsApp Admin
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
