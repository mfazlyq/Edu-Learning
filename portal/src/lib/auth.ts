import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "./prisma";

export const HOST_SESSION_COOKIE_NAME = "__Host-educore_session";
export const DEV_SESSION_COOKIE_NAME = "educore_session";
// Backward-compatible export for unit tests or callers inspecting default prod cookie name
export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? HOST_SESSION_COOKIE_NAME
    : DEV_SESSION_COOKIE_NAME;

const INSECURE_SECRET_SHA256 = new Set([
  // Hash dari placeholder lama & contoh umum agar ditolak tanpa menyimpan literal string
  "ad794043997c617f3d29ad00a1cb2f01a40010b4e7df4872528d883fcc54323b", // legacy dev placeholder
  "2bb80d537b1da3e38bd30361aa855686bde0eacd7162fef6a25fe97bf527a25b", // "secret"
  "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4", // "1234"
]);

const VALID_ROLES = new Set(["ADMIN", "INSTRUCTOR", "PROMOTER", "STUDENT"]);

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim() || "";
  const lower = secret.toLowerCase();
  const secretHash = crypto.createHash("sha256").update(secret).digest("hex");
  const isRepeatedChar = secret.length > 0 && /^([\s\S])\1+$/.test(secret);

  if (
    !secret ||
    secret.length < 32 ||
    lower.startsWith("replace_with") ||
    lower.includes("placeholder") ||
    lower.includes("changeme") ||
    lower.includes("your-secret") ||
    isRepeatedChar ||
    INSECURE_SECRET_SHA256.has(secretHash)
  ) {
    throw new Error(
      "Konfigurasi AUTH_SECRET tidak valid: wajib diisi minimal 32 karakter acak dan bukan nilai placeholder."
    );
  }
  return secret;
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: "ADMIN" | "INSTRUCTOR" | "PROMOTER" | "STUDENT";
  iat: number;
  exp: number;
}

export function signSessionToken(
  payload: Omit<SessionPayload, "iat" | "exp">,
  ttlMs = 7 * 24 * 60 * 60 * 1000
): string {
  const now = Date.now();
  const fullPayload: SessionPayload = {
    ...payload,
    iat: now,
    exp: now + ttlMs,
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    if (!data || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(data)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) {
      return null;
    }
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    const now = Date.now();
    if (
      typeof parsed.userId !== "string" ||
      !parsed.userId ||
      parsed.userId.length > 128 ||
      typeof parsed.email !== "string" ||
      !parsed.email ||
      parsed.email.length > 160 ||
      typeof parsed.role !== "string" ||
      !VALID_ROLES.has(parsed.role) ||
      typeof parsed.iat !== "number" ||
      !Number.isFinite(parsed.iat) ||
      parsed.iat <= 0 ||
      parsed.iat > now + 60_000 ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp) ||
      parsed.exp <= parsed.iat ||
      parsed.exp <= now
    ) {
      return null;
    }

    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;

  if (req.url.toLowerCase().startsWith("https://")) {
    return true;
  }

  if (process.env.TRUST_PROXY === "true") {
    const proto = req.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      .toLowerCase();
    if (proto === "https") return true;
  }

  return false;
}

export function getSessionCookieConfig(req?: Request) {
  const secure = req
    ? isHttpsRequest(req)
    : process.env.COOKIE_SECURE === "true";

  return {
    // Prefix __Host- hanya dipakai jika memenuhi Secure, Path=/, tanpa Domain, dan melalui HTTPS
    name: secure ? HOST_SESSION_COOKIE_NAME : DEV_SESSION_COOKIE_NAME,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      secure,
    },
  };
}

export function generateLookupToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function hashLookupToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function getLookupEncryptionKey(): Buffer {
  return crypto
    .createHash("sha256")
    .update(`lookup-token-enc:${getAuthSecret()}`)
    .digest();
}

export function encryptAdminToken(rawToken: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getLookupEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(rawToken, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptAdminToken(
  payload: string | null | undefined
): string | null {
  try {
    if (!payload || typeof payload !== "string") return null;
    const parts = payload.split(".");
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, "base64url");
    const tag = Buffer.from(tagB64, "base64url");
    const ciphertext = Buffer.from(dataB64, "base64url");
    if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
      return null;
    }
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getLookupEncryptionKey(),
      iv
    );
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export function verifyLookupToken(
  rawToken: string,
  expectedHash: string | null | undefined
): boolean {
  if (!rawToken || !expectedHash) return false;
  const computed = hashLookupToken(rawToken);
  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(expectedHash, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function getCurrentUser() {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  const forwardedProto =
    process.env.TRUST_PROXY === "true"
      ? headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase()
      : undefined;
  const isHttpsContext =
    process.env.COOKIE_SECURE === "true" || forwardedProto === "https";

  const hostToken = cookieStore.get(HOST_SESSION_COOKIE_NAME)?.value;
  const fallbackToken = isHttpsContext
    ? undefined
    : cookieStore.get(DEV_SESSION_COOKIE_NAME)?.value;

  const token = hostToken || fallbackToken;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      referralCode: true,
      moodleUserId: true,
      isMinor: true,
      guardianName: true,
      guardianConsent: true,
      createdAt: true,
    },
  });

  if (!user || user.role !== payload.role) {
    return null;
  }
  return user;
}
