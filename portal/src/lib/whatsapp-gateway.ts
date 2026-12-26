import {
  SERVICE_TYPE_LABELS,
  buildWhatsAppUrl,
  normalizePhoneDigits,
} from "@/lib/constants";
import { SITE_URL } from "@/lib/site-profile";

export interface WaDispatchResult {
  status: "SENT" | "NOT_CONFIGURED" | "FAILED";
  detail: string;
}

export function buildEnrollmentDirectAccessUrl(
  serviceType: string,
  registrationCode: string,
  accessToken: string,
  origin = SITE_URL
): string {
  const base = origin.replace(/\/+$/, "");
  if (serviceType === "TOEFL_PREDICTION") {
    return `${base}/toefl?regCode=${encodeURIComponent(
      registrationCode
    )}&regToken=${encodeURIComponent(accessToken)}`;
  }
  if (serviceType === "EXCEL_COURSE") {
    return `${base}/kursus-excel/materi?code=${encodeURIComponent(
      registrationCode
    )}&token=${encodeURIComponent(accessToken)}`;
  }
  return `${base}/cek-pendaftaran?code=${encodeURIComponent(
    registrationCode
  )}&token=${encodeURIComponent(accessToken)}`;
}

export function buildEnrollmentAccessWaMessage(params: {
  applicantName: string;
  serviceType: string;
  registrationCode: string;
  accessToken: string;
  origin?: string;
}): string {
  const programLabel =
    SERVICE_TYPE_LABELS[params.serviceType] || params.serviceType;
  const accessLink = buildEnrollmentDirectAccessUrl(
    params.serviceType,
    params.registrationCode,
    params.accessToken,
    params.origin
  );

  return [
    `Halo ${params.applicantName}, pembayaran Anda untuk program *${programLabel}* telah *TERVERIFIKASI*.`,
    ``,
    `Berikut kredensial akses Anda:`,
    `Kode Pendaftaran: ${params.registrationCode}`,
    `Token Akses: ${params.accessToken}`,
    ``,
    `Silakan buka link berikut untuk langsung mengakses program / cek status:`,
    accessLink,
    ``,
    `Terima kasih — PT. Digilearn Technology Indonesia`,
  ].join("\n");
}

export function buildEnrollmentAccessWaUrl(params: {
  phone: string;
  applicantName: string;
  serviceType: string;
  registrationCode: string;
  accessToken: string;
  origin?: string;
}): string {
  return buildWhatsAppUrl(
    params.phone,
    buildEnrollmentAccessWaMessage(params)
  );
}

/**
 * Jika WHATSAPP_GATEWAY_URL (+ WHATSAPP_GATEWAY_TOKEN opsional) dikonfigurasi di environment server,
 * kirim pesan kode & token secara otomatis ke WhatsApp peserta saat Admin melakukan verifikasi.
 */
export async function dispatchEnrollmentAccessWhatsApp(params: {
  phone: string;
  applicantName: string;
  serviceType: string;
  registrationCode: string;
  accessToken: string;
}): Promise<WaDispatchResult> {
  const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL?.trim();
  if (!gatewayUrl) {
    return {
      status: "NOT_CONFIGURED",
      detail:
        "WHATSAPP_GATEWAY_URL belum diisi di server (.env). Pesan WA disiapkan untuk pengiriman 1 klik.",
    };
  }

  const targetPhone = normalizePhoneDigits(params.phone);
  if (!targetPhone || targetPhone.length < 8) {
    return {
      status: "FAILED",
      detail: "Nomor WhatsApp peserta tidak valid.",
    };
  }

  const message = buildEnrollmentAccessWaMessage(params);
  const gatewayToken = process.env.WHATSAPP_GATEWAY_TOKEN?.trim() || "";
  const provider = (
    process.env.WHATSAPP_GATEWAY_PROVIDER?.trim() || "generic"
  ).toLowerCase();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    let res: Response;
    if (provider === "fonnte") {
      const form = new URLSearchParams({
        target: targetPhone,
        message,
        countryCode: "62",
      });
      res = await fetch(gatewayUrl, {
        method: "POST",
        headers: {
          ...(gatewayToken ? { Authorization: gatewayToken } : {}),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
        signal: controller.signal,
      });
    } else {
      res = await fetch(gatewayUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(gatewayToken
            ? { Authorization: `Bearer ${gatewayToken}` }
            : {}),
        },
        body: JSON.stringify({
          phone: targetPhone,
          target: targetPhone,
          message,
          registrationCode: params.registrationCode,
          serviceType: params.serviceType,
        }),
        signal: controller.signal,
      });
    }

    clearTimeout(timeout);

    if (!res.ok) {
      return {
        status: "FAILED",
        detail: `Gateway merespons HTTP ${res.status}. Gunakan tombol Kirim WA manual.`,
      };
    }

    return {
      status: "SENT",
      detail: "Kode & token akses otomatis terkirim melalui WhatsApp Gateway.",
    };
  } catch (err) {
    return {
      status: "FAILED",
      detail:
        err instanceof Error
          ? `Gagal menghubungi WhatsApp Gateway: ${err.message}`
          : "Gagal menghubungi WhatsApp Gateway.",
    };
  }
}
