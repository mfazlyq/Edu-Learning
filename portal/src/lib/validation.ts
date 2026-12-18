export const VALID_SERVICE_TYPES = new Set([
  "CLASS_SINGLE",
  "CLASS_PACKAGE",
  "FREE_TRIAL",
  "CUSTOM_REQUEST",
  "TOEFL_PREDICTION",
  "EXCEL_COURSE",
]);

export const VALID_LEARNING_MODES = new Set([
  "FULL_SELF_STUDY",
  "MIX_TATAP_MAYA",
  "FULL_TATAP_MAYA",
]);

export const VALID_PAYMENT_METHODS = new Set([
  "TRANSFER",
  "QRIS",
  "FREE_TRIAL",
]);

export const VALID_APPLICANT_ROLES = new Set([
  "Siswa",
  "Mahasiswa",
  "Umum",
  "Pencari Kerja",
  "Fresh Graduate",
  "Staff Admin/HR/Finance",
]);

export const VALID_ADMIN_PAYMENT_STATUSES = new Set([
  "PENDING_PAYMENT",
  "WAITING_VERIFICATION",
  "VERIFIED",
  "REJECTED",
]);

export const VALID_INSTITUTION_TYPES = new Set([
  "Sekolah",
  "Kampus",
  "Lembaga Kursus",
]);

export const VALID_LMS_MODELS = new Set([
  "DEMO",
  "INSTALL_PROJECT",
  "RENT_MONTHLY",
  "RENT_YEARLY",
]);

export const VALID_INSTITUTION_STAGES = new Set([
  "LEAD",
  "DEMO_SCHEDULED",
  "PILOT_PROJECT",
  "ACTIVE_TENANT",
  "HANDOVER_DONE",
]);

export const VALID_INSTITUTION_PAYMENT_STATUSES = new Set([
  "UNPAID",
  "WAITING_VERIFICATION",
  "VERIFIED",
]);

export const VALID_COURSE_CATEGORIES = new Set([
  "Akuntansi",
  "Manajemen",
  "Sistem Informasi",
  "Teknik Informatika",
  "Matematika",
  "Bahasa Inggris",
  "IPA",
  "Custom",
]);

export const VALID_CONTENT_CATEGORIES = new Set([
  "TIPS_BELAJAR",
  "CUPLIKAN_KELAS",
  "SOAL_LATIHAN",
  "AJAKAN_DAFTAR",
]);

export const VALID_CONTENT_STATUSES = new Set(["PLANNED", "PUBLISHED"]);

export const VALID_COMMISSION_STATUSES = new Set(["PENDING", "PAID"]);

export function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

export function isValidEmail(email: string): boolean {
  if (email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[^\d]/g, "");
  if (digits.length < 9 || digits.length > 16) return null;
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function findDisallowedKeys(
  obj: Record<string, unknown>,
  allowedKeys: Set<string>
): string[] {
  return Object.keys(obj).filter((k) => !allowedKeys.has(k));
}

export function assertAllowedKeys(
  obj: Record<string, unknown>,
  allowedKeys: Set<string>
): { ok: true } | { ok: false; error: string } {
  const disallowed = findDisallowedKeys(obj, allowedKeys);
  if (disallowed.length > 0) {
    return {
      ok: false,
      error: `Field tidak diizinkan pada permintaan: ${disallowed.slice(0, 5).join(", ")}.`,
    };
  }
  return { ok: true };
}

export function parseStrictBoolean(
  value: unknown,
  fieldName: string
): { ok: true; value: boolean } | { ok: false; error: string } {
  if (typeof value !== "boolean") {
    return {
      ok: false,
      error: `Field "${fieldName}" wajib berupa boolean (true/false).`,
    };
  }
  return { ok: true, value };
}

export function parseIntInRange(
  value: unknown,
  min: number,
  max: number,
  fieldName: string
): { ok: true; value: number } | { ok: false; error: string } {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    return {
      ok: false,
      error: `Field "${fieldName}" wajib berupa bilangan bulat antara ${min} hingga ${max}.`,
    };
  }
  return { ok: true, value };
}

export function parseEnum(
  value: unknown,
  allowed: Set<string>,
  fieldName: string
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof value !== "string" || !allowed.has(value)) {
    return {
      ok: false,
      error: `Nilai "${fieldName}" tidak valid.`,
    };
  }
  return { ok: true, value };
}

export function parseOptionalHttpUrl(
  value: unknown,
  maxLength: number,
  fieldName: string
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (value === null || value === undefined || value === "") {
    return { ok: true, value: null };
  }
  const cleaned = cleanText(value, maxLength);
  if (!cleaned) {
    return {
      ok: false,
      error: `URL "${fieldName}" tidak valid atau terlalu panjang.`,
    };
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        error: `URL "${fieldName}" harus menggunakan skema http atau https.`,
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: `Format URL "${fieldName}" tidak valid.`,
    };
  }
}

export async function parseJsonObject(
  req: Request,
  maxBytes = 32_768
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string; status: number }
> {
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > maxBytes) {
      return {
        ok: false,
        error: "Ukuran permintaan terlalu besar.",
        status: 413,
      };
    }
    const raw = await req.text();
    if (Buffer.byteLength(raw, "utf8") > maxBytes) {
      return {
        ok: false,
        error: "Ukuran permintaan terlalu besar.",
        status: 413,
      };
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        error: "Format payload JSON tidak valid.",
        status: 400,
      };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, error: "Payload JSON tidak valid.", status: 400 };
  }
}
