import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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
    const body = await req.json();
    const institutionName = String(body.institutionName || "").trim();
    const institutionType = String(body.institutionType || "Sekolah");
    const contactName = String(body.contactName || "").trim();
    const contactEmail = String(body.contactEmail || "")
      .trim()
      .toLowerCase();
    const contactPhone = String(body.contactPhone || "").trim();
    const estimatedUsers = Number(body.estimatedUsers || 100);
    const serviceModel = String(body.serviceModel || "DEMO");
    const packageId = body.packageId ? String(body.packageId) : null;
    const domainRequested = body.domainRequested
      ? String(body.domainRequested).trim()
      : null;
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!institutionName || !contactName || !contactEmail || !contactPhone) {
      return NextResponse.json(
        { error: "Nama lembaga, kontak PIC, email, dan WhatsApp wajib diisi." },
        { status: 400 }
      );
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
        contactEmail,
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
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("Create institution lead error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim permintaan layanan LMS." },
      { status: 500 }
    );
  }
}
