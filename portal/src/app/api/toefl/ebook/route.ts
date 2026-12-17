import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, verifyLookupToken } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import {
  TOEFL_ACADEMIC_VOCAB,
  TOEFL_EBOOK_CHAPTERS,
  TOEFL_EBOOK_META,
  TOEFL_PART_A_IDIOMS,
} from "@/lib/toefl-ebook";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { assertAllowedKeys, cleanText, parseJsonObject } from "@/lib/validation";

const ALLOWED_EBOOK_KEYS = new Set(["registrationCode", "accessToken"]);

export async function GET() {
  const [user, setting] = await Promise.all([
    getCurrentUser(),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  const flags = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";
  if (!flags.enableToefl && !isAdmin) {
    return NextResponse.json(
      { error: "Layanan TOEFL ITP® Prediction sedang tidak aktif." },
      { status: 403 }
    );
  }

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";

  if (isAdmin) {
    return NextResponse.json({
      unlocked: true,
      isAdminPreview: true,
      participantName: user.name,
      registrationCode: "ADMIN-PREVIEW",
      businessName,
      meta: TOEFL_EBOOK_META,
      chapters: TOEFL_EBOOK_CHAPTERS,
      vocab: TOEFL_ACADEMIC_VOCAB,
      idioms: TOEFL_PART_A_IDIOMS,
    });
  }

  // Untuk pengunjung umum: hanya kirim preview bab publik
  return NextResponse.json({
    unlocked: false,
    businessName,
    meta: TOEFL_EBOOK_META,
    chapters: TOEFL_EBOOK_CHAPTERS.map((ch) =>
      ch.isPublicPreview
        ? ch
        : {
            id: ch.id,
            number: ch.number,
            title: ch.title,
            subtitle: ch.subtitle,
            readingMinutes: ch.readingMinutes,
            isPublicPreview: false,
            objectives: ch.objectives,
            concepts: [],
            drills: [],
          }
    ),
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`toefl-ebook:${ip}`, 30, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 8_192);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_EBOOK_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const registrationCode = (cleanText(body.registrationCode, 40) || "").toUpperCase();
    const accessToken =
      typeof body.accessToken === "string" ? body.accessToken.trim() : "";

    if (!registrationCode) {
      return NextResponse.json(
        { error: "Kode pendaftaran (EDU-...) wajib diisi." },
        { status: 400 }
      );
    }

    const [enrollment, user, setting] = await Promise.all([
      prisma.enrollment.findUnique({ where: { registrationCode } }),
      getCurrentUser(),
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
    ]);

    const flags = resolveFeatureFlags(setting);
    const isAdmin = user?.role === "ADMIN";
    if (!flags.enableToefl && !isAdmin) {
      return NextResponse.json(
        { error: "Layanan TOEFL ITP® Prediction sedang tidak aktif." },
        { status: 403 }
      );
    }

    const isOwnerByEmail =
      Boolean(user) &&
      Boolean(enrollment) &&
      user!.email.toLowerCase() === enrollment!.applicantEmail.toLowerCase();

    if (
      !enrollment ||
      (!isAdmin &&
        !isOwnerByEmail &&
        !verifyLookupToken(accessToken, enrollment.lookupTokenHash))
    ) {
      return NextResponse.json(
        { error: "Kode pendaftaran tidak ditemukan atau token akses tidak valid." },
        { status: 404 }
      );
    }

    if (enrollment.serviceType !== "TOEFL_PREDICTION") {
      return NextResponse.json(
        { error: "Kode pendaftaran ini bukan untuk layanan TOEFL ITP® Prediction." },
        { status: 400 }
      );
    }

    const businessName =
      setting?.businessName || "PT. Digilearn Technology Indonesia";

    if (enrollment.paymentStatus !== "VERIFIED" && !isAdmin) {
      return NextResponse.json({
        unlocked: false,
        registrationCode: enrollment.registrationCode,
        paymentStatus: enrollment.paymentStatus,
        amountDue: enrollment.amountDue,
        participantName: enrollment.applicantName,
        businessName,
      });
    }

    return NextResponse.json({
      unlocked: true,
      registrationCode: enrollment.registrationCode,
      participantName: enrollment.applicantName,
      businessName,
      meta: TOEFL_EBOOK_META,
      chapters: TOEFL_EBOOK_CHAPTERS,
      vocab: TOEFL_ACADEMIC_VOCAB,
      idioms: TOEFL_PART_A_IDIOMS,
    });
  } catch (err) {
    console.error(
      "TOEFL ebook unlock error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal membuka E-Book materi TOEFL." },
      { status: 500 }
    );
  }
}
