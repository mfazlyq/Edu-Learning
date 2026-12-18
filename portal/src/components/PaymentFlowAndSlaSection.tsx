import { CheckCircle2, Clock, Landmark, ShieldCheck } from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";
import { formatRupiah } from "@/lib/constants";

interface PaymentFlowAndSlaSectionProps {
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  priceAmount?: number | null;
  compact?: boolean;
}

export default function PaymentFlowAndSlaSection({
  bankName = "BCA",
  bankAccountNumber = "",
  bankAccountName = "",
  priceAmount = null,
  compact = false,
}: PaymentFlowAndSlaSectionProps) {
  const displayOwner =
    bankAccountName &&
    bankAccountName !== "PT. Digilearn Technology Indonesia"
      ? bankAccountName
      : SITE_PROFILE.placeholders.bankAccountOwner;

  const displayRek =
    bankAccountNumber && bankAccountNumber !== "0000000000"
      ? bankAccountNumber
      : "7641257005";

  return (
    <section
      aria-labelledby="alur-pembayaran-heading"
      className={`rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 shadow-sm ${
        compact ? "p-4 sm:p-5" : "p-6 sm:p-7"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold text-blue-900">
            <Clock className="h-3.5 w-3.5" />
            Alur Pembayaran &amp; Verifikasi Manual Admin
          </span>
          <h2
            id="alur-pembayaran-heading"
            className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl"
          >
            {priceAmount !== null
              ? `Cara Bayar (${formatRupiah(priceAmount)}) & Estimasi Aktivasi Token`
              : "Cara Bayar & Estimasi Aktivasi Token"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Pembayaran sementara diproses melalui Transfer Bank{" "}
            {bankName} atau langsung melalui WhatsApp Admin dengan melampirkan
            bukti transfer (QRIS BCA masih dalam proses pengajuan merchant).
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs shadow-xs">
          <div className="flex items-center gap-1.5 font-bold text-blue-900">
            <Landmark className="h-3.5 w-3.5" />
            Rekening {bankName}
          </div>
          <p className="mt-1 font-mono font-bold text-slate-900">
            {displayRek}
          </p>
          <p className="mt-0.5 text-slate-700">
            a.n.{" "}
            <strong className="text-slate-900">{displayOwner}</strong>
          </p>
        </div>
      </div>

      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {SITE_PROFILE.paymentFlowSteps.map((item) => {
          const stepDesc =
            item.step === "02" && priceAmount === null
              ? `Lakukan pembayaran sesuai nominal tagihan program pilihan melalui Transfer Bank ${bankName} sesuai nomor rekening tujuan (QRIS BCA dalam proses pengajuan).`
              : item.desc;
          return (
            <li
              key={item.step}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
            >
              <span className="inline-flex w-fit items-center rounded-md bg-brand-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                Langkah {item.step}
              </span>
              <p className="mt-2 font-bold text-slate-900">{item.title}</p>
              <p className="mt-1 leading-relaxed text-slate-600">{stepDesc}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 grid gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong>SLA &amp; Jam Layanan:</strong> Verifikasi bukti bayar
            maksimal <strong>{SITE_PROFILE.placeholders.paymentSlaHours}</strong>{" "}
            pada jam layanan{" "}
            <strong>{SITE_PROFILE.placeholders.adminServiceHours}</strong>.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong>Pengiriman Token &amp; Mulai Tes:</strong> Token dikirim
            lewat{" "}
            <strong>
              {SITE_PROFILE.placeholders.tokenDeliveryChannel}
            </strong>
            ; ujian dapat dimulai{" "}
            <strong>{SITE_PROFILE.placeholders.examStartTiming}</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}
