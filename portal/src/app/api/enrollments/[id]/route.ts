import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, verifyLookupToken } from "@/lib/auth";
import { toPublicEnrollmentDto } from "@/lib/dto";
import { syncVerifiedEnrollmentToMoodle } from "@/lib/moodle";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  VALID_ADMIN_PAYMENT_STATUSES,
  cleanText,
  parseJsonObject,
} from "@/lib/validation";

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
      const limit = checkRateLimit(`enroll-proof:${ip}`, 15, 15 * 60 * 1000);
      if (!limit.allowed) {
        return rateLimitExceededResponse(limit.retryAfterSeconds);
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
      const paymentMethod =
        body.paymentMethod === "QRIS" ? "QRIS" : "TRANSFER";

      if (!proofNote) {
        return NextResponse.json(
          { error: "Catatan bukti pembayaran wajib diisi (maks 300 karakter)." },
          { status: 400 }
        );
      }

      const updated = await prisma.enrollment.update({
        where: { id },
        data: {
          paymentMethod,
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

      return NextResponse.json({
        enrollment: toPublicEnrollmentDto(updated),
      });
    }

    // Admin verifikasi / penolakan / catatan admin
    const nextStatus = body.paymentStatus
      ? String(body.paymentStatus)
      : existing.paymentStatus;

    if (
      existing.paymentStatus !== "FREE" &&
      !VALID_ADMIN_PAYMENT_STATUSES.has(nextStatus)
    ) {
      return NextResponse.json(
        { error: "Status pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const adminNotes =
      body.adminNotes !== undefined
        ? cleanText(body.adminNotes, 500) || null
        : existing.adminNotes;

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.enrollment.update({
        where: { id },
        data: {
          paymentStatus: nextStatus,
          adminNotes,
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
        const existingCommission = await tx.commissionLedger.findFirst({
          where: { enrollmentId: existing.id },
        });
        if (!existingCommission) {
          const setting = await tx.siteSetting.findUnique({
            where: { id: "default" },
          });
          const pct = Math.min(
            50,
            Math.max(0, setting?.defaultReferralCommissionPct ?? 10)
          );
          const commissionAmount = Math.round(
            (existing.amountDue * pct) / 100
          );
          await tx.commissionLedger.create({
            data: {
              promoterId: existing.referrerId,
              enrollmentId: existing.id,
              amount: commissionAmount,
              status: "PENDING",
            },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: "ENROLLMENT_STATUS_UPDATED",
          targetType: "Enrollment",
          targetId: existing.id,
          ipAddress: ip,
          metadata: JSON.stringify({
            from: existing.paymentStatus,
            to: nextStatus,
          }),
        },
      });

      return saved;
    });

    let moodleSync = null;
    if (nextStatus === "VERIFIED" && existing.course?.moodleCourseId) {
      moodleSync = await syncVerifiedEnrollmentToMoodle(existing.id);
    }

    return NextResponse.json({ enrollment: updated, moodleSync });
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
