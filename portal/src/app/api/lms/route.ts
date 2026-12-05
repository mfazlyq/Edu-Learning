import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  VALID_INSTITUTION_TYPES,
  VALID_LMS_MODELS,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseJsonObject,
} from "@/lib/validation";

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
    const limit = checkRateLimit(`lms-lead:${ip}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const institutionName = cleanText(body.institutionName, 160);
    const institutionType = String(body.institutionType || "Sekolah");
    const contactName = cleanText(body.contactName, 120);
    const contactEmailRaw = cleanText(body.contactEmail, 160);
    const contactPhone = normalizePhone(body.contactPhone);
    const estimatedUsers = Number(body.estimatedUsers ?? 100);
    const serviceModel = String(body.serviceModel || "DEMO");
    const packageId =
      typeof body.packageId === "string" && body.packageId.trim()
        ? body.packageId.trim()
        : null;
    const domainRequested =
      typeof body.domainRequested === "string" && body.domainRequested.trim()
        ? cleanText(body.domainRequested.toLowerCase(), 150)
        : null;
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? cleanText(body.notes, 1000)
        : null;

    if (
      !institutionName ||
      !VALID_INSTITUTION_TYPES.has(institutionType) ||
      !contactName ||
      !contactEmailRaw ||
      !isValidEmail(contactEmailRaw.toLowerCase()) ||
      !contactPhone ||
      !VALID_LMS_MODELS.has(serviceModel)
    ) {
      return NextResponse.json(
        {
          error:
            "Nama lembaga, jenis lembaga, PIC, email valid, nomor WhatsApp valid, dan model layanan wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(estimatedUsers) ||
      estimatedUsers < 10 ||
      estimatedUsers > 50000
    ) {
      return NextResponse.json(
        { error: "Perkiraan jumlah pengguna harus antara 10 hingga 50.000." },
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
        institutionType,
        contactName,
        contactEmail: contactEmailRaw.toLowerCase(),
        contactPhone,
        estimatedUsers,
        serviceModel,
        packageId,
        domainRequested,
        dbNameIsolated,
        lmsVersion: "5.3.2 LTS",
        stage: serviceModel === "DEMO" ? "DEMO_SCHEDULED" : "LEAD",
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
