"use client";

interface DigilearnCertificateProps {
  participantName: string;
  certificateCode: string;
  listeningScore: number;
  structureScore: number;
  readingScore: number;
  totalScore: number;
  completedAt: string;
  verificationLink: string;
  isPreviewOnly?: boolean;
  onRegisterUrl?: string;
  whatsappUrl?: string;
}

function formatCertificateDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function DigilearnCertificate({
  participantName,
  certificateCode,
  listeningScore,
  structureScore,
  readingScore,
  totalScore,
  completedAt,
  verificationLink,
  isPreviewOnly = false,
  onRegisterUrl = "/daftar?serviceType=TOEFL_PREDICTION",
  whatsappUrl,
}: DigilearnCertificateProps) {
  const testDateFormatted = formatCertificateDate(completedAt);
  const reportDateFormatted = formatCertificateDate(new Date().toISOString());

  // Skala ukuran nama peserta agar tetap proporsional bila nama panjang
  const trimmedName = participantName.trim();
  const nameFontSize =
    trimmedName.length > 34
      ? "2.2cqi"
      : trimmedName.length > 24
        ? "2.65cqi"
        : "3.15cqi";

  return (
    <div
      className={`print-certificate-sheet relative mx-auto w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ${
        isPreviewOnly ? "print-preview-locked" : ""
      }`}
      style={{
        aspectRatio: "1024 / 682",
        containerType: "inline-size",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/digilearn-cert-template.jpg"
        alt="Sertifikat TOEFL ITP Prediction PT. Digilearn Technology Indonesia"
        className="block h-full w-full select-none object-fill"
      />

      {/* Nama Peserta di atas garis horizontal emas (y=285px / 41.79%) */}
      <div
        className="absolute flex items-end justify-center px-2 text-center"
        style={{
          left: "18%",
          width: "64%",
          top: "33.2%",
          height: "7.8%",
        }}
      >
        <p
          className={`w-full truncate font-serif font-bold tracking-wide text-[#09214f] ${
            isPreviewOnly ? "select-none blur-[6px]" : ""
          }`}
          style={{
            fontSize: nameFontSize,
            lineHeight: 1.15,
          }}
        >
          {trimmedName || "-"}
        </p>
      </div>

      {/* Kolom Nilai 1: Listening Comprehension (x=341..467, y=462..501) */}
      <div
        className={`absolute flex items-center justify-center font-extrabold text-[#09214f] ${
          isPreviewOnly ? "select-none blur-[6px]" : ""
        }`}
        style={{
          left: "33.30%",
          width: "12.30%",
          top: "67.74%",
          height: "5.72%",
          fontSize: "2.35cqi",
        }}
      >
        {listeningScore}
      </div>

      {/* Kolom Nilai 2: Structure and Written Expression (x=468..596) */}
      <div
        className={`absolute flex items-center justify-center font-extrabold text-[#09214f] ${
          isPreviewOnly ? "select-none blur-[6px]" : ""
        }`}
        style={{
          left: "45.70%",
          width: "12.50%",
          top: "67.74%",
          height: "5.72%",
          fontSize: "2.35cqi",
        }}
      >
        {structureScore}
      </div>

      {/* Kolom Nilai 3: Reading Comprehension (x=597..721) */}
      <div
        className={`absolute flex items-center justify-center font-extrabold text-[#09214f] ${
          isPreviewOnly ? "select-none blur-[6px]" : ""
        }`}
        style={{
          left: "58.30%",
          width: "12.11%",
          top: "67.74%",
          height: "5.72%",
          fontSize: "2.35cqi",
        }}
      >
        {readingScore}
      </div>

      {/* Kolom Nilai 4: Total Score (x=722..844) */}
      <div
        className={`absolute flex items-center justify-center font-black text-[#09214f] ${
          isPreviewOnly ? "select-none blur-[7px]" : ""
        }`}
        style={{
          left: "70.51%",
          width: "11.91%",
          top: "67.74%",
          height: "5.72%",
          fontSize: "2.65cqi",
        }}
      >
        {totalScore}
      </div>

      {/* Metadata Kiri Bawah: dimulai tepat setelah tanda titik dua ":" (x=268..526) */}
      <div
        className={`absolute flex items-center font-semibold text-[#0f172a] ${
          isPreviewOnly ? "select-none blur-[4px]" : ""
        }`}
        style={{
          left: "26.2%",
          width: "25.4%",
          top: "76.8%",
          height: "2.3%",
          fontSize: "1.02cqi",
          lineHeight: 1.1,
        }}
      >
        {testDateFormatted}
      </div>

      <div
        className={`absolute flex items-center font-semibold text-[#0f172a] ${
          isPreviewOnly ? "select-none blur-[4px]" : ""
        }`}
        style={{
          left: "26.2%",
          width: "25.4%",
          top: "80.2%",
          height: "2.3%",
          fontSize: "1.02cqi",
          lineHeight: 1.1,
        }}
      >
        {reportDateFormatted}
      </div>

      <div
        className={`absolute flex items-center font-mono font-bold text-[#09214f] ${
          isPreviewOnly ? "select-none blur-[5px]" : ""
        }`}
        style={{
          left: "26.2%",
          width: "25.4%",
          top: "83.6%",
          height: "2.4%",
          fontSize: "0.73cqi",
          lineHeight: 1.1,
        }}
      >
        <span className="truncate">{certificateCode}</span>
      </div>

      <div
        className={`absolute flex items-start ${
          isPreviewOnly ? "select-none blur-[5px]" : ""
        }`}
        style={{
          left: "26.2%",
          width: "25.4%",
          top: "87.1%",
          height: "4.6%",
        }}
      >
        {isPreviewOnly ? (
          <span
            className="break-all font-mono font-semibold text-[#1d4ed8]"
            style={{ fontSize: "0.68cqi", lineHeight: 1.18 }}
          >
            {verificationLink}
          </span>
        ) : (
          <a
            href={verificationLink}
            className="break-all font-mono font-semibold text-[#1d4ed8] underline"
            style={{
              fontSize: "0.68cqi",
              lineHeight: 1.18,
            }}
          >
            {verificationLink}
          </a>
        )}
      </div>

      {isPreviewOnly && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[1px]">
          <div className="max-w-md rounded-2xl border border-amber-300 bg-white/95 p-5 text-center shadow-2xl">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
              Preview Simulasi Gratis
            </span>
            <h3 className="mt-2 text-base font-extrabold text-slate-900 sm:text-lg">
              Nama, Skor &amp; Sertifikat Terkunci
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Sertifikat dari simulasi gratis 15 soal hanya bersifat preview dan
              tidak dapat dicetak/diunduh. Daftar paket TOEFL ITP Prediction
              PT. Digilearn Technology Indonesia (<strong>Rp 89.999</strong>) untuk
              membuka 140 soal +{" "}
              <strong>2x kesempatan ujian</strong> (diambil nilai tertinggi).
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <a
                href={onRegisterUrl}
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                Daftar Paket Test (Rp 89.999)
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Hubungi WhatsApp Admin
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
