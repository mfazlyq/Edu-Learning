import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { syncVerifiedEnrollmentToMoodle } from "@/lib/moodle";
import {
  assertAllowedKeys,
  cleanText,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_MOODLE_SYNC_KEYS = new Set(["enrollmentId"]);

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const bodyRes = await parseJsonObject(req, 4_096);
  if (!bodyRes.ok) {
    return NextResponse.json(
      { error: bodyRes.error },
      { status: bodyRes.status }
    );
  }

  const keyCheck = assertAllowedKeys(bodyRes.data, ALLOWED_MOODLE_SYNC_KEYS);
  if (!keyCheck.ok) {
    return NextResponse.json({ error: keyCheck.error }, { status: 400 });
  }

  const enrollmentId = cleanText(bodyRes.data.enrollmentId, 80);
  if (!enrollmentId) {
    return NextResponse.json(
      { error: "enrollmentId wajib diisi." },
      { status: 400 }
    );
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
  });
  if (!enrollment) {
    return NextResponse.json(
      { error: "Pendaftaran tidak ditemukan." },
      { status: 404 }
    );
  }
  if (
    enrollment.paymentStatus !== "VERIFIED" &&
    enrollment.paymentStatus !== "FREE"
  ) {
    return NextResponse.json(
      {
        error:
          "Hanya pendaftaran berstatus VERIFIED atau FREE yang dapat disinkronkan ke Moodle.",
      },
      { status: 400 }
    );
  }

  const result = await syncVerifiedEnrollmentToMoodle(enrollmentId);
  return NextResponse.json({ result });
}
