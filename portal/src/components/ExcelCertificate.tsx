"use client";

interface ExcelCertificateProps {
  participantName: string;
  certificateCode: string;
  completedAt: string;
  verificationLink?: string;
  isPreviewOnly?: boolean;
}

function formatCompletionDate(isoString: string): string {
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

export default function ExcelCertificate({
  participantName,
  certificateCode,
  completedAt,
  verificationLink,
  isPreviewOnly = false,
}: ExcelCertificateProps) {
  const formattedDate = formatCompletionDate(completedAt);
  const trimmedName = participantName.trim();
  const displayVerification =
    verificationLink ||
    `https://digilearn.id/cek-sertifikat?code=${certificateCode}`;
  const verificationHref = displayVerification.startsWith("http")
    ? displayVerification
    : `https://${displayVerification}`;

  const nameFontSize =
    trimmedName.length > 34
      ? "2.15cqi"
      : trimmedName.length > 24
        ? "2.6cqi"
        : "3.1cqi";

  return (
    <div
      className={`print-excel-cert-sheet relative mx-auto w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ${
        isPreviewOnly ? "print-preview-locked" : ""
      }`}
      style={{
        aspectRatio: "1024 / 724",
        containerType: "inline-size",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/digilearn-excel-cert-template.jpg"
        alt="Sertifikat Penyelesaian Kursus Excel PT. Digilearn Technology Indonesia"
        className="block h-full w-full select-none object-fill"
      />

      {/* Nama Peserta di atas garis emas */}
      <div
        className="absolute flex items-end justify-center px-2 text-center"
        style={{
          left: "18%",
          width: "64%",
          top: "41.4%",
          height: "6.4%",
        }}
      >
        <p
          className={`w-full truncate font-serif font-bold tracking-wide text-[#09214f] ${
            isPreviewOnly ? "select-none blur-[5px]" : ""
          }`}
          style={{
            fontSize: nameFontSize,
            lineHeight: 1.15,
          }}
        >
          {trimmedName || "Peserta Digilearn"}
        </p>
      </div>

      {/* Completion Date */}
      <div
        className="absolute flex items-center"
        style={{
          left: "26.6%",
          width: "36%",
          top: "78.8%",
          height: "3.1%",
        }}
      >
        <p
          className="w-full truncate font-sans font-semibold text-[#1e293b]"
          style={{ fontSize: "1.45cqi", lineHeight: 1.1 }}
        >
          {formattedDate}
        </p>
      </div>

      {/* Certificate No. */}
      <div
        className="absolute flex items-center"
        style={{
          left: "26.6%",
          width: "39%",
          top: "82.3%",
          height: "3.1%",
        }}
      >
        <p
          className={`w-full truncate font-mono font-bold text-[#09214f] ${
            isPreviewOnly ? "select-none blur-[3px]" : ""
          }`}
          style={{ fontSize: "0.95cqi", lineHeight: 1.1 }}
        >
          {certificateCode}
        </p>
      </div>

      {/* Verification Link */}
      <div
        className="absolute flex items-start"
        style={{
          left: "26.6%",
          width: "39%",
          top: "85.6%",
          height: "4.6%",
        }}
      >
        {isPreviewOnly ? (
          <span
            className="break-all font-mono font-medium text-[#1d4ed8]"
            style={{ fontSize: "0.78cqi", lineHeight: 1.15 }}
          >
            {displayVerification}
          </span>
        ) : (
          <a
            href={verificationHref}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all font-mono font-medium text-[#1d4ed8] underline"
            style={{ fontSize: "0.78cqi", lineHeight: 1.15 }}
          >
            {displayVerification}
          </a>
        )}
      </div>
    </div>
  );
}
