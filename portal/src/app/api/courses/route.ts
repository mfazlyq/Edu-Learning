import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { toPublicCourseDto } from "@/lib/dto";
import {
  VALID_COURSE_CATEGORIES,
  VALID_LEARNING_MODES,
  cleanText,
  parseJsonObject,
} from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.trim();
  const wantsAll = searchParams.get("all") === "true";

  let includeInactive = false;
  if (wantsAll) {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Akses daftar kursus nonaktif hanya untuk administrator." },
        { status: 403 }
      );
    }
    includeInactive = true;
  }

  const courses = await prisma.course.findMany({
    where: {
      ...(includeInactive ? {} : { isActive: true }),
      ...(category && category !== "Semua" ? { category } : {}),
    },
    include: {
      instructor: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    courses: courses.map((c) => toPublicCourseDto(c)),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const bodyRes = await parseJsonObject(req, 32_768);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const title = cleanText(body.title, 180);
    const category = cleanText(body.category, 60);
    const audience = cleanText(body.audience ?? "Siswa & Mahasiswa", 60);
    const description = cleanText(body.description, 2000);
    const learningMode = String(body.learningMode || "MIX_TATAP_MAYA");
    const priceSingle = Number(body.priceSingle ?? 0);
    const pricePackage = Number(body.pricePackage ?? 0);
    const livePlatform = cleanText(body.livePlatform ?? "Google Meet", 50);
    const liveLink = body.liveLink ? cleanText(body.liveLink, 300) : null;
    const lmsCourseUrl = body.lmsCourseUrl
      ? cleanText(body.lmsCourseUrl, 300)
      : null;
    const moodleCourseId =
      body.moodleCourseId !== undefined && body.moodleCourseId !== null && body.moodleCourseId !== ""
        ? Number(body.moodleCourseId)
        : null;
    const scheduleNote =
      cleanText(body.scheduleNote ?? "Jadwal fleksibel via LMS", 200) ||
      "Jadwal fleksibel via LMS";

    if (
      !title ||
      !category ||
      !VALID_COURSE_CATEGORIES.has(category) ||
      !audience ||
      !description ||
      !VALID_LEARNING_MODES.has(learningMode) ||
      !livePlatform
    ) {
      return NextResponse.json(
        { error: "Data kelas tidak lengkap atau tidak valid." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(priceSingle) ||
      !Number.isInteger(pricePackage) ||
      priceSingle < 0 ||
      pricePackage < 0 ||
      priceSingle > 100_000_000 ||
      pricePackage > 100_000_000
    ) {
      return NextResponse.json(
        { error: "Harga kelas harus berupa bilangan bulat antara 0 dan 100.000.000." },
        { status: 400 }
      );
    }

    if (
      moodleCourseId !== null &&
      (!Number.isInteger(moodleCourseId) || moodleCourseId < 1)
    ) {
      return NextResponse.json(
        { error: "moodleCourseId harus berupa bilangan bulat positif." },
        { status: 400 }
      );
    }

    const syllabusArray = Array.isArray(body.syllabus)
      ? body.syllabus
          .map((s) => (typeof s === "string" ? s.trim().slice(0, 200) : ""))
          .filter(Boolean)
          .slice(0, 30)
      : String(body.syllabus || "")
          .split("\n")
          .map((s) => s.trim().slice(0, 200))
          .filter(Boolean)
          .slice(0, 30);

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60);
    const slug = `${slugBase}-${Date.now().toString().slice(-5)}`;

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
        moodleCourseId,
        scheduleNote,
        instructorId:
          typeof body.instructorId === "string" && body.instructorId
            ? body.instructorId
            : null,
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error("Create course error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Gagal menambahkan kelas." },
      { status: 500 }
    );
  }
}
