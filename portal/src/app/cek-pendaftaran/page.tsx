"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  LEARNING_MODES,
  PAYMENT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import { ExternalLink, MessageCircle, Search } from "lucide-react";

interface EnrollmentDetail {
  id: string;
  registrationCode: string;
  serviceType: string;
  preferredMode: string;
  applicantName: string;
  applicantEmail: string;
  amountDue: number;
  paymentMethod: string;
  paymentProofNote: string | null;
  paymentStatus: string;
  adminNotes: string | null;
  requestedTopic: string | null;
  course: {
    id: string;
    title: string;
    category: string;
    livePlatform: string;
    liveLink: string | null;
    lmsCourseUrl: string | null;
    scheduleNote: string;
  } | null;
}

interface PaymentInfo {
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  qrisLabel: string;
  whatsappNumber: string;
}

function CekPendaftaranContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enrollment, setEnrollment] = useState<EnrollmentDetail | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);

  const [proofNote, setProofNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [savingProof, setSavingProof] = useState(false);
  const [proofMessage, setProofMessage] = useState("");

  async function lookupCode(targetCode: string) {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError("");
    setProofMessage("");
    try {
      const res = await fetch(
        `/api/enrollments?code=${encodeURIComponent(targetCode.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setEnrollment(null);
        setError(data.error || "Kode pendaftaran tidak ditemukan.");
      } else {
        setEnrollment(data.enrollment);
        setPaymentInfo(data.paymentInfo);
        setProofNote(data.enrollment.paymentProofNote || "");
        setPaymentMethod(data.enrollment.paymentMethod || "TRANSFER");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialCode) {
      lookupCode(initialCode);
    }
  }, [initialCode]);

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollment) return;
    setSavingProof(true);
    setProofMessage("");
    try {
      const res = await fetch(`/api/enrollments/${enrollment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: enrollment.registrationCode,
          paymentMethod,
          paymentProofNote: proofNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim catatan bukti pembayaran.");
      } else {
        setEnrollment((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: data.enrollment.paymentStatus,
                paymentProofNote: data.enrollment.paymentProofNote,
                paymentMethod: data.enrollment.paymentMethod,
              }
            : null
        );
        setProofMessage(
          "Catatan pembayaran dikirim! Menunggu verifikasi manual admin."
        );
      }
    } finally {
      setSavingProof(false);
    }
  }

  const statusMeta = enrollment
    ? PAYMENT_STATUS_LABELS[enrollment.paymentStatus] || {
        label: enrollment.paymentStatus,
        color: "bg-slate-100 text-slate-800",
      }
    : null;

  const canAccessClass =
    enrollment &&
    (enrollment.paymentStatus === "VERIFIED" ||
      enrollment.paymentStatus === "FREE");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Cek Status Pendaftaran & Pembayaran
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Masukkan kode pendaftaran Anda (contoh uji:{" "}
        <button
          type="button"
          onClick={() => {
            setCode("EDU-202612-001");
            lookupCode("EDU-202612-001");
          }}
          className="font-mono font-semibold text-brand-600 underline"
        >
          EDU-202612-001
        </button>{" "}
        atau{" "}
        <button
          type="button"
          onClick={() => {
            setCode("EDU-202612-003");
            lookupCode("EDU-202612-003");
          }}
          className="font-mono font-semibold text-brand-600 underline"
        >
          EDU-202612-003
        </button>
        ).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupCode(code);
        }}
        className="mt-6 flex gap-2"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Masukkan kode pendaftaran (mis. EDU-202612-001)"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm uppercase focus:border-brand-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Search className="h-4 w-4" />
          {loading ? "Mencari..." : "Cek"}
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {enrollment && statusMeta && (
        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="font-mono text-xs text-slate-500">
                {enrollment.registrationCode}
              </p>
              <h2 className="text-xl font-bold text-slate-900">
                {enrollment.applicantName}
              </h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.color}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">Layanan</span>
              <p className="font-semibold text-slate-900">
                {SERVICE_TYPE_LABELS[enrollment.serviceType] ||
                  enrollment.serviceType}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Kelas / Topik</span>
              <p className="font-semibold text-slate-900">
                {enrollment.course?.title ||
                  enrollment.requestedTopic ||
                  "TOEFL ITP Prediction"}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Konsep Belajar</span>
              <p className="font-semibold text-slate-900">
                {LEARNING_MODES[
                  enrollment.preferredMode as keyof typeof LEARNING_MODES
                ]?.label || enrollment.preferredMode}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Tagihan</span>
              <p className="font-bold text-slate-900">
                {enrollment.amountDue === 0
                  ? "GRATIS"
                  : formatRupiah(enrollment.amountDue)}
              </p>
            </div>
          </div>

          {enrollment.adminNotes && (
            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
              <strong>Catatan Admin:</strong> {enrollment.adminNotes}
            </div>
          )}

          {canAccessClass && enrollment.course && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="text-sm font-bold text-emerald-900">
                Akses Belajar Anda Sudah Aktif
              </h3>
              <p className="mt-1 text-xs text-emerald-800">
                Jadwal: {enrollment.course.scheduleNote}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {enrollment.course.lmsCourseUrl && (
                  <a
                    href={enrollment.course.lmsCourseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Buka Modul LMS <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {enrollment.course.liveLink && (
                  <a
                    href={enrollment.course.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Link {enrollment.course.livePlatform}{" "}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {!canAccessClass && enrollment.amountDue > 0 && (
            <form
              onSubmit={handleSubmitProof}
              className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4"
            >
              <h3 className="text-sm font-bold text-blue-950">
                Kirim / Perbarui Bukti Pembayaran
              </h3>
              {paymentInfo && (
                <p className="text-xs text-blue-900">
                  Transfer ke {paymentInfo.bankName}{" "}
                  <strong>{paymentInfo.bankAccountNumber}</strong> a.n.{" "}
                  {paymentInfo.bankAccountName} atau{" "}
                  <strong>{paymentInfo.qrisLabel}</strong>.
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="TRANSFER">Transfer Bank</option>
                  <option value="QRIS">QRIS</option>
                </select>
                <input
                  type="text"
                  required
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="Nama pengirim / referensi transfer"
                  className="sm:col-span-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={savingProof}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  {savingProof ? "Mengirim..." : "Kirim Catatan Pembayaran"}
                </button>
                {paymentInfo && (
                  <a
                    href={buildWhatsAppUrl(
                      paymentInfo.whatsappNumber,
                      `Halo Admin, konfirmasi pembayaran ${enrollment.registrationCode} a.n. ${enrollment.applicantName} (${proofNote})`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Kirim Bukti via WhatsApp
                  </a>
                )}
              </div>
              {proofMessage && (
                <p className="text-xs font-semibold text-emerald-700">
                  {proofMessage}
                </p>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default function CekPendaftaranPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-slate-500">
          Memuat halaman cek pendaftaran...
        </div>
      }
    >
      <CekPendaftaranContent />
    </Suspense>
  );
}
