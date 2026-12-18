import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  encryptAdminToken,
  generateLookupToken,
  getCurrentUser,
  hashLookupToken,
  verifyLookupToken,
} from "@/lib/auth";
import { resolveBestAttemptAndGate } from "@/lib/toefl-server";
import { toPublicToeflVerificationDto } from "@/lib/dto";
import {
  computeToeflSectionScore,
  computeToeflTotalScore,
} from "@/lib/constants";
import {
  getAllExamPacks,
  getExamPackById,
  listPublicExamPacks,
  toPublicExamQuestions,
} from "@/lib/toefl-exams";
import {
  checkRateLimitAsync,
  getClientIp,
  hashRateLimitKeyPart,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_TOEFL_POST_KEYS = new Set([
  "packId",
  "participantName",
  "participantEmail",
  "enrollmentCode",
  "accessToken",
  "answers",
]);

const NEW_CERT_CODE_REGEX = /^TOEFL-SIM-\d{4}-[0-9A-F]{32}$/;

function timingSafeEmailEquals(a: string, b: string): boolean {
  const ha = crypto
    .createHash("sha256")
    .update(a.trim().toLowerCase())
    .digest();
  const hb = crypto
    .createHash("sha256")
    .update(b.trim().toLowerCase())
    .digest();
  return crypto.timingSafeEqual(ha, hb);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();
  const token = searchParams.get("token")?.trim() || "";
  const legacyEmail = searchParams.get("email")?.trim().toLowerCase() || "";

  if (code) {
    const ip = getClientIp(req);
    const ipLimit = await checkRateLimitAsync(
      `toefl-lookup:${ip}`,
      30,
      15 * 60 * 1000
    );
    if (!ipLimit.allowed) {
      return rateLimitExceededResponse(ipLimit.retryAfterSeconds);
    }

    const codeLimit = await checkRateLimitAsync(
      `toefl-code:${hashRateLimitKeyPart(code)}`,
      15,
      15 * 60 * 1000
    );
    if (!codeLimit.allowed) {
      return rateLimitExceededResponse(codeLimit.retryAfterSeconds);
    }

    const [attempt, user] = await Promise.all([
      prisma.toeflAttempt.findUnique({
        where: { certificateCode: code },
      }),
      getCurrentUser(),
    ]);

    if (!attempt) {
      return NextResponse.json(
        {
          error:
            "Sertifikat simulasi tidak ditemukan atau kode sertifikat tidak valid.",
        },
        { status: 404 }
      );
    }

    const isAdmin = user?.role === "ADMIN";
    const isHighEntropyCode = NEW_CERT_CODE_REGEX.test(attempt.certificateCode);
    const hasProvidedToken = token.length > 0;
    const tokenMatches = verifyLookupToken(token, attempt.verificationHash);
    const isLegacyCode = !isHighEntropyCode || !attempt.verificationHash;
    const legacyEmailMatches =
      isLegacyCode &&
      Boolean(legacyEmail) &&
      timingSafeEmailEquals(legacyEmail, attempt.participantEmail);

    // Format baru (128-bit TOEFL-SIM-YYYY-<32 hex>) dapat diverifikasi cukup dengan kode sertifikat;
    // namun jika token ikut dikirim tetap wajib cocok. Kode pendek legacy tetap butuh token atau email.
    const authorized =
      isAdmin ||
      (hasProvidedToken
        ? tokenMatches
        : isHighEntropyCode && Boolean(attempt.verificationHash)) ||
      legacyEmailMatches;

    if (!authorized) {
      return NextResponse.json(
        {
          error:
            "Sertifikat simulasi tidak ditemukan atau kode sertifikat tidak valid.",
        },
        { status: 404 }
      );
    }

    if (
      !isAdmin &&
      attempt.verificationExpiresAt &&
      attempt.verificationExpiresAt.getTime() <= Date.now()
    ) {
      return NextResponse.json(
        {
          error:
            "Token verifikasi sertifikat simulasi telah kedaluwarsa. Hubungi admin untuk verifikasi ulang.",
        },
        { status: 410 }
      );
    }

    if (!isAdmin && !attempt.isPreviewOnly && attempt.enrollmentCode) {
      const existingTestimonial = await prisma.toeflTestimonial.findUnique({
        where: { enrollmentCode: attempt.enrollmentCode },
        select: { id: true },
      });
      if (!existingTestimonial) {
        return NextResponse.json(
          {
            error:
              "Sertifikat belum dibuka karena peserta belum mengisi rating dan testimoni pasca-ujian.",
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      attempt: toPublicToeflVerificationDto(attempt),
    });
  }

  const packs = listPublicExamPacks();
  const requestedPackId = searchParams.get("pack")?.trim();
  const defaultPack = getAllExamPacks()[0];
  const selectedPack = requestedPackId
    ? getExamPackById(requestedPackId)
    : defaultPack || null;

  if (!selectedPack) {
    return NextResponse.json(
      { error: "Paket ujian tidak ditemukan." },
      { status: 404 }
    );
  }

  const setting = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  return NextResponse.json({
    packs,
    activePack: {
      id: selectedPack.id,
      label: selectedPack.label,
      title: selectedPack.title,
      description: selectedPack.description,
      durationMinutes: selectedPack.durationMinutes,
      questionCount: selectedPack.questions.length,
      sectionCounts: selectedPack.sectionCounts,
    },
    questions: toPublicExamQuestions(selectedPack),
    paymentInfo: setting
      ? {
          bankName: setting.bankName,
          bankAccountNumber: setting.bankAccountNumber,
          bankAccountName: setting.bankAccountName,
          qrisLabel: setting.qrisLabel,
          qrisPayload: setting.qrisPayload,
          whatsappNumber: setting.whatsappNumber,
        }
      : null,
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(
      `toefl-submit:${ip}`,
      10,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 65_536);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_TOEFL_POST_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const requestedPackId =
      typeof body.packId === "string" && body.packId.trim()
        ? cleanText(body.packId, 40)
        : "quick-sim";
    const examPack = getExamPackById(requestedPackId);
    if (!examPack) {
      return NextResponse.json(
        { error: "Paket ujian TOEFL yang dipilih tidak valid." },
        { status: 400 }
      );
    }

    const participantNameInput = cleanText(body.participantName, 120) || "";
    const participantEmailRaw = cleanText(body.participantEmail, 160) || "";
    const enrollmentCode =
      typeof body.enrollmentCode === "string" && body.enrollmentCode.trim()
        ? cleanText(body.enrollmentCode.toUpperCase(), 40)
        : null;
    const accessToken =
      typeof body.accessToken === "string" ? body.accessToken.trim() : "";

    const isPreviewOnly = examPack.id === "quick-sim";

    if (isPreviewOnly) {
      if (
        !participantNameInput ||
        !participantEmailRaw ||
        !isValidEmail(participantEmailRaw.toLowerCase())
      ) {
        return NextResponse.json(
          { error: "Nama lengkap dan email valid peserta wajib diisi." },
          { status: 400 }
        );
      }
    } else if (!enrollmentCode) {
      return NextResponse.json(
        {
          error:
            "Paket Final Test wajib menggunakan Kode Pendaftaran yang sudah disetujui Admin.",
        },
        { status: 400 }
      );
    }
    const participantEmailInput = participantEmailRaw.toLowerCase();

    const rawAnswers = body.answers;
    if (
      !rawAnswers ||
      typeof rawAnswers !== "object" ||
      Array.isArray(rawAnswers)
    ) {
      return NextResponse.json(
        { error: "Format jawaban tidak valid." },
        { status: 400 }
      );
    }
    const answers = rawAnswers as Record<string, unknown>;

    const listeningQs = examPack.questions.filter(
      (q) => q.section === "LISTENING"
    );
    const structureQs = examPack.questions.filter(
      (q) => q.section === "STRUCTURE"
    );
    const readingQs = examPack.questions.filter(
      (q) => q.section === "READING"
    );

    const listeningCorrect = listeningQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;
    const structureCorrect = structureQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;
    const readingCorrect = readingQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;

    const listeningScore = computeToeflSectionScore(
      listeningCorrect,
      listeningQs.length,
      "LISTENING"
    );
    const structureScore = computeToeflSectionScore(
      structureCorrect,
      structureQs.length,
      "STRUCTURE"
    );
    const readingScore = computeToeflSectionScore(
      readingCorrect,
      readingQs.length,
      "READING"
    );
    const totalScore = computeToeflTotalScore(
      listeningScore,
      structureScore,
      readingScore
    );

    // Entropi minimal 128-bit untuk certificateCode + 192-bit token verifikasi terpisah (hanya hash yang disimpan)
    const randomHex128 = crypto.randomBytes(16).toString("hex").toUpperCase();
    const certificateCode = `TOEFL-SIM-${new Date().getFullYear()}-${randomHex128}`;
    const verificationToken = generateLookupToken();
    const verificationHash = hashLookupToken(verificationToken);
    const verificationTokenEnc = encryptAdminToken(verificationToken);

    const ttlDaysRaw = Number(process.env.TOEFL_TOKEN_TTL_DAYS || 0);
    const verificationExpiresAt =
      Number.isInteger(ttlDaysRaw) && ttlDaysRaw > 0
        ? new Date(Date.now() + ttlDaysRaw * 86_400_000)
        : null;

    if (isPreviewOnly) {
      const attempt = await prisma.toeflAttempt.create({
        data: {
          certificateCode,
          verificationHash,
          verificationTokenEnc,
          verificationExpiresAt,
          participantName: participantNameInput,
          participantEmail: participantEmailInput,
          enrollmentCode,
          packId: examPack.id,
          isPreviewOnly: true,
          attemptNumber: 1,
          listeningCorrect,
          structureCorrect,
          readingCorrect,
          listeningScore,
          structureScore,
          readingScore,
          totalScore,
        },
      });

      return NextResponse.json(
        {
          attempt: {
            ...toPublicToeflVerificationDto(attempt),
            participantName: attempt.participantName,
            listeningCorrect: attempt.listeningCorrect,
            structureCorrect: attempt.structureCorrect,
            readingCorrect: attempt.readingCorrect,
          },
          verificationToken,
          requiresTestimonial: false,
          hasTestimonial: false,
          packSummary: {
            packId: examPack.id,
            packTitle: examPack.title,
            totalQuestions: examPack.questions.length,
            listeningTotal: listeningQs.length,
            structureTotal: structureQs.length,
            readingTotal: readingQs.length,
          },
        },
        { status: 201 }
      );
    }

    // Final Test (140 soal): wajib Approval Admin + kuota maksimal 2x dengan paket soal yang sama + ambil nilai tertinggi
    const currentUser = await getCurrentUser();
    const outcome = await prisma.$transaction(async (tx) => {
      // Kunci baris Enrollment agar submit paralel tidak melewati kuota 2x
      await tx.$queryRawUnsafe(
        'SELECT id FROM "Enrollment" WHERE "registrationCode" = $1 FOR UPDATE',
        enrollmentCode
      );

      const enrollment = await tx.enrollment.findUnique({
        where: { registrationCode: enrollmentCode! },
      });

      const isAdmin = currentUser?.role === "ADMIN";
      const isOwnerByEmail =
        Boolean(currentUser) &&
        Boolean(enrollment) &&
        currentUser!.email.toLowerCase() ===
          enrollment!.applicantEmail.toLowerCase();

      if (
        !enrollment ||
        (!isAdmin &&
          !isOwnerByEmail &&
          !verifyLookupToken(accessToken, enrollment.lookupTokenHash))
      ) {
        return {
          errorStatus: 403,
          error:
            "Kode pendaftaran atau token akses tidak valid untuk mengerjakan Final Test.",
        };
      }

      if (enrollment.serviceType !== "TOEFL_PREDICTION") {
        return {
          errorStatus: 400,
          error: "Kode pendaftaran ini bukan untuk layanan TOEFL Prediction.",
        };
      }

      if (enrollment.paymentStatus !== "VERIFIED") {
        return {
          errorStatus: 403,
          error:
            "Pendaftaran Anda belum disetujui Admin. Silakan selesaikan pembayaran dan konfirmasi ke WhatsApp Admin.",
        };
      }

      const prevAttempts = await tx.toeflAttempt.findMany({
        where: {
          enrollmentCode: enrollment.registrationCode,
          isPreviewOnly: false,
        },
        orderBy: [{ attemptNumber: "asc" }, { completedAt: "asc" }],
      });

      if (prevAttempts.length >= enrollment.toeflMaxAttempts) {
        return {
          errorStatus: 409,
          error: `Kuota ${enrollment.toeflMaxAttempts}x kesempatan ujian untuk kode pendaftaran ini sudah terpakai habis.`,
        };
      }

      const lockedPackId =
        enrollment.assignedToeflPackId || prevAttempts[0]?.packId || null;
      if (lockedPackId && lockedPackId !== examPack.id) {
        return {
          errorStatus: 400,
          error: `Kesempatan ujian wajib memakai paket soal yang sama (${lockedPackId}).`,
        };
      }

      if (!enrollment.assignedToeflPackId) {
        await tx.enrollment.update({
          where: { id: enrollment.id },
          data: { assignedToeflPackId: examPack.id },
        });
      }

      const attemptNumber = prevAttempts.length + 1;
      const created = await tx.toeflAttempt.create({
        data: {
          certificateCode,
          verificationHash,
          verificationTokenEnc,
          verificationExpiresAt,
          participantName: enrollment.applicantName,
          participantEmail: enrollment.applicantEmail,
          enrollmentCode: enrollment.registrationCode,
          packId: examPack.id,
          isPreviewOnly: false,
          attemptNumber,
          listeningCorrect,
          structureCorrect,
          readingCorrect,
          listeningScore,
          structureScore,
          readingScore,
          totalScore,
        },
      });

      const allAttempts = [...prevAttempts, created];
      if (allAttempts.length >= enrollment.toeflMaxAttempts) {
        await tx.enrollment.update({
          where: { id: enrollment.id },
          data: { toeflCompleted: true },
        });
      }

      const gate = await resolveBestAttemptAndGate(
        tx,
        enrollment.registrationCode
      );

      return {
        errorStatus: null,
        created,
        best: gate.bestAttempt || created,
        bestVerificationToken: gate.requiresTestimonial
          ? ""
          : gate.bestVerificationToken,
        requiresTestimonial: gate.requiresTestimonial,
        hasTestimonial: gate.hasTestimonial,
        attemptsUsed: gate.attempts.length,
        maxAttempts: enrollment.toeflMaxAttempts,
        lockedPackId: examPack.id,
      };
    });

    if (outcome.errorStatus) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.errorStatus }
      );
    }

    const {
      created,
      best,
      bestVerificationToken,
      requiresTestimonial,
      hasTestimonial,
      attemptsUsed,
      maxAttempts,
      lockedPackId,
    } = outcome;

    // Aturan ujian: jangan mengirimkan kunci jawaban maupun pembahasan jawaban benar ke browser
    return NextResponse.json(
      {
        attempt: {
          ...toPublicToeflVerificationDto(created!),
          participantName: created!.participantName,
          listeningCorrect: created!.listeningCorrect,
          structureCorrect: created!.structureCorrect,
          readingCorrect: created!.readingCorrect,
        },
        bestAttempt: {
          ...toPublicToeflVerificationDto(best!),
          participantName: best!.participantName,
          listeningCorrect: best!.listeningCorrect,
          structureCorrect: best!.structureCorrect,
          readingCorrect: best!.readingCorrect,
        },
        verificationToken: bestVerificationToken,
        requiresTestimonial,
        hasTestimonial,
        attemptQuota: {
          attemptsUsed,
          maxAttempts,
          attemptsRemaining: Math.max(0, maxAttempts! - attemptsUsed!),
          lockedPackId,
        },
        packSummary: {
          packId: examPack.id,
          packTitle: examPack.title,
          totalQuestions: examPack.questions.length,
          listeningTotal: listeningQs.length,
          structureTotal: structureQs.length,
          readingTotal: readingQs.length,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(
      "Submit TOEFL error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memproses hasil simulasi TOEFL." },
      { status: 500 }
    );
  }
}
