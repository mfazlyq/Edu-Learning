"use client";

import { useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";

interface PackageOption {
  id: string;
  name: string;
  serviceModel: string;
  price: number;
}

export default function LmsLeadFormClient({
  packages,
  whatsappNumber,
}: {
  packages: PackageOption[];
  whatsappNumber: string;
}) {
  const [institutionName, setInstitutionName] = useState("");
  const [institutionType, setInstitutionType] = useState("Sekolah");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [estimatedUsers, setEstimatedUsers] = useState("200");
  const [serviceModel, setServiceModel] = useState("DEMO");
  const [packageId, setPackageId] = useState(packages[0]?.id || "");
  const [domainRequested, setDomainRequested] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedLead, setSubmittedLead] = useState<{
    institutionName: string;
    dbNameIsolated: string;
    serviceModel: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/lms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institutionName,
          institutionType,
          contactName,
          contactEmail,
          contactPhone,
          estimatedUsers: Number(estimatedUsers || 100),
          serviceModel,
          packageId: serviceModel === "DEMO" ? null : packageId,
          domainRequested: domainRequested.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim permintaan.");
      } else {
        setSubmittedLead(data.lead);
      }
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedLead) {
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      `Halo Tim EduCore, kami dari ${submittedLead.institutionName} sudah mengisi form pengajuan ${submittedLead.serviceModel} LMS.`
    );
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="flex items-center gap-3 text-emerald-800">
          <CheckCircle2 className="h-7 w-7" />
          <div>
            <h3 className="text-lg font-bold">
              Permintaan Lembaga Berhasil Dicatat!
            </h3>
            <p className="text-xs">
              Rencana database terisolasi:{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                {submittedLead.dbNameIsolated}
              </code>
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-emerald-900">
          Tim teknis kami akan menghubungi Anda untuk penjadwalan demo, uji
          kapasitas, dan perjanjian kepemilikan data & backup.
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <MessageCircle className="h-4 w-4" /> Hubungi via WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h3 className="text-lg font-bold text-slate-900">
        Ajukan Demo, Proyek Percontohan, atau Sewa LMS
      </h3>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Nama Sekolah / Kampus
          </label>
          <input
            type="text"
            required
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            placeholder="Misal: SMA Harapan Bangsa"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Jenis Lembaga
          </label>
          <select
            value={institutionType}
            onChange={(e) => setInstitutionType(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="Sekolah">Sekolah (SMP / SMA / SMK)</option>
            <option value="Kampus">Kampus / Perguruan Tinggi</option>
            <option value="Lembaga Kursus">Lembaga Kursus / Pelatihan</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Nama PIC / Narahubung
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Nama pimpinan / tim IT"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Email Lembaga
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="admin@sekolah.sch.id"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Nomor WhatsApp PIC
          </label>
          <input
            type="text"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Perkiraan Jumlah Pengguna Aktif
          </label>
          <input
            type="number"
            min={10}
            value={estimatedUsers}
            onChange={(e) => setEstimatedUsers(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Model Kerja Sama
          </label>
          <select
            value={serviceModel}
            onChange={(e) => setServiceModel(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="DEMO">Jadwalkan Demo LMS</option>
            <option value="INSTALL_PROJECT">
              Instalasi LMS (By Project - Sekali Bayar)
            </option>
            <option value="RENT_MONTHLY">Sewa LMS (Bulanan)</option>
            <option value="RENT_YEARLY">Sewa LMS (Tahunan)</option>
          </select>
        </div>

        {serviceModel !== "DEMO" && (
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pilih Paket Referensi
            </label>
            <select
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Domain yang Diinginkan (Opsional)
        </label>
        <input
          type="text"
          value={domainRequested}
          onChange={(e) => setDomainRequested(e.target.value)}
          placeholder="Misal: lms.sekolahanda.sch.id"
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Catatan Kebutuhan
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Misal: butuh pelatihan 15 guru dan uji beban sebelum PTS"
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? "Mengirim..." : "Kirim Pengajuan Layanan LMS"}
      </button>
    </form>
  );
}
