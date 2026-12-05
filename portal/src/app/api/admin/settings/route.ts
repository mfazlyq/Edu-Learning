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
    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const pct =
      body.defaultReferralCommissionPct !== undefined
        ? Number(body.defaultReferralCommissionPct)
        : undefined;
    if (pct !== undefined && (!Number.isInteger(pct) || pct < 0 || pct > 50)) {
      return NextResponse.json(
        { error: "Komisi referral harus antara 0% hingga 50%." },
        { status: 400 }
      );
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        ...(body.businessName !== undefined
          ? { businessName: cleanText(body.businessName, 120) || "EduCore" }
          : {}),
        ...(body.tagline !== undefined
          ? { tagline: cleanText(body.tagline, 300) || "" }
          : {}),
        ...(body.whatsappNumber !== undefined
          ? {
              whatsappNumber:
                String(body.whatsappNumber).replace(/[^\d]/g, "").slice(0, 16) ||
                "6280000000000",
            }
          : {}),
        ...(body.supportEmail !== undefined
          ? {
              supportEmail:
                cleanText(body.supportEmail, 160) || "support@educore.local",
            }
          : {}),
        ...(body.bankName !== undefined
          ? { bankName: cleanText(body.bankName, 60) || "BANK-CONTOH" }
          : {}),
        ...(body.bankAccountNumber !== undefined
          ? {
              bankAccountNumber:
                cleanText(body.bankAccountNumber, 40) || "0000000000",
            }
          : {}),
        ...(body.bankAccountName !== undefined
          ? {
              bankAccountName:
                cleanText(body.bankAccountName, 120) || "EduCore Demo Account",
            }
          : {}),
        ...(body.qrisLabel !== undefined
          ? { qrisLabel: cleanText(body.qrisLabel, 120) || "QRIS EduCore" }
          : {}),
        ...(body.moodleTrademarkNoticeAccepted !== undefined
          ? {
              moodleTrademarkNoticeAccepted: Boolean(
                body.moodleTrademarkNoticeAccepted
              ),
            }
          : {}),
        ...(body.targetLeads !== undefined
          ? { targetLeads: Math.max(1, Number(body.targetLeads) || 100) }
          : {}),
        ...(body.targetTrials !== undefined
          ? { targetTrials: Math.max(1, Number(body.targetTrials) || 40) }
          : {}),
        ...(body.targetPaid !== undefined
          ? { targetPaid: Math.max(1, Number(body.targetPaid) || 15) }
          : {}),
        ...(body.targetDemos !== undefined
          ? { targetDemos: Math.max(1, Number(body.targetDemos) || 3) }
          : {}),
        ...(pct !== undefined ? { defaultReferralCommissionPct: pct } : {}),
      },
      create: {
        id: "default",
      },
    });

    return NextResponse.json({ setting: updated });
  } catch (err) {
    console.error(
      "Update settings error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan." },
      { status: 500 }
    );
  }
}
