"use client";

import { useState } from "react";
import Link from "next/link";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  LEARNING_MODES,
  SERVICE_TYPE_LABELS,
  TOEFL_PRICE_DEFAULT,
  formatRupiah,
} from "@/lib/constants";
import { CheckCircle2, KeyRound, ShieldAlert } from "lucide-react";
import PaymentInstructionCard, {
  type PublicPaymentInfo,
} from "@/components/PaymentInstructionCard";

interface CourseOption {
  id: string;
  title: string;
  category: string;
  priceSingle: number;
  pricePackage: number;
  learningMode: string;
}

interface Props {
  courses: CourseOption[];
  paymentInfo: PublicPaymentInfo;
  initialCourseId?: string;
  initialServiceType?: string;
  initialRef?: string;
  allowClasses?: boolean;
  allowToefl?: boolean;
  allowExcel?: boolean;
}

export default function RegistrationFormClient({
  courses,
  paymentInfo,
  initialCourseId,
  initialServiceType,
  initialRef,
  allowClasses = true,
  allowToefl = true,
  allowExcel = false,
}: Props) {
  const defaultServiceType = (() => {
    if (initialServiceType === "EXCEL_COURSE" && allowExcel) {
      return "EXCEL_COURSE";
    }
    if (initialServiceType === "TOEFL_PREDICTION" && allowToefl) {
      return "TOEFL_PREDICTION";
    }
    if (
      initialServiceType &&
      initialServiceType !== "TOEFL_PREDICTION" &&
      initialServiceType !== "EXCEL_COURSE" &&
      allowClasses
    ) {
      return initialServiceType;
    }
    if (!allowClasses && allowToefl) {
      return "TOEFL_PREDICTION";
    }
    if (!allowClasses && allowExcel) {
      return "EXCEL_COURSE";
    }
    return "FREE_TRIAL";
  })();

  const [serviceType, setServiceType] = useState(defaultServiceType);
  const [courseId, setCourseId] = useState(
    initialCourseId || courses[0]?.id || ""
  );
  const [requestedTopic, setRequestedTopic] = useState("");
  const [preferredMode, setPreferredMode] = useState("MIX_TATAP_MAYA");

  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantRole, setApplicantRole] = useState("Mahasiswa");

  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);

  const [antiJokiAgreed, setAntiJokiAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [referralCodeUsed, setReferralCodeUsed] = useState(initialRef || "");

  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [paymentProofNote, setPaymentProofNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdResult, setCreatedResult] = useState<{
    registrationCode: string;
    lookupToken: string;
    amountDue: number;
    paymentStatus: string;
    applicantName: string;
    serviceType: string;
  } | null>(null);

  const selectedCourse = courses.find((c) => c.id === courseId);

  let estimatedPrice = 0;
  if (serviceType === "FREE_TRIAL") {
    estimatedPrice = 0;
  } else if (serviceType === "TOEFL_PREDICTION") {
    estimatedPrice = TOEFL_PRICE_DEFAULT;
  } else if (serviceType === "EXCEL_COURSE") {
    estimatedPrice = EXCEL_COURSE_PRICE_DEFAULT;
  } else if (serviceType === "CLASS_PACKAGE") {
    estimatedPrice = selectedCourse?.pricePackage ?? 390000;
  } else if (serviceType === "CUSTOM_REQUEST") {
    estimatedPrice = 150000;
  } else {
    estimatedPrice = selectedCourse?.priceSingle ?? 120000;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          courseId:
            serviceType === "TOEFL_PREDICTION" ||
            serviceType === "EXCEL_COURSE" ||
            serviceType === "CUSTOM_REQUEST"
              ? null
              : courseId,
          requestedTopic:
            serviceType === "CUSTOM_REQUEST" ? requestedTopic : null,
          preferredMode,
          applicantName,
          applicantEmail,
          applicantPhone,
          applicantRole,
          isMinor,
          guardianName: isMinor ? guardianName : null,
          guardianPhone: isMinor ? guardianPhone : null,
          guardianConsent: isMinor ? guardianConsent : false,
          antiJokiAgreed,
          privacyAgreed,
          referralCodeUsed: referralCodeUsed.trim() || null,
          paymentMethod: estimatedPrice === 0 ? "FREE_TRIAL" : paymentMethod,
          paymentProofNote: paymentProofNote.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pendaftaran.");
      } else {
        setCreatedResult({
          registrationCode: data.enrollment.registrationCode,
          lookupToken: data.lookupToken,
          amountDue: data.enrollment.amountDue,
          paymentStatus: data.enrollment.paymentStatus,
          applicantName: data.enrollment.applicantName,
          serviceType: data.enrollment.serviceType,
        });
      }
    } catch {
      setError("Koneksi bermasalah. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (createdResult) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Pendaftaran Berhasil Disimpan!
            </h2>
            <p className="text-sm text-slate-600">
              Simpan kode pendaftaran dan token akses rahasia Anda untuk
              mengecek status, membayar, dan membuka akses ujian TOEFL (2x kesempatan).
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3 rounded-xl bg-slate-900 p-5 text-white">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Kode Pendaftaran Anda
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-wide">
              {createdResult.registrationCode}
            </p>
          </div>
          <div className="border-t border-slate-700 pt-3">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-amber-300">
              <KeyRound className="h-3.5 w-3.5" /> Token Akses Rahasia (Simpan,
              tidak ditampilkan ulang)
            </p>
            <p className="mt-1 break-all font-mono text-xs text-slate-100">
              {createdResult.lookupToken}
            </p>
          </div>
          <p className="text-xs text-slate-300">
            Total Tagihan:{" "}
            <strong className="text-white">
              {createdResult.amountDue === 0
                ? "GRATIS (Kelas Percobaan)"
                : formatRupiah(createdResult.amountDue)}
            </strong>
          </p>
        </div>

        {createdResult.amountDue > 0 && (
          <div className="mt-6">
            <PaymentInstructionCard
              paymentInfo={paymentInfo}
              amountDue={createdResult.amountDue}
              registrationCode={createdResult.registrationCode}
              applicantName={createdResult.applicantName}
              serviceLabel={
                SERVICE_TYPE_LABELS[createdResult.serviceType] ||
                createdResult.serviceType
              }
            />
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {createdResult.serviceType === "EXCEL_COURSE" && (
            <Link
              href={`/kursus-excel/materi?code=${encodeURIComponent(
                createdResult.registrationCode
              )}&token=${encodeURIComponent(createdResult.lookupToken)}`}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Masuk Portal Materi Excel (Setelah Verifikasi)
            </Link>
          )}
          <Link
            href={`/cek-pendaftaran?code=${encodeURIComponent(
              createdResult.registrationCode
            )}&token=${encodeURIComponent(createdResult.lookupToken)}`}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Cek Status / Kirim Bukti Bayar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 1. Jenis Layanan */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            1. Pilih Pelatihan &amp; Konsep Belajar
          </h2>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-extrabold text-brand-700">
            Tagihan:{" "}
            {estimatedPrice === 0 ? "GRATIS" : formatRupiah(estimatedPrice)}
          </span>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pilihan Pelatihan / Layanan
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              {allowToefl && (
                <option value="TOEFL_PREDICTION">
                  TOEFL ITP® Prediction Test — {formatRupiah(TOEFL_PRICE_DEFAULT)}
                </option>
              )}
              {allowExcel && (
                <option value="EXCEL_COURSE">
                  Kursus Excel Tes Kerja &amp; Kantoran —{" "}
                  {formatRupiah(EXCEL_COURSE_PRICE_DEFAULT)}
                </option>
              )}
              {allowClasses && (
                <>
                  <option value="FREE_TRIAL">
                    Kelas Percobaan Gratis (Rp 0)
                  </option>
                  <option value="CLASS_SINGLE">
                    Kelas Online — Per Kelas
                  </option>
                  <option value="CLASS_PACKAGE">
                    Kelas Online — Paket Hemat
                  </option>
                  <option value="CUSTOM_REQUEST">
                    Request Topik / Mata Kuliah Khusus
                  </option>
                </>
              )}
            </select>
          </div>

          {serviceType !== "TOEFL_PREDICTION" &&
            serviceType !== "EXCEL_COURSE" &&
            serviceType !== "CUSTOM_REQUEST" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih Kelas
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.category}] {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

          {serviceType === "CUSTOM_REQUEST" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Topik / Materi yang Diinginkan
              </label>
              <input
                type="text"
                required
                maxLength={250}
                placeholder="Contoh: Basis Data Lanjut / Akuntansi Biaya"
                value={requestedTopic}
                onChange={(e) => setRequestedTopic(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {serviceType !== "TOEFL_PREDICTION" && (
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700">
              Pilihan Konsep Belajar
            </label>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {Object.values(LEARNING_MODES).map((mode) => (
                <button
                  type="button"
                  key={mode.code}
                  onClick={() => setPreferredMode(mode.code)}
                  className={`rounded-xl border p-3 text-left transition ${
                    preferredMode === mode.code
                      ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">
                    {mode.label}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {mode.wayOfLearning} · {mode.priceTier}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Data Peserta */}
      <div className="border-t border-slate-100 pt-6">
        <h2 className="text-base font-bold text-slate-900">
          2. Data Peserta (Dikumpulkan Seperlunya)
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Nama peserta"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Status Peserta
            </label>
            <select
              value={applicantRole}
              onChange={(e) => setApplicantRole(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="Siswa">Siswa (SMP / SMA / SMK)</option>
              <option value="Mahasiswa">Mahasiswa</option>
              <option value="Umum">Umum</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email Aktif
            </label>
            <input
              type="email"
              required
              maxLength={160}
              value={applicantEmail}
              onChange={(e) => setApplicantEmail(e.target.value)}
              placeholder="email@contoh.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={applicantPhone}
              onChange={(e) => setApplicantPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            Peserta berusia di bawah 18 tahun (butuh persetujuan orang tua/wali)
          </label>

          {isMinor && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Orang Tua / Wali
                </label>
                <input
                  type="text"
                  required={isMinor}
                  maxLength={120}
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  WhatsApp Orang Tua / Wali
                </label>
                <input
                  type="text"
                  required={isMinor}
                  maxLength={20}
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <label className="col-span-full flex items-start gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  required={isMinor}
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300"
                />
                Orang tua/wali menyetujui keikutsertaan peserta dan pengelolaan
                data belajar seperlunya.
              </label>
            </div>
          )}
        </div>
      </div>

      {/* 3. Referral & Pembayaran */}
      <div className="border-t border-slate-100 pt-6">
        <h2 className="text-base font-bold text-slate-900">
          3. Kode Referral & Pembayaran
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Kode Referral (Opsional)
            </label>
            <input
              type="text"
              maxLength={32}
              value={referralCodeUsed}
              onChange={(e) => setReferralCodeUsed(e.target.value)}
              placeholder="Contoh: PROMO10"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="text-xs text-slate-500">Estimasi Biaya</span>
            <p className="text-xl font-extrabold text-brand-700">
              {estimatedPrice === 0 ? "GRATIS" : formatRupiah(estimatedPrice)}
            </p>
          </div>
        </div>

        {estimatedPrice > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Metode Pembayaran (Verifikasi Manual)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="TRANSFER">
                  Transfer Bank ({paymentInfo.bankName} -{" "}
                  {paymentInfo.bankAccountNumber})
                </option>
                {Boolean(paymentInfo.qrisPayload?.trim()) && (
                  <option value="QRIS">QRIS ({paymentInfo.qrisLabel})</option>
                )}
              </select>
              {!paymentInfo.qrisPayload?.trim() && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-amber-800">
                  Info: QRIS BCA masih dalam proses pengajuan merchant. Saat
                  ini pembayaran dilakukan via Transfer Bank atau langsung
                  melalui Admin dengan melampirkan bukti transfer.
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Catatan Bukti Bayar (Bisa diisi nanti)
              </label>
              <input
                type="text"
                maxLength={300}
                value={paymentProofNote}
                onChange={(e) => setPaymentProofNote(e.target.value)}
                placeholder="Misal: Transfer a.n. Nama Pengirim"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Persetujuan Kepatuhan */}
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-bold text-amber-900">
          <ShieldAlert className="h-4 w-4" />
          Komitmen Layanan & Perlindungan Data
        </div>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={antiJokiAgreed}
            onChange={(e) => setAntiJokiAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-amber-400"
          />
          <span>
            Saya memahami bahwa seluruh kelas adalah{" "}
            <strong>pendampingan belajar, bukan joki tugas atau ujian</strong>.
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={privacyAgreed}
            onChange={(e) => setPrivacyAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-amber-400"
          />
          <span>
            Saya telah membaca dan menyetujui{" "}
            <Link
              href="/syarat-ketentuan"
              target="_blank"
              className="font-semibold text-brand-700 underline hover:text-brand-800"
            >
              Syarat &amp; Ketentuan
            </Link>{" "}
            serta{" "}
            <Link
              href="/kebijakan-privasi"
              target="_blank"
              className="font-semibold text-brand-700 underline hover:text-brand-800"
            >
              Kebijakan Privasi
            </Link>{" "}
            (termasuk persetujuan orang tua/wali bila peserta berusia di bawah
            18 tahun dan perlindungan data pribadi).
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? "Memproses Pendaftaran..." : "Kirim Pendaftaran"}
      </button>
    </form>
  );
}
