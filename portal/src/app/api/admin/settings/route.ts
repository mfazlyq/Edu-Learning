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
    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        ...(body.businessName !== undefined
          ? { businessName: String(body.businessName) }
          : {}),
        ...(body.tagline !== undefined ? { tagline: String(body.tagline) } : {}),
        ...(body.whatsappNumber !== undefined
          ? { whatsappNumber: String(body.whatsappNumber) }
          : {}),
        ...(body.supportEmail !== undefined
          ? { supportEmail: String(body.supportEmail) }
          : {}),
        ...(body.bankName !== undefined
          ? { bankName: String(body.bankName) }
          : {}),
        ...(body.bankAccountNumber !== undefined
          ? { bankAccountNumber: String(body.bankAccountNumber) }
          : {}),
        ...(body.bankAccountName !== undefined
          ? { bankAccountName: String(body.bankAccountName) }
          : {}),
        ...(body.qrisLabel !== undefined
          ? { qrisLabel: String(body.qrisLabel) }
          : {}),
        ...(body.moodleTrademarkNoticeAccepted !== undefined
          ? {
              moodleTrademarkNoticeAccepted: Boolean(
                body.moodleTrademarkNoticeAccepted
              ),
            }
          : {}),
        ...(body.targetLeads !== undefined
          ? { targetLeads: Number(body.targetLeads) }
          : {}),
        ...(body.targetTrials !== undefined
          ? { targetTrials: Number(body.targetTrials) }
          : {}),
        ...(body.targetPaid !== undefined
          ? { targetPaid: Number(body.targetPaid) }
          : {}),
        ...(body.targetDemos !== undefined
          ? { targetDemos: Number(body.targetDemos) }
          : {}),
        ...(body.defaultReferralCommissionPct !== undefined
          ? {
              defaultReferralCommissionPct: Number(
                body.defaultReferralCommissionPct
              ),
            }
          : {}),
      },
      create: {
        id: "default",
      },
    });

    return NextResponse.json({ setting: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan." },
      { status: 500 }
    );
  }
}
