import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-educore_session"
    : "educore_session";

const INSECURE_SECRET_SHA256 = new Set([
  // Hash dari placeholder lama & contoh umum agar ditolak tanpa menyimpan literal string
  "ad794043997c617f3d29ad00a1cb2f01a40010b4e7df4872528d883fcc54323b", // legacy dev placeholder
  "2bb80d537b1da3e38bd30361aa855686bde0eacd7162fef6a25fe97bf527a25b", // "secret"
  "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4", // "1234"
]);

const VALID_ROLES = new Set(["ADMIN", "INSTRUCTOR", "PROMOTER", "STUDENT"]);

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim() || "";
  const secretHash = crypto.createHash("sha256").update(secret).digest("hex");
  if (
    !secret ||
    secret.length < 32 ||
    secret.startsWith("REPLACE_WITH") ||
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

    if (
      typeof parsed.userId !== "string" ||
      !parsed.userId ||
      typeof parsed.email !== "string" ||
      !parsed.email ||
      typeof parsed.role !== "string" ||
      !VALID_ROLES.has(parsed.role) ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function generateLookupToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function hashLookupToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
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
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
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
