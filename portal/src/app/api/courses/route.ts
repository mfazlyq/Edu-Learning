import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { toPublicCourseDto } from "@/lib/dto";
import {
  VALID_COURSE_CATEGORIES,
  VALID_LEARNING_MODES,
  assertAllowedKeys,
  cleanText,
  parseEnum,
  parseIntInRange,
  parseJsonObject,
  parseOptionalHttpUrl,
  parseStrictBoolean,
} from "@/lib/validation";

const ALLOWED_COURSE_CREATE_KEYS = new Set([
  "title",
  "category",
  "audience",
  "description",
  "syllabus",
  "learningMode",
  "priceSingle",
  "pricePackage",
  "trialAvailable",
  "livePlatform",
  "liveLink",
  "lmsCourseUrl",
  "moodleCourseId",
  "scheduleNote",
  "instructorId",
]);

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

    const keyCheck = assertAllowedKeys(body, ALLOWED_COURSE_CREATE_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const title = cleanText(body.title, 180);
    const categoryCheck = parseEnum(
      body.category,
      VALID_COURSE_CATEGORIES,
      "category"
    );
    const audience = cleanText(body.audience ?? "Siswa & Mahasiswa", 60);
    const description = cleanText(body.description, 2000);
    const modeCheck = parseEnum(
      body.learningMode ?? "MIX_TATAP_MAYA",
      VALID_LEARNING_MODES,
      "learningMode"
    );
    const priceSingleCheck = parseIntInRange(
      body.priceSingle ?? 0,
      0,
      100_000_000,
      "priceSingle"
    );
    const pricePackageCheck = parseIntInRange(
      body.pricePackage ?? 0,
      0,
      100_000_000,
      "pricePackage"
    );
    const trialCheck =
      body.trialAvailable === undefined
        ? { ok: true as const, value: true }
        : parseStrictBoolean(body.trialAvailable, "trialAvailable");
    const livePlatform = cleanText(body.livePlatform ?? "Google Meet", 50);
    const liveLinkCheck = parseOptionalHttpUrl(body.liveLink, 300, "liveLink");
    const lmsUrlCheck = parseOptionalHttpUrl(
      body.lmsCourseUrl,
      300,
      "lmsCourseUrl"
    );

    const moodleCourseIdCheck =
      body.moodleCourseId === undefined ||
      body.moodleCourseId === null ||
      body.moodleCourseId === ""
        ? { ok: true as const, value: null as number | null }
        : parseIntInRange(body.moodleCourseId, 1, 1_000_000, "moodleCourseId");

    const scheduleNote =
      cleanText(body.scheduleNote ?? "Jadwal fleksibel via LMS", 200) ||
      "Jadwal fleksibel via LMS";

    if (
      !title ||
      !categoryCheck.ok ||
      !audience ||
      !description ||
      !modeCheck.ok ||
      !livePlatform
    ) {
      return NextResponse.json(
        { error: "Data kelas tidak lengkap atau tidak valid." },
        { status: 400 }
      );
    }

    if (!priceSingleCheck.ok || !pricePackageCheck.ok) {
      return NextResponse.json(
        {
          error:
            "Harga kelas harus berupa bilangan bulat antara 0 dan 100.000.000.",
        },
        { status: 400 }
      );
    }

    if (!trialCheck.ok) {
      return NextResponse.json({ error: trialCheck.error }, { status: 400 });
    }
    if (!liveLinkCheck.ok) {
      return NextResponse.json({ error: liveLinkCheck.error }, { status: 400 });
    }
    if (!lmsUrlCheck.ok) {
      return NextResponse.json({ error: lmsUrlCheck.error }, { status: 400 });
    }
    if (!moodleCourseIdCheck.ok) {
      return NextResponse.json(
        { error: moodleCourseIdCheck.error },
        { status: 400 }
      );
    }

    let instructorId: string | null = null;
    if (body.instructorId !== undefined && body.instructorId !== null && body.instructorId !== "") {
      const cleanedInstructor = cleanText(body.instructorId, 80);
      if (!cleanedInstructor) {
        return NextResponse.json(
          { error: "instructorId tidak valid." },
          { status: 400 }
        );
      }
      const instructor = await prisma.user.findFirst({
        where: {
          id: cleanedInstructor,
          role: { in: ["INSTRUCTOR", "ADMIN"] },
        },
        select: { id: true },
      });
      if (!instructor) {
        return NextResponse.json(
          { error: "Pengajar tidak ditemukan." },
          { status: 404 }
        );
      }
      instructorId = instructor.id;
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
        category: categoryCheck.value,
        audience,
        description,
        syllabus: JSON.stringify(
          syllabusArray.length > 0 ? syllabusArray : ["Materi inti & latihan"]
        ),
        learningMode: modeCheck.value,
        priceSingle: priceSingleCheck.value,
        pricePackage: pricePackageCheck.value,
        trialAvailable: trialCheck.value,
        livePlatform,
        liveLink: liveLinkCheck.value,
        lmsCourseUrl: lmsUrlCheck.value,
        moodleCourseId: moodleCourseIdCheck.value,
        scheduleNote,
        instructorId,
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error(
      "Create course error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal menambahkan kelas." },
      { status: 500 }
    );
  }
}
