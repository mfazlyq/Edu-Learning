import crypto from "crypto";
import { prisma } from "./prisma";

function getMoodleStudentRoleId(): number | null {
  const raw = process.env.MOODLE_STUDENT_ROLE_ID?.trim();
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

function getMoodleConfig() {
  const baseUrl = (process.env.MOODLE_BASE_URL || "").trim().replace(/\/+$/, "");
  const token = (process.env.MOODLE_WS_TOKEN || "").trim();
  const studentRoleId = getMoodleStudentRoleId();
  return {
    baseUrl,
    token,
    studentRoleId,
    configured: Boolean(baseUrl && token && studentRoleId !== null),
  };
}

export function isMoodleIntegrationConfigured(): boolean {
  return getMoodleConfig().configured;
}

async function callMoodleWs(
  wsfunction: string,
  params: Record<string, string | number>
): Promise<unknown> {
  const { baseUrl, token } = getMoodleConfig();
  if (!baseUrl || !token) {
    throw new Error("MOODLE_WS_NOT_CONFIGURED");
  }

  const body = new URLSearchParams({
    wstoken: token,
    wsfunction,
    moodlewsrestformat: "json",
  });
  for (const [k, v] of Object.entries(params)) {
    body.set(k, String(v));
  }

  const res = await fetch(`${baseUrl}/webservice/rest/server.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Moodle HTTP ${res.status}`);
  }

  const data = (await res.json()) as Record<string, unknown> | unknown[];
  if (
    data &&
    !Array.isArray(data) &&
    typeof data === "object" &&
    "exception" in data
  ) {
    throw new Error(
      String(data.message || data.exception || "Moodle WS error").slice(0, 300)
    );
  }
  return data;
}

function buildMoodleUsername(email: string): string {
  const prefix = email
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 16);
  const suffix = crypto
    .createHash("sha256")
    .update(email.toLowerCase())
    .digest("hex")
    .slice(0, 6);
  return `edu_${prefix || "user"}_${suffix}`;
}

/**
 * Sinkronisasi idempotent dan aman terhadap concurrency:
 * ketika pendaftaran diverifikasi admin, menautkan/membuat akun Moodle
 * (tanpa mengirim/mencatat password plaintext) dan mendaftarkan ke course Moodle.
 */
