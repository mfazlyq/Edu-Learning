import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { cleanText, parseJsonObject } from "@/lib/validation";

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

    const updated = await prisma.course.update({
      where: { id },
      data: {
        ...(body.livePlatform !== undefined
          ? {
              livePlatform:
                cleanText(body.livePlatform, 50) || existing.livePlatform,
            }
          : {}),
        ...(body.liveLink !== undefined
          ? {
              liveLink: body.liveLink ? cleanText(body.liveLink, 300) : null,
            }
          : {}),
        ...(body.lmsCourseUrl !== undefined
          ? {
              lmsCourseUrl: body.lmsCourseUrl
                ? cleanText(body.lmsCourseUrl, 300)
                : null,
            }
          : {}),
        ...(body.scheduleNote !== undefined
          ? {
              scheduleNote:
                cleanText(body.scheduleNote, 200) || existing.scheduleNote,
            }
          : {}),
        ...(body.moodleCourseId !== undefined && user.role === "ADMIN"
          ? {
              moodleCourseId:
                body.moodleCourseId === null || body.moodleCourseId === ""
                  ? null
                  : Number(body.moodleCourseId),
            }
          : {}),
        ...(body.isActive !== undefined && user.role === "ADMIN"
          ? { isActive: Boolean(body.isActive) }
          : {}),
      },
    });

    return NextResponse.json({ course: updated });
  } catch (err) {
    console.error("Update course error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Gagal memperbarui kelas." },
      { status: 500 }
    );
  }
}
