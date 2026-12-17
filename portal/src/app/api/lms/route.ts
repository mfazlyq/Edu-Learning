import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  VALID_INSTITUTION_TYPES,
  VALID_LMS_MODELS,
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseEnum,
  parseIntInRange,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_LMS_LEAD_KEYS = new Set([
  "institutionName",
  "institutionType",
  "contactName",
  "contactEmail",
  "contactPhone",
  "estimatedUsers",
  "serviceModel",
  "packageId",
  "domainRequested",
  "notes",
]);

export async function GET() {
  const packages = await prisma.lmsPackage.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  const user = await getCurrentUser();
  if (user && user.role === "ADMIN") {
    const leads = await prisma.institutionLead.findMany({
      include: { package: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ packages, leads });
  }

  return NextResponse.json({ packages });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`lms-lead:${ip}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const [setting, currentUser] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
      getCurrentUser(),
    ]);
    const flags = resolveFeatureFlags(setting);
    if (!flags.enableLmsServices && currentUser?.role !== "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Layanan LMS Lembaga sedang dalam pengembangan dan belum dibuka untuk umum.",
        },
        { status: 403 }
      );
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const keyCheck = assertAllowedKeys(body, ALLOWED_LMS_LEAD_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const institutionName = cleanText(body.institutionName, 160);
    const typeCheck = parseEnum(
      body.institutionType ?? "Sekolah",
      VALID_INSTITUTION_TYPES,
      "institutionType"
    );
    const contactName = cleanText(body.contactName, 120);
    const contactEmailRaw = cleanText(body.contactEmail, 160);
    const contactPhone = normalizePhone(body.contactPhone);
    const usersCheck = parseIntInRange(
      body.estimatedUsers ?? 100,
      10,
      50_000,
      "estimatedUsers"
    );
    const modelCheck = parseEnum(
      body.serviceModel ?? "DEMO",
      VALID_LMS_MODELS,
      "serviceModel"
    );

    const packageId =
      body.packageId === null || body.packageId === undefined || body.packageId === ""
        ? null
        : cleanText(body.packageId, 80);
    const domainRequested =
      body.domainRequested === null ||
      body.domainRequested === undefined ||
      body.domainRequested === ""
        ? null
        : cleanText(String(body.domainRequested).toLowerCase(), 150);
    const notes =
      body.notes === null || body.notes === undefined || body.notes === ""
        ? null
        : cleanText(body.notes, 1000);

    if (
      !institutionName ||
      !typeCheck.ok ||
      !contactName ||
      !contactEmailRaw ||
      !isValidEmail(contactEmailRaw.toLowerCase()) ||
      !contactPhone ||
      !modelCheck.ok
    ) {
      return NextResponse.json(
        {
          error:
            "Nama lembaga, jenis lembaga, PIC, email valid, nomor WhatsApp valid, dan model layanan wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (!usersCheck.ok) {
      return NextResponse.json(
        { error: "Perkiraan jumlah pengguna harus bilangan bulat antara 10 hingga 50.000." },
        { status: 400 }
      );
    }

    if (
      domainRequested &&
      !/^[a-z0-9][a-z0-9.-]{1,148}[a-z0-9]$/.test(domainRequested)
    ) {
      return NextResponse.json(
        { error: "Format domain yang diminta tidak valid." },
        { status: 400 }
      );
    }

    if (packageId) {
      const pkg = await prisma.lmsPackage.findFirst({
        where: { id: packageId, isActive: true },
      });
      if (!pkg) {
        return NextResponse.json(
          { error: "Paket LMS tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    const slug = institutionName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 18);
    const dbNameIsolated = `moodle_${slug || "tenant"}`;

    const lead = await prisma.institutionLead.create({
      data: {
        institutionName,
        institutionType: typeCheck.value,
        contactName,
        contactEmail: contactEmailRaw.toLowerCase(),
        contactPhone,
        estimatedUsers: usersCheck.value,
        serviceModel: modelCheck.value,
        packageId,
        domainRequested,
        dbNameIsolated,
        lmsVersion: "5.3.2 LTS",
        stage: modelCheck.value === "DEMO" ? "DEMO_SCHEDULED" : "LEAD",
        notes,
      },
      select: {
        id: true,
        institutionName: true,
        serviceModel: true,
        dbNameIsolated: true,
        stage: true,
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error(
      "Create institution lead error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal mengirim permintaan layanan LMS." },
      { status: 500 }
    );
  }
}
