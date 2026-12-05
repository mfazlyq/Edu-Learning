import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "INSTRUCTOR")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await prisma.course.update({
      where: { id },
      data: {
        ...(body.livePlatform !== undefined
          ? { livePlatform: String(body.livePlatform) }
          : {}),
        ...(body.liveLink !== undefined
          ? { liveLink: body.liveLink ? String(body.liveLink) : null }
          : {}),
        ...(body.lmsCourseUrl !== undefined
          ? { lmsCourseUrl: body.lmsCourseUrl ? String(body.lmsCourseUrl) : null }
          : {}),
        ...(body.scheduleNote !== undefined
          ? { scheduleNote: String(body.scheduleNote) }
          : {}),
        ...(body.isActive !== undefined && user.role === "ADMIN"
          ? { isActive: Boolean(body.isActive) }
          : {}),
      },
    });

    return NextResponse.json({ course: updated });
  } catch (err) {
    console.error("Update course error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui kelas." },
      { status: 500 }
    );
  }
}
