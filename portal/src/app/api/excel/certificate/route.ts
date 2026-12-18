import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  EXCEL_CERT_CODE_REGEX,
  ensureExcelCertificateForEnrollment,
  getExcelCourseState,
  verifyExcelParticipantAccess,
} from "@/lib/excel-server";
import {
  checkRateLimitAsync,
  getClientIp,
  hashRateLimitKeyPart,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { assertAllowedKeys, cleanText, parseJsonObject } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_POST_KEYS = new Set(["enrollmentCode", "accessToken"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase() || "";

  if (!code) {
    return NextResponse.json(
      { error: "Masukkan kode sertifikat (contoh: EXCEL-2026-...)." },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  const ipLimit = await checkRateLimitAsync(`excel-verify:${ip}`, 30, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return rateLimitExceededResponse(ipLimit.retryAfterSeconds);
  }

  const codeLimit = await checkRateLimitAsync(
    `excel-code:${hashRateLimitKeyPart(code)}`,
    15,
    15 * 60 * 1000
  );
  if (!codeLimit.allowed) {
    return rateLimitExceededResponse(codeLimit.retryAfterSeconds);
  }

  if (!EXCEL_CERT_CODE_REGEX.test(code)) {
    return NextResponse.json(
      {
        error:
          "Format kode sertifikat Excel tidak dikenali atau sertifikat tidak ditemukan.",
      },
      { status: 404 }
    );
  }

  const cert = await prisma.excelCertificate.findUnique({
    where: { certificateCode: code },
  });

  if (!cert) {
    return NextResponse.json(
      { error: "Sertifikat Kursus Excel tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    verified: true,
    type: "EXCEL_COURSE",
    certificate: {
      certificateCode: cert.certificateCode,
      participantName: cert.participantName,
      averageScore: cert.averageScore,
      completedAt: cert.completedAt.toISOString(),
      programTitle: "Excel for Work & Job Test Preparation",
      issuer: "PT. Digilearn Technology Indonesia",
      validityNote: "Berlaku seumur hidup (Sertifikat Penyelesaian Pelatihan)",
    },
  });
}

export async function POST(req: Request) {
  const bodyRes = await parseJsonObject(req, 4096);
  if (!bodyRes.ok) {
    return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
  }
  const keyCheck = assertAllowedKeys(bodyRes.data, ALLOWED_POST_KEYS);
  if (!keyCheck.ok) {
    return NextResponse.json({ error: keyCheck.error }, { status: 400 });
  }

  const enrollmentCode = cleanText(bodyRes.data.enrollmentCode, 64) || "";
  const accessToken = cleanText(bodyRes.data.accessToken, 128) || "";

  const access = await verifyExcelParticipantAccess({ enrollmentCode, accessToken });
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const state = await getExcelCourseState(access.enrollmentCode);
  if (!state.allModulesPassed) {
    return NextResponse.json(
      { error: "Selesaikan kelima modul terlebih dahulu untuk mengklaim sertifikat." },
      { status: 400 }
    );
  }

  if (state.requiresTestimonial) {
    return NextResponse.json(
      {
        requiresTestimonial: true,
        error: "Berikan rating & testimoni singkat terlebih dahulu untuk menerbitkan sertifikat.",
      },
      { status: 409 }
    );
  }

  const cert = await ensureExcelCertificateForEnrollment({
    enrollmentCode: access.enrollmentCode,
    participantName: access.participantName,
    participantEmail: access.participantEmail,
    averageScore: state.averageScore,
  });

  return NextResponse.json({
    certificate: {
      certificateCode: cert.certificateCode,
      participantName: cert.participantName,
      participantEmail: cert.participantEmail,
      averageScore: cert.averageScore,
      completedAt: cert.completedAt.toISOString(),
    },
  });
}
