import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { cleanText, parseJsonObject } from "@/lib/validation";

const VALID_CONTENT_CATS = new Set([
  "TIPS_BELAJAR",
  "CUPLIKAN_KELAS",
  "SOAL_LATIHAN",
  "AJAKAN_DAFTAR",
]);

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const bodyRes = await parseJsonObject(req, 8_192);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;
    const title = cleanText(body.title, 200);
    const category = String(body.category || "TIPS_BELAJAR");
    if (!title || !VALID_CONTENT_CATS.has(category)) {
      return NextResponse.json(
        { error: "Judul dan kategori konten wajib valid." },
        { status: 400 }
      );
    }

    const created = await prisma.contentPlan.create({
      data: {
        weekLabel: cleanText(body.weekLabel, 80) || "Minggu Berjalan",
        category,
        title,
        channel: cleanText(body.channel, 40) || "Threads",
        status: body.status === "PUBLISHED" ? "PUBLISHED" : "PLANNED",
        leadsGenerated: Math.max(0, Number(body.leadsGenerated || 0)),
      },
    });
    return NextResponse.json({ contentPlan: created }, { status: 201 });
  } catch (err) {
    console.error(
      "Create content error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal menambah rencana konten." },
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
    const bodyRes = await parseJsonObject(req, 4_096);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;
    const id = cleanText(body.id, 80);
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }
    const updated = await prisma.contentPlan.update({
      where: { id },
      data: {
        ...(body.status !== undefined
          ? { status: body.status === "PUBLISHED" ? "PUBLISHED" : "PLANNED" }
          : {}),
        ...(body.leadsGenerated !== undefined
          ? { leadsGenerated: Math.max(0, Number(body.leadsGenerated) || 0) }
          : {}),
      },
    });
    return NextResponse.json({ contentPlan: updated });
  } catch (err) {
    console.error(
      "Patch content error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui konten." },
      { status: 500 }
    );
  }
}
