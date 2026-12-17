import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  assertAllowedKeys,
  cleanText,
  parseIntInRange,
  parseJsonObject,
  parseOptionalHttpUrl,
  parseStrictBoolean,
} from "@/lib/validation";

const INSTRUCTOR_ALLOWED_KEYS = new Set([
  "livePlatform",
  "liveLink",
  "lmsCourseUrl",
  "scheduleNote",
]);

const ADMIN_ALLOWED_KEYS = new Set([
  ...INSTRUCTOR_ALLOWED_KEYS,
  "moodleCourseId",
  "isActive",
]);

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Kelas tidak ditemukan." },
        { status: 404 }
      );
    }

    if (user.role === "INSTRUCTOR" && existing.instructorId !== user.id) {
      return NextResponse.json(
        { error: "Anda hanya dapat memperbarui kelas yang Anda ampu." },
        { status: 403 }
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

    const allowedKeys =
      user.role === "ADMIN" ? ADMIN_ALLOWED_KEYS : INSTRUCTOR_ALLOWED_KEYS;
    const keyCheck = assertAllowedKeys(body, allowedKeys);
    if (!keyCheck.ok) {
      return NextResponse.json(
        { error: keyCheck.error },
        { status: user.role === "INSTRUCTOR" ? 403 : 400 }
      );
    }

    const data: Record<string, unknown> = {};

    if (body.livePlatform !== undefined) {
      const cleaned = cleanText(body.livePlatform, 50);
      if (!cleaned) {
        return NextResponse.json(
          { error: "livePlatform tidak valid." },
          { status: 400 }
        );
      }
      data.livePlatform = cleaned;
    }

    if (body.liveLink !== undefined) {
      const check = parseOptionalHttpUrl(body.liveLink, 300, "liveLink");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.liveLink = check.value;
    }

    if (body.lmsCourseUrl !== undefined) {
      const check = parseOptionalHttpUrl(
        body.lmsCourseUrl,
        300,
        "lmsCourseUrl"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.lmsCourseUrl = check.value;
    }

    if (body.scheduleNote !== undefined) {
      const cleaned = cleanText(body.scheduleNote, 200);
      if (!cleaned) {
        return NextResponse.json(
          { error: "scheduleNote tidak valid." },
          { status: 400 }
        );
      }
      data.scheduleNote = cleaned;
    }

    if (body.moodleCourseId !== undefined) {
      if (body.moodleCourseId === null || body.moodleCourseId === "") {
        data.moodleCourseId = null;
      } else {
        const check = parseIntInRange(
          body.moodleCourseId,
          1,
          1_000_000,
          "moodleCourseId"
        );
        if (!check.ok) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
        data.moodleCourseId = check.value;
      }
    }

    if (body.isActive !== undefined) {
      const check = parseStrictBoolean(body.isActive, "isActive");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.isActive = check.value;
    }

    const updated = await prisma.course.update({
      where: { id },
      data,
    });

    return NextResponse.json({ course: updated });
  } catch (err) {
    console.error(
      "Update course error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui kelas." },
      { status: 500 }
    );
  }
}
