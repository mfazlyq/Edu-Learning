import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const created = await prisma.contentPlan.create({
      data: {
        weekLabel: String(body.weekLabel || "Minggu Berjalan"),
        category: String(body.category || "TIPS_BELAJAR"),
        title: String(body.title || "").trim(),
        channel: String(body.channel || "Threads"),
        status: String(body.status || "PLANNED"),
        leadsGenerated: Number(body.leadsGenerated || 0),
      },
    });
    return NextResponse.json({ contentPlan: created }, { status: 201 });
  } catch (err) {
    console.error("Create content error:", err);
    return NextResponse.json(
      { error: "Gagal menambah rencana konten." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }
    const updated = await prisma.contentPlan.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
        ...(body.leadsGenerated !== undefined
          ? { leadsGenerated: Number(body.leadsGenerated) }
          : {}),
      },
    });
    return NextResponse.json({ contentPlan: updated });
  } catch (err) {
    console.error("Patch content error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui konten." },
      { status: 500 }
    );
  }
}
