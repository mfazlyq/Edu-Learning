import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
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
import {
  ensureExcelCertificateForEnrollment,
  getExcelCourseState,
  verifyExcelParticipantAccess,
} from "@/lib/excel-server";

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

    const items = await prisma.excelTestimonial.findMany({
      orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ testimonials: items });
  }

  const approved = await prisma.excelTestimonial.findMany({
    where: { isApproved: true },
    select: {
      id: true,
      displayName: true,
      participantRole: true,
      rating: true,
      comment: true,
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
      `excel-testimonial:${ip}`,
      12,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_POST_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const enrollmentCode = cleanText(body.enrollmentCode, 64)?.toUpperCase() || "";
    const accessToken = cleanText(body.accessToken, 128) || "";

    const ratingNum = Number(body.rating);
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json(
        { error: "Rating wajib dipilih antara bintang 1 sampai 5." },
        { status: 400 }
      );
    }

    const comment = cleanText(body.comment, 600);
    if (!comment || comment.length < 15) {
      return NextResponse.json(
        { error: "Ulasan minimal 15 karakter (maksimal 600 karakter)." },
        { status: 400 }
      );
    }

    const access = await verifyExcelParticipantAccess({
      enrollmentCode,
      accessToken,
    });
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const courseState = await getExcelCourseState(access.enrollmentCode);
    if (!courseState.allModulesPassed) {
      return NextResponse.json(
        {
          error:
            "Selesaikan dan pastikan semua tugas Modul 1 sampai Modul 5 berstatus Lulus sebelum mengisi ulasan dan mengklaim sertifikat.",
        },
        { status: 400 }
      );
    }

    const existingTestimonial = await prisma.excelTestimonial.findUnique({
      where: { enrollmentCode: access.enrollmentCode },
    });

    if (existingTestimonial) {
      const certificate = await ensureExcelCertificateForEnrollment({
        enrollmentCode: access.enrollmentCode,
        participantName: access.participantName,
        participantEmail: access.participantEmail,
        averageScore: courseState.averageScore,
      });
      return NextResponse.json({
        alreadySubmitted: true,
        testimonial: existingTestimonial,
        certificate: {
          certificateCode: certificate.certificateCode,
          participantName: certificate.participantName,
          participantEmail: certificate.participantEmail,
          averageScore: certificate.averageScore,
          completedAt: certificate.completedAt.toISOString(),
        },
      });
    }

    const createdTestimonial = await prisma.excelTestimonial.create({
      data: {
        enrollmentCode: access.enrollmentCode,
        participantName: access.participantName,
        displayName: maskTestimonialName(access.participantName),
        participantRole: access.participantRole || null,
        rating: ratingNum,
        comment,
        isApproved: false,
      },
    });

    const certificate = await ensureExcelCertificateForEnrollment({
      enrollmentCode: access.enrollmentCode,
      participantName: access.participantName,
      participantEmail: access.participantEmail,
      averageScore: courseState.averageScore,
    });

    return NextResponse.json(
      {
        testimonial: {
          id: createdTestimonial.id,
          displayName: createdTestimonial.displayName,
          rating: createdTestimonial.rating,
          comment: createdTestimonial.comment,
          isApproved: createdTestimonial.isApproved,
        },
        certificate: {
          certificateCode: certificate.certificateCode,
          participantName: certificate.participantName,
          participantEmail: certificate.participantEmail,
          averageScore: certificate.averageScore,
          completedAt: certificate.completedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Excel testimonial error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan ulasan Kursus Excel." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const bodyRes = await parseJsonObject(req, 4096);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_PATCH_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const id = cleanText(body.id, 64);
    if (!id) {
      return NextResponse.json({ error: "ID ulasan wajib diisi." }, { status: 400 });
    }

    if (body.action === "delete") {
      await prisma.excelTestimonial.delete({ where: { id } });
      return NextResponse.json({ deleted: true });
    }

    const approveCheck = parseStrictBoolean(body.isApproved, "isApproved");
    if (!approveCheck.ok) {
      return NextResponse.json({ error: approveCheck.error }, { status: 400 });
    }

    const updated = await prisma.excelTestimonial.update({
      where: { id },
      data: {
        isApproved: approveCheck.value,
        approvedAt: approveCheck.value ? new Date() : null,
      },
    });

    return NextResponse.json({ testimonial: updated });
  } catch (error) {
    console.error("Moderate Excel testimonial error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status ulasan Kursus Excel." },
      { status: 500 }
    );
  }
}
