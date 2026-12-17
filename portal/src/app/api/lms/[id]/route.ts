import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";
import {
  VALID_INSTITUTION_PAYMENT_STATUSES,
  VALID_INSTITUTION_STAGES,
  assertAllowedKeys,
  cleanText,
  parseEnum,
  parseJsonObject,
  parseStrictBoolean,
} from "@/lib/validation";

const ALLOWED_LMS_PATCH_KEYS = new Set([
  "stage",
  "paymentStatus",
  "dbNameIsolated",
  "domainRequested",
  "twoFactorEnabled",
  "httpsEnabled",
  "markBackupNow",
  "markRestoreTestNow",
  "notes",
]);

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

    const keyCheck = assertAllowedKeys(body, ALLOWED_LMS_PATCH_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const data: Record<string, unknown> = {};

    if (body.stage !== undefined) {
      const check = parseEnum(body.stage, VALID_INSTITUTION_STAGES, "stage");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.stage = check.value;
    }

    if (body.paymentStatus !== undefined) {
      const check = parseEnum(
        body.paymentStatus,
        VALID_INSTITUTION_PAYMENT_STATUSES,
        "paymentStatus"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.paymentStatus = check.value;
    }

    if (body.dbNameIsolated !== undefined) {
      if (
        typeof body.dbNameIsolated !== "string" ||
        !/^[a-z][a-z0-9_]{2,40}$/.test(body.dbNameIsolated)
      ) {
        return NextResponse.json(
          { error: "Format nama database terisolasi tidak valid." },
          { status: 400 }
        );
      }
      data.dbNameIsolated = body.dbNameIsolated;
    }

    if (body.domainRequested !== undefined) {
      if (body.domainRequested === null || body.domainRequested === "") {
        data.domainRequested = null;
      } else {
        const cleanedDomain = cleanText(
          typeof body.domainRequested === "string"
            ? body.domainRequested.toLowerCase()
            : body.domainRequested,
          150
        );
        if (
          !cleanedDomain ||
          !/^[a-z0-9][a-z0-9.-]{1,148}[a-z0-9]$/.test(cleanedDomain)
        ) {
          return NextResponse.json(
            { error: "Format domainRequested tidak valid." },
            { status: 400 }
          );
        }
        data.domainRequested = cleanedDomain;
      }
    }

    if (body.twoFactorEnabled !== undefined) {
      const check = parseStrictBoolean(
        body.twoFactorEnabled,
        "twoFactorEnabled"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.twoFactorEnabled = check.value;
    }

    if (body.httpsEnabled !== undefined) {
      const check = parseStrictBoolean(body.httpsEnabled, "httpsEnabled");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      data.httpsEnabled = check.value;
    }

    if (body.markBackupNow !== undefined) {
      const check = parseStrictBoolean(body.markBackupNow, "markBackupNow");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      if (check.value) {
        data.lastBackupAt = new Date();
      }
    }

    if (body.markRestoreTestNow !== undefined) {
      const check = parseStrictBoolean(
        body.markRestoreTestNow,
        "markRestoreTestNow"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      if (check.value) {
        data.lastRestoreTestAt = new Date();
      }
    }

    if (body.notes !== undefined) {
      if (body.notes === null || body.notes === "") {
        data.notes = null;
      } else {
        const cleanedNotes = cleanText(body.notes, 1000);
        if (!cleanedNotes) {
          return NextResponse.json(
            { error: "notes wajib berupa teks maksimal 1000 karakter." },
            { status: 400 }
          );
        }
        data.notes = cleanedNotes;
      }
    }

    const updated = await prisma.institutionLead.update({
      where: { id },
      data,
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
