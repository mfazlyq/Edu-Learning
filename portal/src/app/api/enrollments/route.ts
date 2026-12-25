import crypto from "crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  encryptAdminToken,
  generateLookupToken,
  getCurrentUser,
  hashLookupToken,
  verifyLookupToken,
} from "@/lib/auth";
import { toPublicEnrollmentDto } from "@/lib/dto";
import {
  EXCEL_COURSE_PRICE_DEFAULT,
  TOEFL_PRICE_DEFAULT,
} from "@/lib/constants";
import { resolveFeatureFlags } from "@/lib/features";
import { getServicePromoPricing, resolvePromoConfig } from "@/lib/promo";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  VALID_APPLICANT_ROLES,
  VALID_LEARNING_MODES,
  VALID_PAYMENT_METHODS,
  VALID_SERVICE_TYPES,
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseJsonObject,
  parseStrictBoolean,
} from "@/lib/validation";

const ALLOWED_ENROLLMENT_CREATE_KEYS = new Set([
  "serviceType",
  "courseId",
  "requestedTopic",
  "preferredMode",
  "applicantName",
  "applicantEmail",
  "applicantPhone",
  "applicantRole",
  "isMinor",
  "guardianName",
  "guardianPhone",
  "guardianConsent",
  "antiJokiAgreed",
  "privacyAgreed",
  "referralCodeUsed",
  "paymentMethod",
  "paymentProofNote",
]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();
  const token = searchParams.get("token")?.trim() || "";

  if (code) {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(
      `enroll-lookup:${ip}`,
      30,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const user = await getCurrentUser();
    const isAdmin = user?.role === "ADMIN";

    const enrollment = await prisma.enrollment.findUnique({
      where: { registrationCode: code },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            category: true,
            learningMode: true,
            livePlatform: true,
            liveLink: true,
            lmsCourseUrl: true,
            moodleCourseId: true,
            scheduleNote: true,
          },
        },
      },
    });

    const isOwnerByEmail =
      Boolean(user) &&
      Boolean(enrollment) &&
      user!.email.toLowerCase() === enrollment!.applicantEmail.toLowerCase();

    if (
      !enrollment ||
      (!isAdmin &&
        !isOwnerByEmail &&
        !verifyLookupToken(token, enrollment.lookupTokenHash))
    ) {
      return NextResponse.json(
        { error: "Pendaftaran tidak ditemukan atau token akses tidak valid." },
        { status: 404 }
      );
    }

    const [setting, toeflAttempts, excelProgressCount, excelCert] =
      await Promise.all([
        prisma.siteSetting.findUnique({ where: { id: "default" } }),
        enrollment.serviceType === "TOEFL_PREDICTION"
          ? prisma.toeflAttempt.findMany({
              where: {
                enrollmentCode: enrollment.registrationCode,
                isPreviewOnly: false,
              },
              orderBy: [{ totalScore: "desc" }, { completedAt: "desc" }],
              select: {
                attemptNumber: true,
                packId: true,
                totalScore: true,
                certificateCode: true,
                completedAt: true,
              },
            })
          : Promise.resolve([]),
        enrollment.serviceType === "EXCEL_COURSE"
          ? prisma.excelModuleProgress.count({
              where: {
                enrollmentCode: enrollment.registrationCode,
                passed: true,
              },
            })
          : Promise.resolve(0),
        enrollment.serviceType === "EXCEL_COURSE"
          ? prisma.excelCertificate.findUnique({
              where: { enrollmentCode: enrollment.registrationCode },
              select: { certificateCode: true, averageScore: true },
            })
          : Promise.resolve(null),
      ]);

    return NextResponse.json({
      enrollment: toPublicEnrollmentDto(enrollment),
      toeflQuota:
        enrollment.serviceType === "TOEFL_PREDICTION"
          ? {
              attemptsUsed: toeflAttempts.length,
              maxAttempts: enrollment.toeflMaxAttempts,
              attemptsRemaining: Math.max(
                0,
                enrollment.toeflMaxAttempts - toeflAttempts.length
              ),
              lockedPackId:
                enrollment.assignedToeflPackId ||
                toeflAttempts[0]?.packId ||
                null,
              bestScore: toeflAttempts[0]?.totalScore ?? null,
            }
          : null,
      excelSummary:
        enrollment.serviceType === "EXCEL_COURSE"
          ? {
              passedModules: excelProgressCount,
              totalModules: 5,
              certificateCode: excelCert?.certificateCode || null,
              averageScore: excelCert?.averageScore ?? null,
            }
          : null,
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

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 }
    );
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const enrollments = await prisma.enrollment.findMany({
    include: {
      course: { select: { id: true, title: true, category: true } },
      referrer: { select: { id: true, name: true, referralCode: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ enrollments });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(
      `enroll-create:${ip}`,
      12,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_ENROLLMENT_CREATE_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const serviceType = String(body.serviceType || "CLASS_SINGLE");
    if (!VALID_SERVICE_TYPES.has(serviceType)) {
      return NextResponse.json(
        { error: "Jenis layanan tidak valid." },
        { status: 400 }
      );
    }

    const [flagSetting, currentUser] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
      getCurrentUser(),
    ]);
    const flags = resolveFeatureFlags(flagSetting);
    const isAdminUser = currentUser?.role === "ADMIN";

    if (serviceType === "TOEFL_PREDICTION" && !flags.enableToefl && !isAdminUser) {
      return NextResponse.json(
        { error: "Pendaftaran TOEFL ITP® Prediction sedang tidak aktif." },
        { status: 403 }
      );
    }
    if (serviceType === "EXCEL_COURSE" && !flags.enableExcelCourse && !isAdminUser) {
      return NextResponse.json(
        { error: "Pendaftaran Kursus Excel sedang tidak aktif." },
        { status: 403 }
      );
    }
    if (
      serviceType !== "TOEFL_PREDICTION" &&
      serviceType !== "EXCEL_COURSE" &&
      !flags.enableOnlineClasses &&
      !isAdminUser
    ) {
      return NextResponse.json(
        {
          error:
            "Pendaftaran kelas online sedang dalam pengembangan. Saat ini layanan aktif untuk umum adalah TOEFL ITP® Prediction Test.",
        },
        { status: 403 }
      );
    }

    const preferredMode = String(body.preferredMode || "MIX_TATAP_MAYA");
    if (!VALID_LEARNING_MODES.has(preferredMode)) {
      return NextResponse.json(
        { error: "Konsep belajar tidak valid." },
        { status: 400 }
      );
    }

    const applicantName = cleanText(body.applicantName, 120);
    const applicantEmailRaw = cleanText(body.applicantEmail, 160);
    const applicantPhone = normalizePhone(body.applicantPhone);
    const applicantRole = String(body.applicantRole || "Mahasiswa");

    if (
      !applicantName ||
      !applicantEmailRaw ||
      !isValidEmail(applicantEmailRaw.toLowerCase()) ||
      !applicantPhone ||
      !VALID_APPLICANT_ROLES.has(applicantRole)
    ) {
      return NextResponse.json(
        {
          error:
            "Nama, email valid, nomor WhatsApp valid, dan status peserta wajib diisi.",
        },
        { status: 400 }
      );
    }
    const applicantEmail = applicantEmailRaw.toLowerCase();

    const isMinorCheck =
      body.isMinor === undefined
        ? { ok: true as const, value: false }
        : parseStrictBoolean(body.isMinor, "isMinor");
    if (!isMinorCheck.ok) {
      return NextResponse.json({ error: isMinorCheck.error }, { status: 400 });
    }
    const isMinor = isMinorCheck.value;

    const guardianConsentCheck =
      body.guardianConsent === undefined
        ? { ok: true as const, value: false }
        : parseStrictBoolean(body.guardianConsent, "guardianConsent");
    if (!guardianConsentCheck.ok) {
      return NextResponse.json(
        { error: guardianConsentCheck.error },
        { status: 400 }
      );
    }
    const guardianConsent = guardianConsentCheck.value;

    const guardianName = body.guardianName
      ? cleanText(body.guardianName, 120)
      : null;
    const guardianPhone = body.guardianPhone
      ? normalizePhone(body.guardianPhone)
      : null;

    if (isMinor && (!guardianName || !guardianPhone || !guardianConsent)) {
      return NextResponse.json(
        {
          error:
            "Untuk peserta di bawah umur, nama wali, nomor WhatsApp wali valid, dan persetujuan orang tua/wali wajib diisi.",
        },
        { status: 400 }
      );
    }

    const antiJokiCheck = parseStrictBoolean(
      body.antiJokiAgreed,
      "antiJokiAgreed"
    );
    const privacyCheck = parseStrictBoolean(body.privacyAgreed, "privacyAgreed");
    if (!antiJokiCheck.ok || !privacyCheck.ok) {
      return NextResponse.json(
        {
          error:
            "Field antiJokiAgreed dan privacyAgreed wajib berupa boolean true.",
        },
        { status: 400 }
      );
    }
    const antiJokiAgreed = antiJokiCheck.value;
    const privacyAgreed = privacyCheck.value;
    if (!antiJokiAgreed || !privacyAgreed) {
      return NextResponse.json(
        {
          error:
            "Anda wajib menyetujui batas layanan pendampingan belajar (bukan joki tugas/ujian) dan kebijakan data pribadi.",
        },
        { status: 400 }
      );
    }

    const courseId =
      typeof body.courseId === "string" && body.courseId.trim()
        ? body.courseId.trim()
        : null;
    const requestedTopic =
      typeof body.requestedTopic === "string" && body.requestedTopic.trim()
        ? cleanText(body.requestedTopic, 250)
        : null;

    if (serviceType === "CUSTOM_REQUEST" && !requestedTopic) {
      return NextResponse.json(
        { error: "Tuliskan topik atau mata pelajaran yang ingin di-request." },
        { status: 400 }
      );
    }

    let course = null;
    if (
      serviceType !== "TOEFL_PREDICTION" &&
      serviceType !== "EXCEL_COURSE" &&
      serviceType !== "CUSTOM_REQUEST"
    ) {
      if (!courseId) {
        return NextResponse.json(
          { error: "Kelas wajib dipilih." },
          { status: 400 }
        );
      }
      course = await prisma.course.findFirst({
        where: { id: courseId, isActive: true },
      });
      if (!course) {
        return NextResponse.json(
          { error: "Kelas yang dipilih tidak ditemukan atau tidak aktif." },
          { status: 404 }
        );
      }
      if (serviceType === "FREE_TRIAL" && !course.trialAvailable) {
        return NextResponse.json(
          { error: "Kelas ini belum menyediakan sesi percobaan gratis." },
          { status: 400 }
        );
      }
    }

    // Pemeriksaan cepat sebelum transaksi (integritas concurrency ditegakkan oleh partial unique index PostgreSQL)
    const duplicate = await prisma.enrollment.findFirst({
      where: {
        applicantEmail,
        serviceType,
        courseId: course?.id ?? null,
        toeflCompleted: false,
        paymentStatus: {
          in: ["FREE", "PENDING_PAYMENT", "WAITING_VERIFICATION", "VERIFIED"],
        },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "Email ini sudah memiliki pendaftaran aktif untuk layanan/kelas tersebut.",
        },
        { status: 409 }
      );
    }

    // Harga dasar & promo dihitung mutlak di server
    let baseAmount = 0;
    if (serviceType === "FREE_TRIAL") {
      baseAmount = 0;
    } else if (serviceType === "TOEFL_PREDICTION") {
      baseAmount = TOEFL_PRICE_DEFAULT;
    } else if (serviceType === "EXCEL_COURSE") {
      baseAmount = EXCEL_COURSE_PRICE_DEFAULT;
    } else if (serviceType === "CLASS_PACKAGE") {
      baseAmount = course!.pricePackage;
    } else if (serviceType === "CUSTOM_REQUEST") {
      baseAmount = 150000;
    } else {
      baseAmount = course!.priceSingle;
    }

    const promoConfig = resolvePromoConfig(flagSetting);
    const promoPricing = getServicePromoPricing(
      serviceType,
      baseAmount,
      promoConfig
    );
    const amountDue = promoPricing.finalPrice;
    const promoThemeApplied = promoPricing.hasPromo
      ? promoPricing.promoTheme || "Promo Spesial"
      : null;
    const promoDiscountPctApplied = promoPricing.hasPromo
      ? promoPricing.discountPct
      : 0;

    const referralCodeUsed =
      typeof body.referralCodeUsed === "string" && body.referralCodeUsed.trim()
        ? body.referralCodeUsed.trim().toUpperCase().slice(0, 32)
        : null;

    let referrerId: string | null = null;
    if (referralCodeUsed) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: referralCodeUsed },
        select: { id: true, email: true },
      });
      if (!referrer) {
        return NextResponse.json(
          { error: `Kode referral "${referralCodeUsed}" tidak valid.` },
          { status: 400 }
        );
      }
      if (referrer.email.toLowerCase() === applicantEmail) {
        return NextResponse.json(
          { error: "Kode referral sendiri tidak dapat digunakan." },
          { status: 400 }
        );
      }
      referrerId = referrer.id;
    }

    const rawPaymentMethod = String(body.paymentMethod || "TRANSFER");
    if (amountDue > 0 && !VALID_PAYMENT_METHODS.has(rawPaymentMethod)) {
      return NextResponse.json(
        { error: "Metode pembayaran tidak valid." },
        { status: 400 }
      );
    }
    const paymentMethod =
      amountDue === 0
        ? "FREE_TRIAL"
        : rawPaymentMethod === "FREE_TRIAL"
          ? "TRANSFER"
          : rawPaymentMethod;

    const paymentProofNote =
      amountDue > 0 &&
      typeof body.paymentProofNote === "string" &&
      body.paymentProofNote.trim()
        ? cleanText(body.paymentProofNote, 300)
        : null;

    const paymentStatus =
      amountDue === 0
        ? "FREE"
        : paymentProofNote
          ? "WAITING_VERIFICATION"
          : "PENDING_PAYMENT";

    const randomSuffix = crypto.randomBytes(4).toString("hex").toUpperCase();
    const codePrefix = serviceType === "EXCEL_COURSE" ? "EXL" : "EDU";
    const registrationCode = `${codePrefix}-${new Date()
      .toISOString()
      .slice(0, 7)
      .replace("-", "")}-${randomSuffix}`;
    const lookupToken = generateLookupToken();
    const lookupTokenHash = hashLookupToken(lookupToken);
    const lookupTokenEnc = encryptAdminToken(lookupToken);

    const enrollment = await prisma.$transaction(async (tx) => {
      const created = await tx.enrollment.create({
        data: {
          registrationCode,
          lookupTokenHash,
          lookupTokenEnc,
          serviceType,
          courseId: course?.id ?? null,
          requestedTopic,
          preferredMode,
          applicantName,
          applicantEmail,
          applicantPhone,
          applicantRole,
          isMinor,
          guardianName: isMinor ? guardianName : null,
          guardianPhone: isMinor ? guardianPhone : null,
          guardianConsent: isMinor ? guardianConsent : false,
          antiJokiAgreed,
          privacyAgreed,
          referralCodeUsed,
          referrerId,
          amountDue,
          promoThemeApplied,
          promoDiscountPctApplied,
          paymentMethod,
          paymentProofNote,
          paymentStatus,
        },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              category: true,
              livePlatform: true,
              liveLink: true,
              lmsCourseUrl: true,
              moodleCourseId: true,
              scheduleNote: true,
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          action: "ENROLLMENT_CREATED",
          targetType: "Enrollment",
          targetId: created.id,
          ipAddress: ip,
          metadata: JSON.stringify({
            serviceType,
            amountDue,
            paymentStatus,
          }),
        },
      });

      return created;
    });

    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json(
      {
        enrollment: toPublicEnrollmentDto(enrollment),
        lookupToken,
        paymentInfo: setting
          ? {
              bankName: setting.bankName,
              bankAccountNumber: setting.bankAccountNumber,
              bankAccountName: setting.bankAccountName,
              qrisLabel: setting.qrisLabel,
              whatsappNumber: setting.whatsappNumber,
            }
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error:
            "Email ini sudah memiliki pendaftaran aktif untuk layanan/kelas tersebut.",
        },
        { status: 409 }
      );
    }

    console.error(
      "Create enrollment error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal menyimpan pendaftaran." },
      { status: 500 }
    );
  }
}