export async function syncVerifiedEnrollmentToMoodle(
  enrollmentId: string
): Promise<{ status: string; detail: string }> {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { course: true },
  });
  if (!enrollment) {
    return { status: "FAILED", detail: "Enrollment tidak ditemukan." };
  }

  if (enrollment.moodleEnrolStatus === "SYNCED") {
    return { status: "SYNCED", detail: "Sudah tersinkronisasi sebelumnya." };
  }

  if (!enrollment.course?.moodleCourseId) {
    const detail = "Kelas belum terhubung ke moodleCourseId.";
    await prisma.$transaction([
      prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { moodleEnrolStatus: "PENDING_CONFIG", moodleSyncError: detail },
      }),
      prisma.moodleSyncLog.create({
        data: {
          action: "ENROL_USER",
          status: "PENDING_CONFIG",
          detail,
          enrollmentId: enrollment.id,
          courseId: enrollment.courseId,
        },
      }),
    ]);
    return { status: "PENDING_CONFIG", detail };
  }

  const cfg = getMoodleConfig();
  if (!cfg.baseUrl || !cfg.token) {
    const detail =
      "MOODLE_WS_TOKEN atau MOODLE_BASE_URL belum dikonfigurasi pada server; antrean sinkronisasi dicatat.";
    await prisma.$transaction([
      prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { moodleEnrolStatus: "PENDING_CONFIG", moodleSyncError: detail },
      }),
      prisma.moodleSyncLog.create({
        data: {
          action: "ENROL_USER",
          status: "PENDING_CONFIG",
          detail,
          enrollmentId: enrollment.id,
          courseId: enrollment.courseId,
        },
      }),
    ]);
    return { status: "PENDING_CONFIG", detail };
  }

  if (cfg.studentRoleId === null) {
    const detail =
      "MOODLE_STUDENT_ROLE_ID belum dikonfigurasi (wajib integer positif sesuai role Student Moodle target).";
    await prisma.$transaction([
      prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { moodleEnrolStatus: "PENDING_CONFIG", moodleSyncError: detail },
      }),
      prisma.moodleSyncLog.create({
        data: {
          action: "ENROL_USER",
          status: "PENDING_CONFIG",
          detail,
          enrollmentId: enrollment.id,
          courseId: enrollment.courseId,
        },
      }),
    ]);
    return { status: "PENDING_CONFIG", detail };
  }

  // Kunci atomik agar retry paralel tidak memanggil WS dua kali sekaligus
  const claimed = await prisma.enrollment.updateMany({
    where: {
      id: enrollment.id,
      moodleEnrolStatus: { notIn: ["SYNCED", "SYNCING"] },
    },
    data: { moodleEnrolStatus: "SYNCING", moodleSyncError: null },
  });
  if (claimed.count === 0) {
    return {
      status: enrollment.moodleEnrolStatus,
      detail: "Sinkronisasi sedang berjalan atau sudah selesai.",
    };
  }

  try {
    const email = enrollment.applicantEmail.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    let moodleUserId = user?.moodleUserId ?? null;

    if (!moodleUserId) {
      const lookup = (await callMoodleWs("core_user_get_users", {
        "criteria[0][key]": "email",
        "criteria[0][value]": email,
      })) as { users?: Array<{ id: number; username: string }> };

      if (lookup.users && lookup.users.length > 0) {
        moodleUserId = lookup.users[0].id;
      } else {
        const nameParts = enrollment.applicantName.trim().split(/\s+/);
        const firstname = nameParts[0] || "Peserta";
        const lastname = nameParts.slice(1).join(" ") || "EduCore";
        const username = buildMoodleUsername(email);

        // createpassword=1 membuat Moodle mengirim tautan atur sandi tanpa password plaintext di API/log
        const created = (await callMoodleWs("core_user_create_users", {
          "users[0][username]": username,
          "users[0][createpassword]": 1,
          "users[0][firstname]": firstname,
          "users[0][lastname]": lastname,
          "users[0][email]": email,
          "users[0][auth]": "manual",
        })) as Array<{ id: number; username: string }>;

        if (created && created[0]?.id) {
          moodleUserId = created[0].id;
        }
      }

      if (moodleUserId && user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { moodleUserId },
        });
      }
    }

    if (!moodleUserId) {
      throw new Error("Gagal memperoleh moodleUserId dari Moodle.");
    }

    await callMoodleWs("enrol_manual_enrol_users", {
      "enrolments[0][roleid]": cfg.studentRoleId,
      "enrolments[0][userid]": moodleUserId,
      "enrolments[0][courseid]": enrollment.course.moodleCourseId,
    });

    const detail = `Enrolled moodleUserId=${moodleUserId} -> course=${enrollment.course.moodleCourseId} (roleid=${cfg.studentRoleId})`;
    await prisma.$transaction([
      prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          moodleEnrolStatus: "SYNCED",
          moodleSyncedAt: new Date(),
          moodleSyncError: null,
        },
      }),
      prisma.moodleSyncLog.create({
        data: {
          action: "ENROL_USER",
          status: "SUCCESS",
          detail,
          userId: user?.id ?? null,
          courseId: enrollment.courseId,
          enrollmentId: enrollment.id,
        },
      }),
    ]);

    return { status: "SYNCED", detail };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "Moodle sync error";
    const safeMessage = rawMsg.slice(0, 300);
    await prisma.$transaction([
      prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { moodleEnrolStatus: "FAILED", moodleSyncError: safeMessage },
      }),
      prisma.moodleSyncLog.create({
        data: {
          action: "ENROL_USER",
          status: "FAILED",
          detail: safeMessage,
          enrollmentId: enrollment.id,
          courseId: enrollment.courseId,
        },
      }),
    ]);
    return { status: "FAILED", detail: safeMessage };
  }
}

export async function fetchMoodleCourseCompletion(
  moodleUserId: number,
  moodleCourseId: number
): Promise<{
  configured: boolean;
  completedCount: number;
  totalCount: number;
} | null> {
  if (!isMoodleIntegrationConfigured()) {
    return null;
  }
  try {
    const res = (await callMoodleWs(
      "core_completion_get_activities_completion_status",
      {
        courseid: moodleCourseId,
        userid: moodleUserId,
      }
    )) as { statuses?: Array<{ state: number }> };
    const statuses = res.statuses || [];
    const completedCount = statuses.filter(
      (s) => s.state === 1 || s.state === 2
    ).length;
    return {
      configured: true,
      completedCount,
      totalCount: statuses.length,
    };
  } catch {
    return null;
  }
}
