import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  MAX_EXCEL_UPLOAD_BYTES,
  gradeExcelModule,
  hasXlsxMagicBytes,
} from "@/lib/excel-grader";
import {
  getExcelCourseState,
  verifyExcelParticipantAccess,
} from "@/lib/excel-server";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = await checkRateLimitAsync(`excel-submit:${ip}`, 40, 15 * 60 * 1000);
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds);
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Permintaan harus memakai multipart/form-data dengan file .xlsx." },
      { status: 400 }
    );
  }

  const moduleRaw = formData.get("moduleNumber");
  const moduleNumber = Number(typeof moduleRaw === "string" ? moduleRaw : "");
  if (!Number.isInteger(moduleNumber) || moduleNumber < 1 || moduleNumber > 5) {
    return NextResponse.json(
      { error: "Nomor modul harus antara 1 sampai 5." },
      { status: 400 }
    );
  }

  const enrollmentCode = String(formData.get("enrollmentCode") || "").trim();
  const accessToken = String(formData.get("accessToken") || "").trim();

  const access = await verifyExcelParticipantAccess({
    enrollmentCode,
    accessToken,
  });
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const uploaded = formData.get("file");
  if (!(uploaded instanceof File)) {
    return NextResponse.json(
      { error: "Pilih file hasil kerja berformat .xlsx terlebih dahulu." },
      { status: 400 }
    );
  }

  const lowerName = uploaded.name.toLowerCase();
  if (!lowerName.endsWith(".xlsx")) {
    return NextResponse.json(
      { error: "Hanya file Microsoft Excel (.xlsx) yang diterima." },
      { status: 400 }
    );
  }

  if (uploaded.size <= 0 || uploaded.size > MAX_EXCEL_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error:
          "Ukuran file harus lebih dari 0 byte dan maksimal 2 MB.",
      },
      { status: 400 }
    );
  }

  // Inspect completely in volatile memory; never persist uploaded file anywhere.
  let buffer: Buffer;
  try {
    const arrayBuf = await uploaded.arrayBuffer();
    if (arrayBuf.byteLength > MAX_EXCEL_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file melebihi batas maksimal 2 MB." },
        { status: 400 }
      );
    }
    buffer = Buffer.from(arrayBuf);
  } catch {
    return NextResponse.json(
      { error: "Gagal membaca file unggahan." },
      { status: 400 }
    );
  }

  if (!hasXlsxMagicBytes(buffer)) {
    return NextResponse.json(
      { error: "File bukan arsip .xlsx yang valid." },
      { status: 400 }
    );
  }

  let grade;
  try {
    grade = await gradeExcelModule(moduleNumber, buffer);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "File .xlsx tidak dapat dibaca. Pastikan tidak terproteksi password dan berformat .xlsx standar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const feedbackJson = JSON.stringify(grade.tasks);

  await prisma.excelModuleProgress.upsert({
    where: {
      enrollmentCode_moduleNumber: {
        enrollmentCode: access.enrollmentCode,
        moduleNumber,
      },
    },
    create: {
      enrollmentCode: access.enrollmentCode,
      moduleNumber,
      score: grade.score,
      passed: grade.passed,
      feedbackJson,
      attemptsCount: 1,
    },
    update: {
      score: grade.score,
      passed: grade.passed,
      feedbackJson,
      attemptsCount: { increment: 1 },
    },
  });

  const state = await getExcelCourseState(access.enrollmentCode);

  return NextResponse.json({
    result: grade,
    ...state,
  });
}
