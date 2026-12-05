import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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
    const updated = await prisma.commissionLedger.update({
      where: { id },
      data: { status: String(body.status || "PAID") },
    });
    return NextResponse.json({ commission: updated });
  } catch (err) {
    console.error("Patch commission error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status komisi." },
      { status: 500 }
    );
  }
}
