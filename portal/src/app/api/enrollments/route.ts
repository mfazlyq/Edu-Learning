import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { TOEFL_PRICE_DEFAULT } from "@/lib/constants";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (code) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { registrationCode: code },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            category: true,
            learningMode: true,
            livePlatform: true,
            liveLink: true,
            lmsCourseUrl: true,
            scheduleNote: true,
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Kode pendaftaran tidak ditemukan." },
        { status: 404 }
      );
    }

    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json({
      enrollment,
      paymentInfo: setting
        ? {
            bankName: setting.bankName,
            bankAccountNumber: setting.bankAccountNumber,
            bankAccountName: setting.bankAccountName,
            qrisLabel: setting.qrisLabel,
            whatsappNumber: setting.whatsappNumber,
          }
        : null,
    });
  }

  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const enrollments = await prisma.enrollment.findMany({
    include: {
      course: { select: { id: true, title: true, category: true } },
      referrer: { select: { id: true, name: true, referralCode: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ enrollments });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const serviceType = String(body.serviceType || "CLASS_SINGLE");
    const courseId = body.courseId ? String(body.courseId) : null;
    const requestedTopic = body.requestedTopic
      ? String(body.requestedTopic).trim()
      : null;
    const preferredMode = String(body.preferredMode || "MIX_TATAP_MAYA");

    const applicantName = String(body.applicantName || "").trim();
    const applicantEmail = String(body.applicantEmail || "")
      .trim()
      .toLowerCase();
    const applicantPhone = String(body.applicantPhone || "").trim();
    const applicantRole = String(body.applicantRole || "Mahasiswa");

    const isMinor = Boolean(body.isMinor);
    const guardianName = body.guardianName
      ? String(body.guardianName).trim()
      : null;
    const guardianPhone = body.guardianPhone
      ? String(body.guardianPhone).trim()
      : null;
    const guardianConsent = Boolean(body.guardianConsent);

    const antiJokiAgreed = Boolean(body.antiJokiAgreed);
    const privacyAgreed = Boolean(body.privacyAgreed);
    const referralCodeUsed = body.referralCodeUsed
      ? String(body.referralCodeUsed).trim().toUpperCase()
      : null;

    if (!applicantName || !applicantEmail || !applicantPhone) {
      return NextResponse.json(
        { error: "Nama, email, dan nomor WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    if (!antiJokiAgreed || !privacyAgreed) {
      return NextResponse.json(
        {
          error:
            "Anda wajib menyetujui batas layanan pendampingan belajar (bukan joki tugas/ujian) dan kebijakan data pribadi.",
        },
        { status: 400 }
      );
    }

    if (isMinor && (!guardianName || !guardianPhone || !guardianConsent)) {
      return NextResponse.json(
        {
          error:
            "Untuk peserta di bawah umur, nama wali, nomor wali, dan persetujuan orang tua/wali wajib diisi.",
        },
        { status: 400 }
      );
    }

    let course = null;
    if (courseId) {
      course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        return NextResponse.json(
          { error: "Kelas yang dipilih tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    if (serviceType === "CUSTOM_REQUEST" && !requestedTopic) {
      return NextResponse.json(
        { error: "Tuliskan topik atau mata pelajaran yang ingin di-request." },
        { status: 400 }
      );
    }

    let amountDue = 0;
    if (serviceType === "FREE_TRIAL") {
      amountDue = 0;
    } else if (serviceType === "TOEFL_PREDICTION") {
      amountDue = TOEFL_PRICE_DEFAULT;
    } else if (serviceType === "CLASS_PACKAGE") {
      amountDue = course ? course.pricePackage : 390000;
    } else if (serviceType === "CUSTOM_REQUEST") {
      amountDue = 150000;
    } else {
      amountDue = course ? course.priceSingle : 120000;
    }

    // Cek kode referral jika diisi
    let referrerId: string | null = null;
    if (referralCodeUsed) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: referralCodeUsed },
      });
      if (!referrer) {
        return NextResponse.json(
          { error: `Kode referral "${referralCodeUsed}" tidak valid.` },
          { status: 400 }
        );
      }
      referrerId = referrer.id;
    }

    const paymentMethod =
      amountDue === 0
        ? "FREE_TRIAL"
        : String(body.paymentMethod || "TRANSFER");
    const paymentProofNote = body.paymentProofNote
      ? String(body.paymentProofNote).trim()
      : null;

    const paymentStatus =
      amountDue === 0
        ? "FREE"
        : paymentProofNote
          ? "WAITING_VERIFICATION"
          : "PENDING_PAYMENT";

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const registrationCode = `EDU-${new Date()
      .toISOString()
      .slice(0, 7)
      .replace("-", "")}-${randomSuffix}`;

    const enrollment = await prisma.enrollment.create({
      data: {
        registrationCode,
        serviceType,
        courseId: course?.id ?? null,
        requestedTopic,
        preferredMode,
        applicantName,
        applicantEmail,
        applicantPhone,
        applicantRole,
        isMinor,
        guardianName,
        guardianPhone,
        guardianConsent,
        antiJokiAgreed,
        privacyAgreed,
        referralCodeUsed,
        referrerId,
        amountDue,
        paymentMethod,
        paymentProofNote,
        paymentStatus,
      },
      include: {
        course: { select: { id: true, title: true } },
      },
    });

    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json(
      {
        enrollment,
        paymentInfo: setting
          ? {
              bankName: setting.bankName,
              bankAccountNumber: setting.bankAccountNumber,
              bankAccountName: setting.bankAccountName,
              qrisLabel: setting.qrisLabel,
              whatsappNumber: setting.whatsappNumber,
            }
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create enrollment error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pendaftaran." },
      { status: 500 }
    );
  }
}
