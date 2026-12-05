import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await prisma.institutionLead.update({
      where: { id },
      data: {
        ...(body.stage !== undefined ? { stage: String(body.stage) } : {}),
        ...(body.paymentStatus !== undefined
          ? { paymentStatus: String(body.paymentStatus) }
          : {}),
        ...(body.dbNameIsolated !== undefined
          ? { dbNameIsolated: String(body.dbNameIsolated) }
          : {}),
        ...(body.domainRequested !== undefined
          ? { domainRequested: String(body.domainRequested) }
          : {}),
        ...(body.twoFactorEnabled !== undefined
          ? { twoFactorEnabled: Boolean(body.twoFactorEnabled) }
          : {}),
        ...(body.httpsEnabled !== undefined
          ? { httpsEnabled: Boolean(body.httpsEnabled) }
          : {}),
        ...(body.markBackupNow ? { lastBackupAt: new Date() } : {}),
        ...(body.markRestoreTestNow ? { lastRestoreTestAt: new Date() } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
      },
    });

    return NextResponse.json({ lead: updated });
  } catch (err) {
    console.error("Patch institution lead error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data lembaga." },
      { status: 500 }
    );
  }
}
