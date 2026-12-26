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
import { toPublicEnrollmentDto } from "@/lib/dto";
import { syncVerifiedEnrollmentToMoodle } from "@/lib/moodle";
import {
  dispatchEnrollmentAccessWhatsApp,
  type WaDispatchResult,
} from "@/lib/whatsapp-gateway";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  VALID_ADMIN_PAYMENT_STATUSES,
  assertAllowedKeys,
  cleanText,
  parseEnum,
  parseJsonObject,
} from "@/lib/validation";

import { getExamPackById } from "@/lib/toefl-exams";

const ALLOWED_PUBLIC_PROOF_KEYS = new Set([
  "registrationCode",
  "lookupToken",
  "paymentMethod",
  "paymentProofNote",
]);

const ALLOWED_ADMIN_PATCH_KEYS = new Set([
  "paymentStatus",
  "adminNotes",
  "assignedToeflPackId",
  "regenerateAccessToken",
]);
const PUBLIC_PROOF_PAYMENT_METHODS = new Set(["TRANSFER", "QRIS"]);

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ip = getClientIp(req);

    const existing = await prisma.enrollment.findUnique({
      where: { id },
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
    if (!existing) {
      return NextResponse.json(
        { error: "Data pendaftaran tidak ditemukan." },
        { status: 404 }
      );
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const user = await getCurrentUser();

    // Non-admin hanya boleh mengirim catatan bukti bayar dengan registrationCode + lookupToken yang sah
    if (!user || user.role !== "ADMIN") {
      const limit = await checkRateLimitAsync(
        `enroll-proof:${ip}`,
        15,
        15 * 60 * 1000
      );
      if (!limit.allowed) {
        return rateLimitExceededResponse(limit.retryAfterSeconds);
      }

      const publicKeyCheck = assertAllowedKeys(body, ALLOWED_PUBLIC_PROOF_KEYS);
      if (!publicKeyCheck.ok) {
        return NextResponse.json(
          { error: "Akses ditolak: field perubahan status hanya untuk admin." },
          { status: 403 }
        );
      }

      const providedCode = String(body.registrationCode || "")
        .trim()
        .toUpperCase();
      const providedToken = String(body.lookupToken || "").trim();
      const isOwner =
        Boolean(user) &&
        user!.email.toLowerCase() === existing.applicantEmail.toLowerCase();

      if (
        !providedCode ||
        providedCode !== existing.registrationCode ||
        (!isOwner && !verifyLookupToken(providedToken, existing.lookupTokenHash))
      ) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }

      if (
        existing.paymentStatus === "VERIFIED" ||
        existing.paymentStatus === "FREE" ||
        existing.amountDue === 0
      ) {
        return NextResponse.json(
          { error: "Pembayaran untuk pendaftaran ini sudah selesai." },
          { status: 400 }
        );
      }

      const proofNote = cleanText(body.paymentProofNote, 300);
      const methodRes =
        body.paymentMethod === undefined
          ? { ok: true as const, value: "TRANSFER" }
          : parseEnum(
              body.paymentMethod,
              PUBLIC_PROOF_PAYMENT_METHODS,
              "paymentMethod"
            );

      if (!methodRes.ok) {
        return NextResponse.json({ error: methodRes.error }, { status: 400 });
      }
      if (!proofNote) {
        return NextResponse.json(
          { error: "Catatan bukti pembayaran wajib diisi (maks 300 karakter)." },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const saved = await tx.enrollment.update({
          where: { id },
          data: {
            paymentMethod: methodRes.value,
            paymentProofNote: proofNote,
            paymentStatus: "WAITING_VERIFICATION",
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
            actorId: user?.id ?? null,
            actorRole: user?.role ?? "PUBLIC_TOKEN",
            action: "ENROLLMENT_PROOF_SUBMITTED",
            targetType: "Enrollment",
            targetId: saved.id,
            ipAddress: ip,
            metadata: JSON.stringify({ paymentMethod: methodRes.value }),
          },
        });

        return saved;
      });

      return NextResponse.json({
        enrollment: toPublicEnrollmentDto(updated),
      });
    }

    // Admin verifikasi / penolakan / catatan admin
    const adminKeyCheck = assertAllowedKeys(body, ALLOWED_ADMIN_PATCH_KEYS);
    if (!adminKeyCheck.ok) {
      return NextResponse.json({ error: adminKeyCheck.error }, { status: 400 });
    }

    let nextStatus = existing.paymentStatus;
    if (body.paymentStatus !== undefined) {
      if (existing.paymentStatus === "FREE") {
        return NextResponse.json(
          { error: "Status pendaftaran gratis tidak dapat diubah." },
          { status: 400 }
        );
      }
      const statusCheck = parseEnum(
        body.paymentStatus,
        VALID_ADMIN_PAYMENT_STATUSES,
        "paymentStatus"
      );
      if (!statusCheck.ok) {
        return NextResponse.json({ error: statusCheck.error }, { status: 400 });
      }
      nextStatus = statusCheck.value;
    }

    const adminNotes =
      body.adminNotes !== undefined
        ? body.adminNotes === null || body.adminNotes === ""
          ? null
          : cleanText(body.adminNotes, 500)
        : existing.adminNotes;

    if (
      body.adminNotes !== undefined &&
      body.adminNotes !== null &&
      body.adminNotes !== "" &&
      !adminNotes
    ) {
      return NextResponse.json(
        { error: "adminNotes harus berupa teks valid maksimal 500 karakter." },
        { status: 400 }
      );
    }

    let nextAssignedToeflPackId = existing.assignedToeflPackId;
    if (body.assignedToeflPackId !== undefined) {
      if (existing.serviceType !== "TOEFL_PREDICTION") {
        return NextResponse.json(
          { error: "assignedToeflPackId hanya untuk pendaftaran TOEFL." },
          { status: 400 }
        );
      }
      if (
        body.assignedToeflPackId === null ||
        String(body.assignedToeflPackId).trim() === ""
      ) {
        nextAssignedToeflPackId = null;
      } else {
        const packIdCandidate = cleanText(body.assignedToeflPackId, 40);
        const packObj = getExamPackById(packIdCandidate);
        if (!packObj || packObj.id === "quick-sim") {
          return NextResponse.json(
            {
              error:
                "Paket soal TOEFL tidak valid (pilih final-test-1, final-test-2, atau final-test-3).",
            },
            { status: 400 }
          );
        }
        nextAssignedToeflPackId = packObj.id;
      }
    }

    let nextLookupHash = existing.lookupTokenHash;
    let nextLookupEnc = existing.lookupTokenEnc;
    let newlyGeneratedToken: string | null = null;
    let resolvedAccessToken: string | null = null;
    if (body.regenerateAccessToken !== undefined) {
      if (body.regenerateAccessToken !== true) {
        return NextResponse.json(
          { error: "regenerateAccessToken harus bernilai boolean true." },
          { status: 400 }
        );
      }
      newlyGeneratedToken = generateLookupToken();
      nextLookupHash = hashLookupToken(newlyGeneratedToken);
      nextLookupEnc = encryptAdminToken(newlyGeneratedToken);
      resolvedAccessToken = newlyGeneratedToken;
    } else if (nextStatus === "VERIFIED") {
      const decrypted = decryptAdminToken(existing.lookupTokenEnc);
      if (decrypted) {
        resolvedAccessToken = decrypted;
      } else {
        newlyGeneratedToken = generateLookupToken();
        nextLookupHash = hashLookupToken(newlyGeneratedToken);
        nextLookupEnc = encryptAdminToken(newlyGeneratedToken);
        resolvedAccessToken = newlyGeneratedToken;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.enrollment.update({
        where: { id },
        data: {
          paymentStatus: nextStatus,
          adminNotes,
          assignedToeflPackId: nextAssignedToeflPackId,
          lookupTokenHash: nextLookupHash,
          lookupTokenEnc: nextLookupEnc,
          verifiedAt:
            nextStatus === "VERIFIED"
              ? existing.verifiedAt ?? new Date()
              : existing.verifiedAt,
        },
      });

      if (
        nextStatus === "VERIFIED" &&
        existing.referrerId &&
        existing.amountDue > 0
      ) {
        const setting = await tx.siteSetting.findUnique({
          where: { id: "default" },
        });
        const pct = Math.min(
          50,
          Math.max(0, setting?.defaultReferralCommissionPct ?? 10)
        );
        const commissionAmount = Math.round((existing.amountDue * pct) / 100);
        // Atomik & idempotent via unique index enrollmentId agar concurrent verification tidak menggandakan komisi
        await tx.commissionLedger.upsert({
          where: { enrollmentId: existing.id },
          update: {},
          create: {
            promoterId: existing.referrerId,
            enrollmentId: existing.id,
            amount: commissionAmount,
            status: "PENDING",
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: newlyGeneratedToken
            ? "ENROLLMENT_TOKEN_REGENERATED"
            : "ENROLLMENT_STATUS_UPDATED",
          targetType: "Enrollment",
          targetId: existing.id,
          ipAddress: ip,
          metadata: JSON.stringify({
            from: existing.paymentStatus,
            to: nextStatus,
            tokenRotated: Boolean(newlyGeneratedToken),
          }),
        },
      });

      return saved;
    });

    let moodleSync = null;
    if (nextStatus === "VERIFIED" && existing.course?.moodleCourseId) {
      moodleSync = await syncVerifiedEnrollmentToMoodle(existing.id);
    }

    let waDispatch: WaDispatchResult | null = null;
    if (nextStatus === "VERIFIED" && resolvedAccessToken) {
      waDispatch = await dispatchEnrollmentAccessWhatsApp({
        phone: updated.applicantPhone,
        applicantName: updated.applicantName,
        serviceType: updated.serviceType,
        registrationCode: updated.registrationCode,
        accessToken: resolvedAccessToken,
      });
    }

    const safeEnrollment: Partial<typeof updated> = { ...updated };
    delete safeEnrollment.lookupTokenHash;
    delete safeEnrollment.lookupTokenEnc;

    return NextResponse.json({
      enrollment: safeEnrollment,
      ...(resolvedAccessToken ? { accessToken: resolvedAccessToken } : {}),
      ...(waDispatch ? { waDispatch } : {}),
      moodleSync,
    });
  } catch (err) {
    console.error(
      "Patch enrollment error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui pendaftaran." },
      { status: 500 }
    );
  }
}
