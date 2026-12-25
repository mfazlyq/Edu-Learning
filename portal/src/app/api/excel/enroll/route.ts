import crypto from "crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  encryptAdminToken,
  generateLookupToken,
  getCurrentUser,
  hashLookupToken,
} from "@/lib/auth";
import { EXCEL_COURSE_PRICE_DEFAULT } from "@/lib/constants";
import { getServicePromoPricing, resolvePromoConfig } from "@/lib/promo";
import { toPublicEnrollmentDto } from "@/lib/dto";
import {
  VALID_APPLICANT_ROLES,
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_KEYS = new Set([
  "applicantName",
  "applicantEmail",
  "applicantPhone",
  "applicantRole",
  "paymentProofNote",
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
    const bodyRes = await parseJsonObject(req, 8192);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const applicantName = cleanText(body.applicantName, 120);
    const applicantEmailRaw = cleanText(body.applicantEmail, 160);
    const applicantPhone = normalizePhone(body.applicantPhone);
    const applicantRole = String(body.applicantRole || "Pencari Kerja");
    const paymentProofNote =
      cleanText(body.paymentProofNote, 300) ||
      "Diverifikasi manual Admin (Transfer via WhatsApp 0812-9128-4040)";

    if (
      !applicantName ||
      !applicantEmailRaw ||
      !isValidEmail(applicantEmailRaw.toLowerCase()) ||
      !applicantPhone ||
      !VALID_APPLICANT_ROLES.has(applicantRole)
    ) {
      return NextResponse.json(
        {
          error:
            "Nama lengkap, email valid, nomor WhatsApp valid, dan status peserta wajib diisi.",
        },
        { status: 400 }
      );
    }

    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    const promoPricing = getServicePromoPricing(
      "EXCEL_COURSE",
      EXCEL_COURSE_PRICE_DEFAULT,
      resolvePromoConfig(setting)
    );

    const lookupToken = generateLookupToken();
    const lookupTokenHash = hashLookupToken(lookupToken);
    const lookupTokenEnc = encryptAdminToken(lookupToken);

    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const codeSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
      const registrationCode = `EXL-${new Date().getFullYear()}-${codeSuffix}`;
      try {
        created = await prisma.enrollment.create({
          data: {
            registrationCode,
            lookupTokenHash,
            lookupTokenEnc,
            serviceType: "EXCEL_COURSE",
            preferredMode: "FULL_ONLINE",
            applicantName,
            applicantEmail: applicantEmailRaw.toLowerCase(),
            applicantPhone,
            applicantRole,
            antiJokiAgreed: true,
            privacyAgreed: true,
            amountDue: promoPricing.finalPrice,
            promoThemeApplied: promoPricing.hasPromo
              ? promoPricing.promoTheme || "Promo Spesial"
              : null,
            promoDiscountPctApplied: promoPricing.hasPromo
              ? promoPricing.discountPct
              : 0,
            paymentMethod: "TRANSFER",
            paymentStatus: "VERIFIED",
            paymentProofNote,
            verifiedAt: new Date(),
          },
        });
        break;
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002" &&
          attempt < 4
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!created) {
      throw new Error("Gagal membuat kode akses Kursus Excel unik.");
    }

    return NextResponse.json(
      {
        enrollment: toPublicEnrollmentDto({ ...created, course: null }),
        lookupToken,
        accessPath: `/kursus-excel/materi?code=${encodeURIComponent(
          created.registrationCode
        )}&token=${encodeURIComponent(lookupToken)}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Excel enrollment error:", error);
    return NextResponse.json(
      { error: "Gagal membuat akses peserta Kursus Excel." },
      { status: 500 }
    );
  }
}
