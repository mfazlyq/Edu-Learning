import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, verifyLookupToken } from "@/lib/auth";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  assertAllowedKeys,
  cleanText,
  parseJsonObject,
  parseStrictBoolean,
} from "@/lib/validation";
import { maskTestimonialName } from "@/lib/testimonials";
import { resolveBestAttemptAndGate } from "@/lib/toefl-server";

export const dynamic = "force-dynamic";

const ALLOWED_POST_KEYS = new Set([
  "enrollmentCode",
  "accessToken",
  "rating",
  "comment",
]);

const ALLOWED_PATCH_KEYS = new Set(["id", "isApproved", "action"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "true";

  if (includeAll) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const items = await prisma.toeflTestimonial.findMany({
      orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ testimonials: items });
  }

  const approved = await prisma.toeflTestimonial.findMany({
    where: { isApproved: true },
    select: {
      id: true,
      displayName: true,
      participantRole: true,
      rating: true,
      comment: true,
      totalScoreSnapshot: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  const totalCount = approved.length;
  const averageRating =
    totalCount > 0
      ? Number(
          (
            approved.reduce((acc, item) => acc + item.rating, 0) / totalCount
          ).toFixed(1)
        )
      : 0;

  return NextResponse.json({
    testimonials: approved,
    totalCount,
    averageRating,
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(
      `toefl-testimonial:${ip}`,
      10,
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

    const keyCheck = assertAllowedKeys(body, ALLOWED_POST_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const enrollmentCode = (
      cleanText(body.enrollmentCode, 40) || ""
    ).toUpperCase();
    const accessToken =
      typeof body.accessToken === "string" ? body.accessToken.trim() : "";

    if (!enrollmentCode) {
      return NextResponse.json(
        { error: "Kode pendaftaran wajib disertakan." },
        { status: 400 }
      );
    }

    if (
      typeof body.rating !== "number" ||
      !Number.isInteger(body.rating) ||
      body.rating < 1 ||
      body.rating > 5
    ) {
      return NextResponse.json(
        { error: "Rating bintang wajib dipilih antara 1 sampai 5." },
        { status: 400 }
      );
    }

    const comment = cleanText(body.comment, 500) || "";
    if (comment.length < 15) {
      return NextResponse.json(
        {
          error:
            "Testimoni wajib diisi minimal 15 karakter agar ulasan bermanfaat bagi peserta lain.",
        },
        { status: 400 }
      );
    }

    const [enrollment, user] = await Promise.all([
      prisma.enrollment.findUnique({
        where: { registrationCode: enrollmentCode },
      }),
      getCurrentUser(),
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
        {
          error:
            "Kode pendaftaran tidak ditemukan atau token akses tidak valid.",
        },
        { status: 404 }
      );
    }

    if (enrollment.serviceType !== "TOEFL_PREDICTION") {
      return NextResponse.json(
        { error: "Pendaftaran ini bukan untuk layanan TOEFL Prediction." },
        { status: 400 }
      );
    }

    if (enrollment.paymentStatus !== "VERIFIED") {
      return NextResponse.json(
        { error: "Pembayaran pendaftaran belum diverifikasi Admin." },
        { status: 403 }
      );
    }

    const gate = await resolveBestAttemptAndGate(
      prisma,
      enrollment.registrationCode
    );

    if (!gate.bestAttempt) {
      return NextResponse.json(
        {
          error:
            "Anda belum menyelesaikan ujian TOEFL Prediction. Selesaikan tes terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.toeflTestimonial.findUnique({
      where: { enrollmentCode: enrollment.registrationCode },
    });

    const saved =
      existing ||
      (await prisma.toeflTestimonial.create({
        data: {
          enrollmentCode: enrollment.registrationCode,
          participantName: enrollment.applicantName,
          displayName: maskTestimonialName(enrollment.applicantName),
          participantRole: enrollment.applicantRole || "Peserta",
          rating: body.rating,
          comment,
          totalScoreSnapshot: gate.bestAttempt.totalScore,
          packId: gate.bestAttempt.packId,
          isApproved: false, // Opsi A: perlu persetujuan Admin sebelum tampil di publik
        },
      }));

    if (!existing) {
      await prisma.auditLog.create({
        data: {
          action: "TOEFL_TESTIMONIAL_SUBMITTED",
          actorId: user?.id || null,
          actorRole: user?.role || "PARTICIPANT",
          targetType: "ToeflTestimonial",
          targetId: saved.id,
          ipAddress: ip,
          metadata: `Peserta ${enrollment.registrationCode} memberi rating ${body.rating}/5 (status: Pending moderasi Admin).`,
        },
      });
    }

    return NextResponse.json(
      {
        testimonial: {
          id: saved.id,
          displayName: saved.displayName,
          rating: saved.rating,
          comment: saved.comment,
          isApproved: saved.isApproved,
          createdAt: saved.createdAt,
        },
        requiresTestimonial: false,
        hasTestimonial: true,
        bestAttempt: {
          certificateCode: gate.bestAttempt.certificateCode,
          participantName: gate.bestAttempt.participantName,
          packId: gate.bestAttempt.packId,
          attemptNumber: gate.bestAttempt.attemptNumber,
          listeningCorrect: gate.bestAttempt.listeningCorrect,
          structureCorrect: gate.bestAttempt.structureCorrect,
          readingCorrect: gate.bestAttempt.readingCorrect,
          listeningScore: gate.bestAttempt.listeningScore,
          structureScore: gate.bestAttempt.structureScore,
          readingScore: gate.bestAttempt.readingScore,
          totalScore: gate.bestAttempt.totalScore,
          completedAt: gate.bestAttempt.completedAt,
          isOfficialEtsScore: false,
          isPreviewOnly: false,
        },
        verificationToken: gate.bestVerificationToken,
      },
      { status: existing ? 200 : 201 }
    );
  } catch (err) {
    console.error(
      "Submit TOEFL testimonial error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal menyimpan testimoni peserta." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const bodyRes = await parseJsonObject(req, 8_192);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_PATCH_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const id = cleanText(body.id, 60) || "";
    if (!id) {
      return NextResponse.json(
        { error: "ID testimoni wajib diisi." },
        { status: 400 }
      );
    }

    if (body.action === "DELETE") {
      const deleted = await prisma.toeflTestimonial.delete({
        where: { id },
      });
      await prisma.auditLog.create({
        data: {
          action: "TOEFL_TESTIMONIAL_DELETED",
          actorId: user.id,
          actorRole: user.role,
          targetType: "ToeflTestimonial",
          targetId: deleted.id,
          metadata: `Admin menghapus testimoni dari ${deleted.enrollmentCode}.`,
        },
      });
      return NextResponse.json({ deleted: true, id: deleted.id });
    }

    const approvedRes = parseStrictBoolean(body.isApproved, "isApproved");
    if (!approvedRes.ok) {
      return NextResponse.json({ error: approvedRes.error }, { status: 400 });
    }

    const updated = await prisma.toeflTestimonial.update({
      where: { id },
      data: {
        isApproved: approvedRes.value,
        approvedAt: approvedRes.value ? new Date() : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: approvedRes.value
          ? "TOEFL_TESTIMONIAL_APPROVED"
          : "TOEFL_TESTIMONIAL_HIDDEN",
        actorId: user.id,
        actorRole: user.role,
        targetType: "ToeflTestimonial",
        targetId: updated.id,
        metadata: `Admin ${
          approvedRes.value ? "menyetujui" : "menyembunyikan"
        } testimoni ${updated.enrollmentCode} (${updated.rating}/5).`,
      },
    });

    return NextResponse.json({ testimonial: updated });
  } catch (err) {
    console.error(
      "Moderate TOEFL testimonial error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui status testimoni." },
      { status: 500 }
    );
  }
}
