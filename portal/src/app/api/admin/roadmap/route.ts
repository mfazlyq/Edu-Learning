import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { cleanText, parseJsonObject } from "@/lib/validation";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const bodyRes = await parseJsonObject(req, 4_096);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const id = cleanText(bodyRes.data.id, 80);
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }
    const updated = await prisma.roadmapMilestone.update({
      where: { id },
      data: { isDone: Boolean(bodyRes.data.isDone) },
    });
    return NextResponse.json({ milestone: updated });
  } catch (err) {
    console.error(
      "Patch milestone error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui milestone." },
      { status: 500 }
    );
  }
}
