import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  VALID_CONTENT_CATEGORIES,
  VALID_CONTENT_STATUSES,
  assertAllowedKeys,
  cleanText,
  parseEnum,
  parseIntInRange,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_CONTENT_POST_KEYS = new Set([
  "weekLabel",
  "category",
  "title",
  "channel",
  "status",
  "leadsGenerated",
]);

const ALLOWED_CONTENT_PATCH_KEYS = new Set([
  "id",
  "status",
  "leadsGenerated",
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

    const keyCheck = assertAllowedKeys(body, ALLOWED_CONTENT_POST_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const title = cleanText(body.title, 200);
    const catCheck = parseEnum(
      body.category ?? "TIPS_BELAJAR",
      VALID_CONTENT_CATEGORIES,
      "category"
    );
    const statusCheck = parseEnum(
      body.status ?? "PLANNED",
      VALID_CONTENT_STATUSES,
      "status"
    );
    const leadsCheck = parseIntInRange(
      body.leadsGenerated ?? 0,
      0,
      1_000_000,
      "leadsGenerated"
    );

    if (!title || !catCheck.ok) {
      return NextResponse.json(
        { error: "Judul dan kategori konten wajib valid." },
        { status: 400 }
      );
    }
    if (!statusCheck.ok) {
      return NextResponse.json({ error: statusCheck.error }, { status: 400 });
    }
    if (!leadsCheck.ok) {
      return NextResponse.json({ error: leadsCheck.error }, { status: 400 });
    }

    const created = await prisma.contentPlan.create({
      data: {
        weekLabel: cleanText(body.weekLabel, 80) || "Minggu Berjalan",
        category: catCheck.value,
        title,
        channel: cleanText(body.channel, 40) || "Threads",
        status: statusCheck.value,
        leadsGenerated: leadsCheck.value,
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

    const keyCheck = assertAllowedKeys(body, ALLOWED_CONTENT_PATCH_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const id = cleanText(body.id, 80);
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (body.status !== undefined) {
      const check = parseEnum(body.status, VALID_CONTENT_STATUSES, "status");
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      updateData.status = check.value;
    }

    if (body.leadsGenerated !== undefined) {
      const check = parseIntInRange(
        body.leadsGenerated,
        0,
        1_000_000,
        "leadsGenerated"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      updateData.leadsGenerated = check.value;
    }

    const updated = await prisma.contentPlan.update({
      where: { id },
      data: updateData,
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
