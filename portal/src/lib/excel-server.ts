import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, verifyLookupToken } from "@/lib/auth";
import type { ExcelTaskResult } from "@/lib/excel-grader";

export const EXCEL_CERT_CODE_REGEX = /^EXCEL-\d{4}-[0-9A-F]{32}$/;

export function buildExcelCertificateCode(date = new Date()): string {
  const year = date.getFullYear();
  const suffix = crypto.randomBytes(16).toString("hex").toUpperCase();
  return `EXCEL-${year}-${suffix}`;
}

export async function verifyExcelParticipantAccess(params: {
  enrollmentCode?: string | null;
  accessToken?: string | null;
}) {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "ADMIN";
  const code = params.enrollmentCode?.trim().toUpperCase() || "";
  const token = params.accessToken?.trim() || "";

  if (!code) {
    if (isAdmin) {
      return {
        ok: true as const,
        isAdmin: true,
        enrollment: null,
        participantName: user!.name,
        participantEmail: user!.email,
        participantRole: "Admin Preview",
        enrollmentCode: "ADMIN-EXCEL-PREVIEW",
      };
    }

    if (user) {
      const owned = await prisma.enrollment.findFirst({
        where: {
          applicantEmail: user.email.toLowerCase(),
          serviceType: "EXCEL_COURSE",
          paymentStatus: "VERIFIED",
        },
        orderBy: { createdAt: "desc" },
      });

      if (owned) {
        return {
          ok: true as const,
          isAdmin: false,
          enrollment: owned,
          participantName: owned.applicantName,
          participantEmail: owned.applicantEmail,
          participantRole: owned.applicantRole,
          enrollmentCode: owned.registrationCode,
        };
      }
    }

    return {
      ok: false as const,
      status: 401,
      error: "Masukkan Kode Pendaftaran dan Token Akses Kursus Excel Anda.",
    };
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { registrationCode: code },
  });

  if (!enrollment) {
    if (isAdmin && code === "ADMIN-EXCEL-PREVIEW") {
      return {
        ok: true as const,
        isAdmin: true,
        enrollment: null,
        participantName: user!.name,
        participantEmail: user!.email,
        participantRole: "Admin Preview",
        enrollmentCode: code,
      };
    }
    return {
      ok: false as const,
      status: 403,
      error: "Kode pendaftaran Kursus Excel tidak ditemukan.",
    };
  }

  if (enrollment.serviceType !== "EXCEL_COURSE" && !isAdmin) {
    return {
      ok: false as const,
      status: 403,
      error: "Kode pendaftaran ini bukan untuk layanan Kursus Excel.",
    };
  }

  const isOwner =
    Boolean(user) &&
    user!.email.toLowerCase() === enrollment.applicantEmail.toLowerCase();

  if (!isAdmin && !isOwner && !verifyLookupToken(token, enrollment.lookupTokenHash)) {
    return {
      ok: false as const,
      status: 403,
      error: "Token akses tidak valid. Gunakan link atau token resmi dari Admin.",
    };
  }

  if (enrollment.paymentStatus !== "VERIFIED" && !isAdmin) {
    return {
      ok: false as const,
      status: 403,
      error: "Akses Kursus Excel Anda belum aktif / masih menunggu verifikasi Admin.",
    };
  }

  return {
    ok: true as const,
    isAdmin,
    enrollment,
    participantName: enrollment.applicantName,
    participantEmail: enrollment.applicantEmail,
    participantRole: enrollment.applicantRole,
    enrollmentCode: enrollment.registrationCode,
  };
}

export interface ModuleProgressItem {
  moduleNumber: number;
  score: number;
  passed: boolean;
  attemptsCount: number;
  tasks: ExcelTaskResult[];
  updatedAt: string | null;
}

export async function getExcelCourseState(enrollmentCode: string) {
  const [progressRows, certificate, testimonial] = await Promise.all([
    prisma.excelModuleProgress.findMany({
      where: { enrollmentCode },
      orderBy: { moduleNumber: "asc" },
    }),
    prisma.excelCertificate.findUnique({
      where: { enrollmentCode },
    }),
    prisma.excelTestimonial.findUnique({
      where: { enrollmentCode },
    }),
  ]);

  const progressMap = new Map(progressRows.map((row) => [row.moduleNumber, row]));
  const modules: ModuleProgressItem[] = [1, 2, 3, 4, 5].map((num) => {
    const row = progressMap.get(num);
    if (!row) {
      return {
        moduleNumber: num,
        score: 0,
        passed: false,
        attemptsCount: 0,
        tasks: [],
        updatedAt: null,
      };
    }

    let parsedTasks: ExcelTaskResult[] = [];
    try {
      const parsed = JSON.parse(row.feedbackJson);
      if (Array.isArray(parsed)) parsedTasks = parsed;
    } catch {
      parsedTasks = [];
    }

    return {
      moduleNumber: row.moduleNumber,
      score: row.score,
      passed: row.passed,
      attemptsCount: row.attemptsCount,
      tasks: parsedTasks,
      updatedAt: row.updatedAt.toISOString(),
    };
  });

  const passedCount = modules.filter((m) => m.passed).length;
  const allModulesPassed = passedCount === 5;
  const averageScore = allModulesPassed
    ? Math.round(modules.reduce((acc, m) => acc + m.score, 0) / 5)
    : Math.round(modules.reduce((acc, m) => acc + m.score, 0) / Math.max(1, progressRows.length));

  const requiresTestimonial = allModulesPassed && !testimonial;

  return {
    modules,
    passedCount,
    totalModules: 5,
    allModulesPassed,
    averageScore,
    requiresTestimonial,
    hasTestimonial: Boolean(testimonial),
    testimonial: testimonial
      ? {
          id: testimonial.id,
          rating: testimonial.rating,
          comment: testimonial.comment,
          isApproved: testimonial.isApproved,
          createdAt: testimonial.createdAt.toISOString(),
        }
      : null,
    certificate: certificate
      ? {
          certificateCode: certificate.certificateCode,
          participantName: certificate.participantName,
          participantEmail: certificate.participantEmail,
          averageScore: certificate.averageScore,
          completedAt: certificate.completedAt.toISOString(),
        }
      : null,
  };
}

export async function ensureExcelCertificateForEnrollment(params: {
  enrollmentCode: string;
  participantName: string;
  participantEmail: string;
  averageScore: number;
}) {
  const existing = await prisma.excelCertificate.findUnique({
    where: { enrollmentCode: params.enrollmentCode },
  });
  if (existing) return existing;

  const certificateCode = buildExcelCertificateCode();
  const verificationHash = crypto
    .createHash("sha256")
    .update(certificateCode)
    .digest("hex");

  return prisma.excelCertificate.create({
    data: {
      certificateCode,
      verificationHash,
      enrollmentCode: params.enrollmentCode,
      participantName: params.participantName,
      participantEmail: params.participantEmail,
      averageScore: params.averageScore,
    },
  });
}
