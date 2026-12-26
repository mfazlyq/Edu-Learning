import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseIntInRange,
  parseJsonObject,
  parseStrictBoolean,
} from "@/lib/validation";
import { VALID_PROMO_DISCOUNTS, VALID_PROMO_TARGETS } from "@/lib/promo";

const ALLOWED_SETTINGS_KEYS = new Set([
  "businessName",
  "tagline",
  "whatsappNumber",
  "supportEmail",
  "bankName",
  "bankAccountNumber",
  "bankAccountName",
  "qrisLabel",
  "qrisPayload",
  "moodleTrademarkNoticeAccepted",
  "enableToefl",
  "enableWebSolutions",
  "enableLmsServices",
  "enableOnlineClasses",
  "enableExcelCourse",
  "enableWebsiteService",
  "targetLeads",
  "targetTrials",
  "targetPaid",
  "targetDemos",
  "defaultReferralCommissionPct",
  "promoDiscountPct",
  "promoTheme",
  "promoTarget",
]);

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

    const keyCheck = assertAllowedKeys(body, ALLOWED_SETTINGS_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};

    if (body.businessName !== undefined) {
      const cleaned = cleanText(body.businessName, 120);
      if (!cleaned) {
        return NextResponse.json(
          { error: "businessName wajib diisi (maks 120 karakter)." },
          { status: 400 }
        );
      }
      updateData.businessName = cleaned;
    }

    if (body.tagline !== undefined) {
      const cleaned = cleanText(body.tagline, 300);
      if (!cleaned) {
        return NextResponse.json(
          { error: "tagline wajib diisi (maks 300 karakter)." },
          { status: 400 }
        );
      }
      updateData.tagline = cleaned;
    }

    if (body.whatsappNumber !== undefined) {
      const phone = normalizePhone(body.whatsappNumber);
      if (!phone) {
        return NextResponse.json(
          { error: "whatsappNumber tidak valid (9-16 digit)." },
          { status: 400 }
        );
      }
      updateData.whatsappNumber = phone;
    }

    if (body.supportEmail !== undefined) {
      const email = cleanText(body.supportEmail, 160)?.toLowerCase() || "";
      if (!email || !isValidEmail(email)) {
        return NextResponse.json(
          { error: "supportEmail harus berformat email valid." },
          { status: 400 }
        );
      }
      updateData.supportEmail = email;
    }

    if (body.bankName !== undefined) {
      const cleaned = cleanText(body.bankName, 60);
      if (!cleaned) {
        return NextResponse.json(
          { error: "bankName wajib diisi (maks 60 karakter)." },
          { status: 400 }
        );
      }
      updateData.bankName = cleaned;
    }

    if (body.bankAccountNumber !== undefined) {
      const cleaned = cleanText(body.bankAccountNumber, 40);
      if (!cleaned) {
        return NextResponse.json(
          { error: "bankAccountNumber wajib diisi (maks 40 karakter)." },
          { status: 400 }
        );
      }
      updateData.bankAccountNumber = cleaned;
    }

    if (body.bankAccountName !== undefined) {
      const cleaned = cleanText(body.bankAccountName, 120);
      if (!cleaned) {
        return NextResponse.json(
          { error: "bankAccountName wajib diisi (maks 120 karakter)." },
          { status: 400 }
        );
      }
      updateData.bankAccountName = cleaned;
    }

    if (body.qrisLabel !== undefined) {
      const cleaned = cleanText(body.qrisLabel, 120);
      if (!cleaned) {
        return NextResponse.json(
          { error: "qrisLabel wajib diisi (maks 120 karakter)." },
          { status: 400 }
        );
      }
      updateData.qrisLabel = cleaned;
    }

    if (body.qrisPayload !== undefined) {
      if (body.qrisPayload === null || String(body.qrisPayload).trim() === "") {
        updateData.qrisPayload = null;
      } else {
        const cleaned = cleanText(body.qrisPayload, 1200);
        if (!cleaned) {
          return NextResponse.json(
            { error: "qrisPayload terlalu panjang (maks 1200 karakter)." },
            { status: 400 }
          );
        }
        updateData.qrisPayload = cleaned;
      }
    }

    if (body.moodleTrademarkNoticeAccepted !== undefined) {
      const check = parseStrictBoolean(
        body.moodleTrademarkNoticeAccepted,
        "moodleTrademarkNoticeAccepted"
      );
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      updateData.moodleTrademarkNoticeAccepted = check.value;
    }

    for (const flagField of [
      "enableToefl",
      "enableWebSolutions",
      "enableLmsServices",
      "enableOnlineClasses",
      "enableExcelCourse",
      "enableWebsiteService",
    ] as const) {
      if (body[flagField] !== undefined) {
        const check = parseStrictBoolean(body[flagField], flagField);
        if (!check.ok) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
        updateData[flagField] = check.value;
      }
    }

    for (const [field, max] of [
      ["targetLeads", 1_000_000],
      ["targetTrials", 1_000_000],
      ["targetPaid", 1_000_000],
      ["targetDemos", 100_000],
    ] as const) {
      if (body[field] !== undefined) {
        const check = parseIntInRange(body[field], 1, max, field);
        if (!check.ok) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
        updateData[field] = check.value;
      }
    }

    if (body.defaultReferralCommissionPct !== undefined) {
      const check = parseIntInRange(
        body.defaultReferralCommissionPct,
        0,
        50,
        "defaultReferralCommissionPct"
      );
      if (!check.ok) {
        return NextResponse.json(
          { error: "Komisi referral harus bilangan bulat antara 0% hingga 50%." },
          { status: 400 }
        );
      }
      updateData.defaultReferralCommissionPct = check.value;
    }

    if (body.promoDiscountPct !== undefined) {
      const check = parseIntInRange(
        body.promoDiscountPct,
        0,
        30,
        "promoDiscountPct"
      );
      if (!check.ok || !VALID_PROMO_DISCOUNTS.has(check.value)) {
        return NextResponse.json(
          { error: "Diskon promo harus dipilih antara 0 (Off), 10, 20, atau 30%." },
          { status: 400 }
        );
      }
      updateData.promoDiscountPct = check.value;
    }

    if (body.promoTheme !== undefined) {
      const rawTheme = String(body.promoTheme).trim();
      if (!rawTheme) {
        updateData.promoTheme = "";
      } else {
        const cleanedTheme = cleanText(rawTheme, 60);
        if (!cleanedTheme) {
          return NextResponse.json(
            { error: "Tema promo maksimal 60 karakter." },
            { status: 400 }
          );
        }
        updateData.promoTheme = cleanedTheme;
      }
    }

    if (body.promoTarget !== undefined) {
      const targetVal = String(body.promoTarget).trim();
      if (!VALID_PROMO_TARGETS.has(targetVal)) {
        return NextResponse.json(
          { error: "Target program promo tidak valid." },
          { status: 400 }
        );
      }
      updateData.promoTarget = targetVal;
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: updateData,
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
