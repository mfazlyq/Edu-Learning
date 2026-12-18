"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Landmark, MessageCircle, QrCode } from "lucide-react";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/constants";

export interface PublicPaymentInfo {
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  qrisLabel: string;
  qrisPayload?: string | null;
  whatsappNumber: string;
}

interface PaymentInstructionCardProps {
  paymentInfo: PublicPaymentInfo;
  amountDue: number;
  registrationCode?: string;
  applicantName?: string;
  serviceLabel?: string;
}

export default function PaymentInstructionCard({
  paymentInfo,
  amountDue,
  registrationCode,
  applicantName,
  serviceLabel = "TOEFL ITP Prediction Test",
}: PaymentInstructionCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string>("");

  const waMessage = [
    `Halo Admin, saya ingin konfirmasi pembayaran ${serviceLabel}.`,
    registrationCode ? `Kode Pendaftaran: ${registrationCode}` : null,
    applicantName ? `Nama: ${applicantName}` : null,
    `Nominal: ${formatRupiah(amountDue)}`,
    `Mohon bantuannya untuk verifikasi agar akses tes segera aktif. Terima kasih.`,
  ]
    .filter(Boolean)
    .join("\n");

  const waUrl = buildWhatsAppUrl(paymentInfo.whatsappNumber, waMessage);
  const hasRealQris = Boolean(paymentInfo.qrisPayload?.trim());
  const qrSourceText = hasRealQris ? paymentInfo.qrisPayload!.trim() : "";

  useEffect(() => {
    if (!qrSourceText) {
      setQrDataUrl("");
      return;
    }
    let active = true;
    QRCode.toDataURL(qrSourceText, {
      width: 240,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [qrSourceText]);

  function copyValue(key: string, value: string) {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  return (
    <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-slate-50 p-5 text-sm text-slate-900 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-blue-950">
            Instruksi Pembayaran & Aktivasi Admin
          </h3>
          <p className="text-xs text-slate-600">
            Transfer sesuai nominal lalu konfirmasi ke WhatsApp Admin agar kuota{" "}
            <strong>2x kesempatan ujian</strong> langsung diaktifkan.
          </p>
        </div>
        <span className="rounded-xl bg-brand-700 px-3.5 py-1.5 text-sm font-extrabold text-white">
          {formatRupiah(amountDue)}
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* Transfer Bank (BCA / Bank terdaftar) */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
              <Landmark className="h-4 w-4" />
              Transfer Bank ({paymentInfo.bankName})
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div>
                <span className="text-slate-500">Nomor Rekening:</span>
                <div className="mt-0.5 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {paymentInfo.bankAccountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue("rek", paymentInfo.bankAccountNumber)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {copiedKey === "rek" ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Salin
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p>
                <span className="text-slate-500">Atas Nama:</span>{" "}
                <strong className="text-slate-900">
                  {paymentInfo.bankAccountName}
                </strong>
              </p>

              <div>
                <span className="text-slate-500">Nominal Transfer:</span>
                <div className="mt-0.5 flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-1.5">
                  <span className="font-mono text-sm font-extrabold text-amber-950">
                    {formatRupiah(amountDue)}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue("amt", String(amountDue))}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    {copiedKey === "amt" ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Salin Angka
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Konfirmasi & Kirim Bukti via WhatsApp Admin
          </a>
        </div>

        {/* QRIS Merchant / Pemberitahuan Status QRIS */}
        <div className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-center">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
            <QrCode className="h-4 w-4" />
            {hasRealQris
              ? `QRIS — ${paymentInfo.qrisLabel}`
              : "Status Pembayaran QRIS"}
          </div>

          {hasRealQris ? (
            <>
              {qrDataUrl ? (
                <div className="my-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt={paymentInfo.qrisLabel}
                    className="h-40 w-40 object-contain"
                  />
                </div>
              ) : (
                <div className="my-4 h-40 w-40 animate-pulse rounded-xl bg-slate-100" />
              )}

              <p className="text-[11px] leading-relaxed text-slate-600">
                Scan kode QRIS di atas melalui e-wallet / mobile banking (
                {paymentInfo.qrisLabel}), lalu kirim bukti bayar ke WhatsApp
                Admin.
              </p>
            </>
          ) : (
            <div className="my-auto flex flex-col items-center justify-center py-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-relaxed text-amber-950">
                <p className="font-bold text-amber-900">
                  QRIS BCA Masih Dalam Proses Pengajuan
                </p>
                <p className="mt-1.5">
                  Pembayaran QRIS merchant saat ini belum tersedia. Untuk
                  sementara, silakan melakukan pembayaran melalui{" "}
                  <strong>Transfer Bank ({paymentInfo.bankName})</strong> di
                  samping, atau daftar &amp; lampirkan bukti transfer langsung
                  melalui <strong>WhatsApp Admin</strong>.
                </p>
              </div>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                Lampirkan Bukti Transfer via WhatsApp Admin
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
