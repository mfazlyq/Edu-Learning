import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const includeInactive = searchParams.get("all") === "true";

  const courses = await prisma.course.findMany({
    where: {
      ...(includeInactive ? {} : { isActive: true }),
      ...(category && category !== "Semua" ? { category } : {}),
    },
    include: {
      instructor: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ courses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const category = String(body.category || "").trim();
    const audience = String(body.audience || "Siswa & Mahasiswa").trim();
    const description = String(body.description || "").trim();
    const learningMode = String(body.learningMode || "MIX_TATAP_MAYA");
    const priceSingle = Number(body.priceSingle || 0);
    const pricePackage = Number(body.pricePackage || 0);
    const livePlatform = String(body.livePlatform || "Google Meet");
    const liveLink = body.liveLink ? String(body.liveLink).trim() : null;
    const lmsCourseUrl = body.lmsCourseUrl
      ? String(body.lmsCourseUrl).trim()
      : null;
    const scheduleNote = String(
      body.scheduleNote || "Jadwal fleksibel via LMS"
    ).trim();
    const syllabusArray = Array.isArray(body.syllabus)
      ? body.syllabus
      : String(body.syllabus || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    if (!title || !category || !description) {
      return NextResponse.json(
        { error: "Judul, kategori, dan deskripsi kelas wajib diisi." },
        { status: 400 }
      );
    }

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const course = await prisma.course.create({
      data: {
        slug,
        title,
        category,
        audience,
        description,
        syllabus: JSON.stringify(
          syllabusArray.length > 0 ? syllabusArray : ["Materi inti & latihan"]
        ),
        learningMode,
        priceSingle,
        pricePackage,
        trialAvailable: body.trialAvailable !== false,
        livePlatform,
        liveLink,
        lmsCourseUrl,
        scheduleNote,
        instructorId: body.instructorId || null,
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error("Create course error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan kelas." },
      { status: 500 }
    );
  }
}
