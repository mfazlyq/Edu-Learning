import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  decryptAdminToken,
  encryptAdminToken,
  generateLookupToken,
  getCurrentUser,
  hashLookupToken,
  verifyLookupToken,
} from "@/lib/auth";
import { maskEmail } from "@/lib/dto";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { assertAllowedKeys, cleanText, parseJsonObject } from "@/lib/validation";

const ALLOWED_ACCESS_KEYS = new Set(["registrationCode", "accessToken"]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`toefl-access:${ip}`, 30, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 8_192);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_ACCESS_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const registrationCode = (cleanText(body.registrationCode, 40) || "").toUpperCase();
    const accessToken =
      typeof body.accessToken === "string" ? body.accessToken.trim() : "";

    if (!registrationCode) {
      return NextResponse.json(
        { error: "Kode pendaftaran wajib diisi." },
        { status: 400 }
      );
    }

    const [enrollment, user, setting] = await Promise.all([
      prisma.enrollment.findUnique({ where: { registrationCode } }),
      getCurrentUser(),
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
    ]);

    const isAdmin = user?.role === "ADMIN";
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
        {
          error:
            "Kode pendaftaran ini bukan untuk layanan TOEFL ITP Prediction Test.",
        },
        { status: 400 }
      );
    }

    const paymentInfo = setting
      ? {
          bankName: setting.bankName,
          bankAccountNumber: setting.bankAccountNumber,
          bankAccountName: setting.bankAccountName,
          qrisLabel: setting.qrisLabel,
          qrisPayload: setting.qrisPayload,
          whatsappNumber: setting.whatsappNumber,
        }
      : null;

    if (enrollment.paymentStatus !== "VERIFIED") {
      return NextResponse.json({
        allowed: false,
        registrationCode: enrollment.registrationCode,
        paymentStatus: enrollment.paymentStatus,
        amountDue: enrollment.amountDue,
        participantName: enrollment.applicantName,
        participantEmailMasked: maskEmail(enrollment.applicantEmail),
        paymentInfo,
      });
    }

    const attempts = await prisma.toeflAttempt.findMany({
      where: {
        enrollmentCode: enrollment.registrationCode,
        isPreviewOnly: false,
      },
      orderBy: [{ attemptNumber: "asc" }, { completedAt: "asc" }],
    });

    const attemptsUsed = attempts.length;
    const maxAttempts = enrollment.toeflMaxAttempts;
    const attemptsRemaining = Math.max(0, maxAttempts - attemptsUsed);
    const lockedPackId =
      enrollment.assignedToeflPackId || attempts[0]?.packId || null;

    // Pilih skor tertinggi (totalScore tertinggi; jika seri, pilih percobaan terbaru)
    const sortedBest = [...attempts].sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      return b.completedAt.getTime() - a.completedAt.getTime();
    });
    const bestAttemptRecord = sortedBest[0] || null;

    let bestVerificationToken = "";
    if (bestAttemptRecord) {
      // Gunakan ulang token terenkripsi yang sudah terbit agar PDF sertifikat yang sudah diunduh tetap valid
      const preservedToken = decryptAdminToken(
        bestAttemptRecord.verificationTokenEnc
      );
      if (preservedToken) {
        bestVerificationToken = preservedToken;
      } else {
        bestVerificationToken = generateLookupToken();
        await prisma.toeflAttempt.update({
          where: { id: bestAttemptRecord.id },
          data: {
            verificationHash: hashLookupToken(bestVerificationToken),
            verificationTokenEnc: encryptAdminToken(bestVerificationToken),
          },
        });
      }
    }

    return NextResponse.json({
      allowed: true,
      registrationCode: enrollment.registrationCode,
      participantName: enrollment.applicantName,
      participantEmailMasked: maskEmail(enrollment.applicantEmail),
      attemptsUsed,
      maxAttempts,
      attemptsRemaining,
      lockedPackId,
      attemptsSummary: attempts.map((a) => ({
        attemptNumber: a.attemptNumber,
        packId: a.packId,
        listeningScore: a.listeningScore,
        structureScore: a.structureScore,
        readingScore: a.readingScore,
        totalScore: a.totalScore,
        certificateCode: a.certificateCode,
        completedAt: a.completedAt,
      })),
      bestAttempt: bestAttemptRecord
        ? {
            certificateCode: bestAttemptRecord.certificateCode,
            participantName: bestAttemptRecord.participantName,
            packId: bestAttemptRecord.packId,
            attemptNumber: bestAttemptRecord.attemptNumber,
            listeningCorrect: bestAttemptRecord.listeningCorrect,
            structureCorrect: bestAttemptRecord.structureCorrect,
            readingCorrect: bestAttemptRecord.readingCorrect,
            listeningScore: bestAttemptRecord.listeningScore,
            structureScore: bestAttemptRecord.structureScore,
            readingScore: bestAttemptRecord.readingScore,
            totalScore: bestAttemptRecord.totalScore,
            completedAt: bestAttemptRecord.completedAt,
            isOfficialEtsScore: false,
            isPreviewOnly: false,
          }
        : null,
      bestVerificationToken,
      paymentInfo,
    });
  } catch (err) {
    console.error(
      "TOEFL access check error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memeriksa akses ujian TOEFL." },
      { status: 500 }
    );
  }
}
