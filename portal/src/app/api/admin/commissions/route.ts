import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  VALID_COMMISSION_STATUSES,
  assertAllowedKeys,
  cleanText,
  parseEnum,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_COMMISSION_PATCH_KEYS = new Set(["id", "status"]);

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

    const keyCheck = assertAllowedKeys(
      bodyRes.data,
      ALLOWED_COMMISSION_PATCH_KEYS
    );
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const id = cleanText(bodyRes.data.id, 80);
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }

    const statusCheck = parseEnum(
      bodyRes.data.status,
      VALID_COMMISSION_STATUSES,
      "status"
    );
    if (!statusCheck.ok) {
      return NextResponse.json({ error: statusCheck.error }, { status: 400 });
    }

    const updated = await prisma.commissionLedger.update({
      where: { id },
      data: { status: statusCheck.value },
    });
    return NextResponse.json({ commission: updated });
  } catch (err) {
    console.error(
      "Patch commission error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui status komisi." },
      { status: 500 }
    );
  }
}
