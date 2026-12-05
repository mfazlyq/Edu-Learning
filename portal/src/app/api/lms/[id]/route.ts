import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";
import {
  VALID_INSTITUTION_STAGES,
  cleanText,
  parseJsonObject,
} from "@/lib/validation";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    if (
      body.stage !== undefined &&
      !VALID_INSTITUTION_STAGES.has(String(body.stage))
    ) {
      return NextResponse.json(
        { error: "Stage lembaga tidak valid." },
        { status: 400 }
      );
    }

    if (
      body.dbNameIsolated !== undefined &&
      !/^[a-z][a-z0-9_]{2,40}$/.test(String(body.dbNameIsolated))
    ) {
      return NextResponse.json(
        { error: "Format nama database terisolasi tidak valid." },
        { status: 400 }
      );
    }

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
          ? {
              domainRequested: cleanText(body.domainRequested, 150) || null,
            }
          : {}),
        ...(body.twoFactorEnabled !== undefined
          ? { twoFactorEnabled: Boolean(body.twoFactorEnabled) }
          : {}),
        ...(body.httpsEnabled !== undefined
          ? { httpsEnabled: Boolean(body.httpsEnabled) }
          : {}),
        ...(body.markBackupNow ? { lastBackupAt: new Date() } : {}),
        ...(body.markRestoreTestNow ? { lastRestoreTestAt: new Date() } : {}),
        ...(body.notes !== undefined
          ? { notes: cleanText(body.notes, 1000) || null }
          : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "INSTITUTION_LEAD_UPDATED",
        targetType: "InstitutionLead",
        targetId: updated.id,
        ipAddress: getClientIp(req),
      },
    });

    return NextResponse.json({ lead: updated });
  } catch (err) {
    console.error(
      "Patch institution lead error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui data lembaga." },
      { status: 500 }
    );
  }
}
