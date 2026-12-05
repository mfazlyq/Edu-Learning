import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.enrollment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Data pendaftaran tidak ditemukan." },
        { status: 404 }
      );
    }

    const user = await getCurrentUser();

    // Peserta mengirim catatan bukti bayar dengan mencocokkan registrationCode
    if (!user || user.role !== "ADMIN") {
      const providedCode = String(body.registrationCode || "")
        .trim()
        .toUpperCase();
      if (!providedCode || providedCode !== existing.registrationCode) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }

      const proofNote = String(body.paymentProofNote || "").trim();
      const paymentMethod = String(body.paymentMethod || existing.paymentMethod);

      if (!proofNote) {
        return NextResponse.json(
          { error: "Catatan bukti pembayaran wajib diisi." },
          { status: 400 }
        );
      }

      const updated = await prisma.enrollment.update({
        where: { id },
        data: {
          paymentMethod,
          paymentProofNote: proofNote,
          paymentStatus: "WAITING_VERIFICATION",
        },
      });

      return NextResponse.json({ enrollment: updated });
    }

    // Admin melakukan verifikasi / penolakan / catatan admin
    const nextStatus = body.paymentStatus
      ? String(body.paymentStatus)
      : existing.paymentStatus;

    const updated = await prisma.enrollment.update({
      where: { id },
      data: {
        paymentStatus: nextStatus,
        adminNotes:
          body.adminNotes !== undefined
            ? String(body.adminNotes)
            : existing.adminNotes,
        verifiedAt:
          nextStatus === "VERIFIED"
            ? existing.verifiedAt ?? new Date()
            : existing.verifiedAt,
      },
    });

    // Jika terverifikasi dan punya referrer berbayar, buat entri komisi jika belum ada
    if (
      nextStatus === "VERIFIED" &&
      existing.referrerId &&
      existing.amountDue > 0
    ) {
      const existingCommission = await prisma.commissionLedger.findFirst({
        where: { enrollmentId: existing.id },
      });

      if (!existingCommission) {
        const setting = await prisma.siteSetting.findUnique({
          where: { id: "default" },
        });
        const pct = setting?.defaultReferralCommissionPct ?? 10;
        const commissionAmount = Math.round((existing.amountDue * pct) / 100);

        await prisma.commissionLedger.create({
          data: {
            promoterId: existing.referrerId,
            enrollmentId: existing.id,
            amount: commissionAmount,
            status: "PENDING",
          },
        });
      }
    }

    return NextResponse.json({ enrollment: updated });
  } catch (err) {
    console.error("Patch enrollment error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui pendaftaran." },
      { status: 500 }
    );
  }
}
