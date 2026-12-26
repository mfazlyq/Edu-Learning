import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { PrismaClient } from "@prisma/client";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.test"));

const dbUrl = process.env.DATABASE_URL || "";
if (!dbUrl.includes("test")) {
  throw new Error(
    "Integration test hanya boleh dijalankan pada database test (DATABASE_URL harus mengandung 'test')."
  );
}

const prisma = new PrismaClient();
const TEST_PORT = 3199;
const BASE_URL = process.env.TEST_BASE_URL || `http://127.0.0.1:${TEST_PORT}`;

let serverProc: ChildProcess | null = null;
const adminEmail = "admin.test@educore.example";
const adminPass = "TestAdminPass2026!@#";
const studentEmail = "student.test@educore.example";
const studentPass = "TestStudentPass2026!@#";
const instructorEmail = "instructor.test@educore.example";
const otherInstructorEmail = "instructor2.test@educore.example";
const promoterEmail = "promoter.test@educore.example";

let courseId = "";
let promoterId = "";
let createdEnrollmentId = "";
let createdRegCode = "";
let createdLookupToken = "";
let createdLeadId = "";

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE_URL}/api/health`);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Server uji tidak merespons /api/health");
}

describe("Portal API Integration (PostgreSQL Test DB)", () => {
  before(async () => {
    await prisma.moodleSyncLog.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.commissionLedger.deleteMany();
    await prisma.excelTestimonial.deleteMany();
    await prisma.excelCertificate.deleteMany();
    await prisma.excelModuleProgress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.institutionLead.deleteMany();
    await prisma.lmsPackage.deleteMany();
    await prisma.toeflTestimonial.deleteMany();
    await prisma.toeflAttempt.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    await prisma.siteSetting.deleteMany();

    await prisma.siteSetting.create({
      data: {
        id: "default",
        businessName: "EduCore Test",
        enableToefl: true,
        enableWebSolutions: true,
        enableLmsServices: true,
        enableOnlineClasses: true,
      },
    });

    await prisma.user.create({
      data: {
        name: "Admin Test",
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 10),
        role: "ADMIN",
      },
    });

    await prisma.user.create({
      data: {
        name: "Student Test",
        email: studentEmail,
        passwordHash: await bcrypt.hash(studentPass, 10),
        role: "STUDENT",
      },
    });

    const instructor = await prisma.user.create({
      data: {
        name: "Instructor Test",
        email: instructorEmail,
        passwordHash: await bcrypt.hash(studentPass, 10),
        role: "INSTRUCTOR",
      },
    });

    await prisma.user.create({
      data: {
        name: "Other Instructor Test",
        email: otherInstructorEmail,
        passwordHash: await bcrypt.hash(studentPass, 10),
        role: "INSTRUCTOR",
      },
    });

    const promoter = await prisma.user.create({
      data: {
        name: "Promoter Test",
        email: promoterEmail,
        passwordHash: await bcrypt.hash(studentPass, 10),
        role: "PROMOTER",
        referralCode: "TESTPROMO10",
      },
    });
    promoterId = promoter.id;

    const activeCourse = await prisma.course.create({
      data: {
        slug: "akuntansi-test",
        title: "Akuntansi Uji",
        category: "Akuntansi",
        audience: "Mahasiswa",
        description: "Deskripsi kelas aktif",
        syllabus: JSON.stringify(["Topik 1"]),
        learningMode: "MIX_TATAP_MAYA",
        priceSingle: 120000,
        pricePackage: 360000,
        trialAvailable: true,
        livePlatform: "Google Meet",
        liveLink: "https://meet.example.test/akn",
        lmsCourseUrl: "https://lms.example.test/course/view.php?id=2",
        moodleCourseId: 2,
        scheduleNote: "Sabtu 10.00",
        instructorId: instructor.id,
        isActive: true,
      },
    });
    courseId = activeCourse.id;

    await prisma.course.create({
      data: {
        slug: "inactive-test",
        title: "Kelas Nonaktif",
        category: "Matematika",
        audience: "Siswa",
        description: "Tidak boleh tampil ke publik",
        syllabus: "[]",
        learningMode: "FULL_SELF_STUDY",
        priceSingle: 100000,
        pricePackage: 250000,
        scheduleNote: "Bebas",
        isActive: false,
      },
    });

    if (!process.env.TEST_BASE_URL) {
      serverProc = spawn(
        process.execPath,
        ["node_modules/next/dist/bin/next", "start", "-p", String(TEST_PORT)],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            TRUST_PROXY: "false",
            COOKIE_SECURE: "false",
          },
          stdio: "ignore",
        }
      );
      await waitForHealth();
    }
  });

  after(async () => {
    if (serverProc) {
      serverProc.kill();
    }
    await prisma.$disconnect();
  });

  it("memastikan role PostgreSQL test bukan superuser dan /api/health sehat", async () => {
    const roleRows = await prisma.$queryRawUnsafe<
      Array<{ rolname: string; rolsuper: boolean }>
    >(
      "SELECT rolname, rolsuper FROM pg_roles WHERE rolname = current_user"
    );
    assert.equal(roleRows.length, 1);
    assert.equal(roleRows[0].rolsuper, false);

    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.database, "connected");
  });

  it("GET /api/courses menolak ?all=true untuk publik dan menyembunyikan email pengajar", async () => {
    const forbidden = await fetch(`${BASE_URL}/api/courses?all=true`);
    assert.equal(forbidden.status, 403);

    const res = await fetch(`${BASE_URL}/api/courses`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.courses.length, 1);
    assert.equal("email" in (data.courses[0].instructor || {}), false);
  });

  it("POST /api/enrollments menolak manipulasi harga, string boolean, dan menangani concurrent duplicate enrollment -> 409", async () => {
    const priceManipRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_PACKAGE",
        courseId,
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Siti Manipulasi",
        applicantEmail: "siti.manip@example.test",
        applicantPhone: "081234567890",
        applicantRole: "Mahasiswa",
        antiJokiAgreed: true,
        privacyAgreed: true,
        amountDue: 1,
      }),
    });
    assert.equal(priceManipRes.status, 400);

    const strBoolRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_PACKAGE",
        courseId,
        applicantName: "Siti Bool",
        applicantEmail: "siti.bool@example.test",
        applicantPhone: "081234567890",
        antiJokiAgreed: "true",
        privacyAgreed: true,
      }),
    });
    assert.equal(strBoolRes.status, 400);

    // Uji concurrency: dua request paralel identik harus menghasilkan 1x 201 dan 1x 409
    const payload = JSON.stringify({
      serviceType: "CLASS_PACKAGE",
      courseId,
      preferredMode: "MIX_TATAP_MAYA",
      applicantName: "Siti Rahma",
      applicantEmail: "siti.rahma@example.test",
      applicantPhone: "081234567890",
      applicantRole: "Mahasiswa",
      isMinor: false,
      guardianConsent: false,
      antiJokiAgreed: true,
      privacyAgreed: true,
      referralCodeUsed: "TESTPROMO10",
      paymentMethod: "TRANSFER",
    });

    const [r1, r2] = await Promise.all([
      fetch(`${BASE_URL}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      }),
      fetch(`${BASE_URL}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);

    const winnerRes = r1.status === 201 ? r1 : r2;
    const created = await winnerRes.json();
    assert.equal(created.enrollment.amountDue, 360000);
    assert.equal(created.enrollment.paymentStatus, "PENDING_PAYMENT");
    assert.equal(created.enrollment.course.liveLink, null);
    assert.ok(created.lookupToken);
    createdEnrollmentId = created.enrollment.id;
    createdRegCode = created.enrollment.registrationCode;
    createdLookupToken = created.lookupToken;
  });

  it("GET & PATCH /api/enrollments memproteksi lookupToken dan menolak eskalasi status oleh peserta", async () => {
    const noToken = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(createdRegCode)}`
    );
    assert.equal(noToken.status, 404);

    const wrongToken = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(createdRegCode)}&token=invalid-token`
    );
    assert.equal(wrongToken.status, 404);

    const withToken = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(
        createdRegCode
      )}&token=${encodeURIComponent(createdLookupToken)}`
    );
    assert.equal(withToken.status, 200);
    const body = await withToken.json();
    assert.equal(body.enrollment.applicantEmailMasked, "si***@example.test");
    assert.equal(body.enrollment.course.liveLink, null);

    // Peserta tidak boleh mengirim paymentStatus: VERIFIED
    const escalateRes = await fetch(
      `${BASE_URL}/api/enrollments/${createdEnrollmentId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: createdRegCode,
          lookupToken: createdLookupToken,
          paymentStatus: "VERIFIED",
          paymentProofNote: "Coba bypass",
        }),
      }
    );
    assert.equal(escalateRes.status, 403);

    const ok = await fetch(
      `${BASE_URL}/api/enrollments/${createdEnrollmentId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: createdRegCode,
          lookupToken: createdLookupToken,
          paymentMethod: "TRANSFER",
          paymentProofNote: "Transfer BCA ref #12345",
        }),
      }
    );
    assert.equal(ok.status, 200);
    const updated = await ok.json();
    assert.equal(updated.enrollment.paymentStatus, "WAITING_VERIFICATION");
  });

  it("RBAC & Validasi Admin: menolak student/instructor lain, dan memastikan verifikasi admin atomik", async () => {
    const sLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: studentEmail, password: studentPass }),
    });
    assert.equal(sLogin.status, 200);
    const studentCookie = sLogin.headers.get("set-cookie")?.split(";")[0] || "";

    const forbiddenAdmin = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: studentCookie },
    });
    assert.equal(forbiddenAdmin.status, 403);

    // Instructor 2 tidak boleh edit kelas Instructor 1
    const i2Login = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: otherInstructorEmail, password: studentPass }),
    });
    assert.equal(i2Login.status, 200);
    const i2Cookie = i2Login.headers.get("set-cookie")?.split(";")[0] || "";
    const crossCourseRes = await fetch(`${BASE_URL}/api/courses/${courseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: i2Cookie },
      body: JSON.stringify({ scheduleNote: "Diubah pengajar lain" }),
    });
    assert.equal(crossCourseRes.status, 403);

    // Instructor 1 tidak boleh mengubah isActive
    const i1Login = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: instructorEmail, password: studentPass }),
    });
    assert.equal(i1Login.status, 200);
    const i1Cookie = i1Login.headers.get("set-cookie")?.split(";")[0] || "";
    const instrPrivilegedRes = await fetch(`${BASE_URL}/api/courses/${courseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: i1Cookie },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(instrPrivilegedRes.status, 403);

    // Login admin
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    assert.equal(aLogin.status, 200);
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    // Validasi ketat PATCH /api/admin/settings menolak field tak dikenal / boolean string
    const badSetting = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ moodleTrademarkNoticeAccepted: "false" }),
    });
    assert.equal(badSetting.status, 400);

    // Verifikasi admin paralel tidak menggandakan komisi
    const [v1, v2] = await Promise.all([
      fetch(`${BASE_URL}/api/enrollments/${createdEnrollmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ paymentStatus: "VERIFIED" }),
      }),
      fetch(`${BASE_URL}/api/enrollments/${createdEnrollmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ paymentStatus: "VERIFIED" }),
      }),
    ]);
    assert.equal(v1.status, 200);
    assert.equal(v2.status, 200);

    const commCount = await prisma.commissionLedger.count({
      where: { enrollmentId: createdEnrollmentId, promoterId },
    });
    assert.equal(commCount, 1);

    const unlocked = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(
        createdRegCode
      )}&token=${encodeURIComponent(createdLookupToken)}`
    );
    assert.equal(unlocked.status, 200);
    const unlockedJson = await unlocked.json();
    assert.equal(
      unlockedJson.enrollment.course.liveLink,
      "https://meet.example.test/akn"
    );
  });

  it("POST /api/lms & PATCH /api/lms/[id] memvalidasi whitelist paymentStatus dan strict boolean", async () => {
    const valid = await fetch(`${BASE_URL}/api/lms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionName: "SMA Uji Nusantara",
        institutionType: "Sekolah",
        contactName: "PIC Uji",
        contactEmail: "pic@sekolah.example",
        contactPhone: "081234567890",
        estimatedUsers: 150,
        serviceModel: "DEMO",
        domainRequested: "lms.smauji.example",
      }),
    });
    assert.equal(valid.status, 201);
    const createdLead = await valid.json();
    createdLeadId = createdLead.lead.id;

    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    const badStatus = await fetch(`${BASE_URL}/api/lms/${createdLeadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ paymentStatus: "INVALID_STATUS" }),
    });
    assert.equal(badStatus.status, 400);

    const badBool = await fetch(`${BASE_URL}/api/lms/${createdLeadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ httpsEnabled: "false" }),
    });
    assert.equal(badBool.status, 400);

    const goodPatch = await fetch(`${BASE_URL}/api/lms/${createdLeadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        paymentStatus: "VERIFIED",
        httpsEnabled: true,
        twoFactorEnabled: true,
      }),
    });
    assert.equal(goodPatch.status, 200);
  });

  it("Feature Toggles: menyembunyikan menu nonaktif bagi umum/non-admin dan menjaga preview Admin", async () => {
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    assert.equal(aLogin.status, 200);
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    // Matikan menu selain TOEFL
    const disableRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        enableToefl: true,
        enableWebSolutions: false,
        enableLmsServices: false,
        enableOnlineClasses: false,
      }),
    });
    assert.equal(disableRes.status, 200);

    // 1. Beranda publik hanya memuat TOEFL dan menyembunyikan menu nonaktif
    const homeRes = await fetch(`${BASE_URL}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes('href="/toefl"'));
    assert.equal(homeHtml.includes('href="/solusi-it"'), false);
    assert.equal(homeHtml.includes('href="/lms"'), false);
    assert.equal(homeHtml.includes('href="/kelas"'), false);

    // 2. Pengunjung umum yang mengakses langsung halaman nonaktif mendapat tampilan pengembangan
    const publicSolusi = await fetch(`${BASE_URL}/solusi-it`);
    const publicSolusiHtml = await publicSolusi.text();
    assert.ok(publicSolusiHtml.includes("Dalam Pengembangan"));

    // 3. Admin yang login tetap dapat membuka preview halaman nonaktif
    const adminSolusi = await fetch(`${BASE_URL}/solusi-it`, {
      headers: { Cookie: adminCookie },
    });
    const adminSolusiHtml = await adminSolusi.text();
    assert.ok(adminSolusiHtml.includes("Mode Preview Admin"));

    // 4. API pendaftaran layanan nonaktif menolak publik dengan 403
    const blockedLms = await fetch(`${BASE_URL}/api/lms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionName: "Sekolah Blokir",
        institutionType: "Sekolah",
        contactName: "PIC",
        contactEmail: "blocked@example.test",
        contactPhone: "081234567890",
        estimatedUsers: 100,
        serviceModel: "DEMO",
      }),
    });
    assert.equal(blockedLms.status, 403);

    const blockedClass = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_SINGLE",
        courseId,
        applicantName: "Peserta Blokir",
        applicantEmail: "peserta.blokir@example.test",
        applicantPhone: "081234567891",
        antiJokiAgreed: true,
        privacyAgreed: true,
      }),
    });
    assert.equal(blockedClass.status, 403);

    // 5. Aktifkan kembali menu dan verifikasi muncul kembali di umum
    const restoreRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        enableWebSolutions: true,
        enableLmsServices: true,
        enableOnlineClasses: true,
      }),
    });
    assert.equal(restoreRes.status, 200);

    const homeAfter = await (await fetch(`${BASE_URL}/`)).text();
    assert.ok(homeAfter.includes('href="/solusi-it"'));
    assert.ok(homeAfter.includes('href="/lms"'));
    assert.ok(homeAfter.includes('href="/kelas"'));
  });

  it("TOEFL: 128-bit certificateCode + verificationToken, expiry, legacy compat, anti-enumeration, dan rate limit", async () => {
    const submit = await fetch(`${BASE_URL}/api/toefl`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participantName: "Andi Pratama",
        participantEmail: "andi@example.test",
        answers: { L1: 1, S1: 1, R1: 1 },
      }),
    });
    assert.equal(submit.status, 201);
    const sJson = await submit.json();
    assert.match(
      sJson.attempt.certificateCode,
      /^TOEFL-SIM-\d{4}-[0-9A-F]{32}$/
    );
    assert.ok(sJson.verificationToken && sJson.verificationToken.length >= 32);
    assert.equal(sJson.attempt.isOfficialEtsScore, false);
    assert.equal("review" in sJson, false);

    // Kode 128-bit valid dapat diverifikasi cukup dengan kode sertifikatnya saja -> 200
    const codeOnlyOk = await fetch(
      `${BASE_URL}/api/toefl?code=${encodeURIComponent(sJson.attempt.certificateCode)}`
    );
    assert.equal(codeOnlyOk.status, 200);

    // Token salah harus tetap ditolak 404 dengan pesan identik dengan kode tidak ditemukan
    const wrongTok = await fetch(
      `${BASE_URL}/api/toefl?code=${encodeURIComponent(sJson.attempt.certificateCode)}&token=salah`
    );
    const missingCode = await fetch(
      `${BASE_URL}/api/toefl?code=TOEFL-SIM-2026-00000000000000000000000000000000`
    );
    assert.equal(wrongTok.status, 404);
    assert.equal(missingCode.status, 404);
    assert.equal((await wrongTok.json()).error, (await missingCode.json()).error);

    // Token valid -> 200 tanpa kebocoran email
    const validLookup = await fetch(
      `${BASE_URL}/api/toefl?code=${encodeURIComponent(
        sJson.attempt.certificateCode
      )}&token=${encodeURIComponent(sJson.verificationToken)}`
    );
    assert.equal(validLookup.status, 200);
    const lJson = await validLookup.json();
    assert.equal("participantEmail" in lJson.attempt, false);
    assert.equal("enrollmentCode" in lJson.attempt, false);
    assert.equal(lJson.attempt.participantName, "Andi Pratama");
    assert.equal(lJson.attempt.participantNameMasked, "A*** P****");
    assert.equal(lJson.attempt.isOfficialEtsScore, false);
    assert.match(lJson.attempt.disclaimer, /bukan skor resmi/i);

    // Simulasi token kedaluwarsa -> 410
    await prisma.toeflAttempt.update({
      where: { certificateCode: sJson.attempt.certificateCode },
      data: { verificationExpiresAt: new Date(Date.now() - 60_000) },
    });
    const expiredLookup = await fetch(
      `${BASE_URL}/api/toefl?code=${encodeURIComponent(
        sJson.attempt.certificateCode
      )}&token=${encodeURIComponent(sJson.verificationToken)}`
    );
    assert.equal(expiredLookup.status, 410);

    // Uji kompatibilitas sertifikat lama (kode pendek tanpa hash): gagal anonim, sukses dengan email peserta
    await prisma.toeflAttempt.create({
      data: {
        certificateCode: "TOEFL-SIM-2026-LEG1",
        verificationHash: null,
        participantName: "Legacy User",
        participantEmail: "legacy.user@example.test",
        listeningCorrect: 3,
        structureCorrect: 3,
        readingCorrect: 3,
        listeningScore: 53,
        structureScore: 53,
        readingScore: 53,
        totalScore: 530,
      },
    });
    const legacyAnon = await fetch(`${BASE_URL}/api/toefl?code=TOEFL-SIM-2026-LEG1`);
    assert.equal(legacyAnon.status, 404);
    const legacyWithEmail = await fetch(
      `${BASE_URL}/api/toefl?code=TOEFL-SIM-2026-LEG1&email=${encodeURIComponent("legacy.user@example.test")}`
    );
    assert.equal(legacyWithEmail.status, 200);

    // Rate limiting anti-brute-force lookup kode
    let hit429 = false;
    for (let i = 0; i < 18; i++) {
      const r = await fetch(
        `${BASE_URL}/api/toefl?code=${encodeURIComponent(sJson.attempt.certificateCode)}&token=guess-${i}`
      );
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true);
  });

  it("POST /api/auth/login menolak IP spoofing X-Forwarded-For dan memicu 429 rate limit", async () => {
    let hit429 = false;
    for (let i = 0; i < 12; i++) {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": `203.0.113.${i + 10}`,
        },
        body: JSON.stringify({
          email: "bruteforce@example.test",
          password: "wrong-password",
        }),
      });
      if (res.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true);
  });

  it("TOEFL 2x kesempatan: tarif Rp89.999, wajib approval admin, kunci paket sama, dan ambil nilai tertinggi", async () => {
    const enrollRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "TOEFL_PREDICTION",
        applicantName: "Rina TOEFL",
        applicantEmail: "rina.toefl@example.test",
        applicantPhone: "081298765432",
        applicantRole: "Mahasiswa",
        antiJokiAgreed: true,
        privacyAgreed: true,
        paymentMethod: "QRIS",
      }),
    });
    assert.equal(enrollRes.status, 201);
    const eJson = await enrollRes.json();
    assert.equal(eJson.enrollment.amountDue, 89999);
    const regCode = eJson.enrollment.registrationCode;
    const regToken = eJson.lookupToken;

    // Sebelum approve admin: akses ujian harus ditolak / allowed=false
    const preAccess = await fetch(`${BASE_URL}/api/toefl/access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationCode: regCode, accessToken: regToken }),
    });
    assert.equal(preAccess.status, 200);
    const preAccessJson = await preAccess.json();
    assert.equal(preAccessJson.allowed, false);
    assert.equal(preAccessJson.paymentStatus, "PENDING_PAYMENT");

    // Admin approve pendaftaran TOEFL
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";
    const approveRes = await fetch(
      `${BASE_URL}/api/enrollments/${eJson.enrollment.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ paymentStatus: "VERIFIED" }),
      }
    );
    assert.equal(approveRes.status, 200);

    // Setelah approve: kuota 2x kesempatan aktif + E-Book materi terbuka penuh
    const preEbook = await fetch(`${BASE_URL}/api/toefl/ebook`);
    assert.equal(preEbook.status, 200);
    const preEbookJson = await preEbook.json();
    assert.equal(preEbookJson.unlocked, false);
    const lockedChapter = preEbookJson.chapters.find(
      (c: { id: string }) => c.id === "bab-3-structure"
    );
    assert.equal(lockedChapter.concepts.length, 0);

    const unlockedEbook = await fetch(`${BASE_URL}/api/toefl/ebook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationCode: regCode, accessToken: regToken }),
    });
    assert.equal(unlockedEbook.status, 200);
    const unlockedEbookJson = await unlockedEbook.json();
    assert.equal(unlockedEbookJson.unlocked, true);
    assert.equal(unlockedEbookJson.chapters.length, 5);
    assert.ok(unlockedEbookJson.vocab.length >= 25);

    const postAccess = await fetch(`${BASE_URL}/api/toefl/access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationCode: regCode, accessToken: regToken }),
    });
    assert.equal(postAccess.status, 200);
    const postAccessJson = await postAccess.json();
    assert.equal(postAccessJson.allowed, true);
    assert.equal(postAccessJson.maxAttempts, 2);
    assert.equal(postAccessJson.attemptsRemaining, 2);

    // Jika paket final-test-1 tersedia lokal, uji penuh 2x kesempatan + kunci soal sama + nilai tertinggi
    const packsRes = await fetch(`${BASE_URL}/api/toefl?pack=final-test-1`);
    if (packsRes.status === 200) {
      const packsData = await packsRes.json();
      assert.equal(packsData.questions.length, 140);

      // Kesempatan 1: 15 jawaban benar Listening -> skor > 310 (lebih tinggi dari Kesempatan 2 yang 0 benar = 310)
      const examsPath = path.resolve(process.cwd(), "data", "toefl-exams.json");
      const examsJson = JSON.parse(fs.readFileSync(examsPath, "utf8")) as {
        packs: Array<{
          id: string;
          questions: Array<{ id: string; answerIndex: number }>;
        }>;
      };
      const pack1 = examsJson.packs.find((p) => p.id === "final-test-1")!;
      const fifteenCorrect: Record<string, number> = {};
      for (const q of pack1.questions.slice(0, 15)) {
        fifteenCorrect[q.id] = q.answerIndex;
      }

      const att1 = await fetch(`${BASE_URL}/api/toefl`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: "final-test-1",
          enrollmentCode: regCode,
          accessToken: regToken,
          answers: fifteenCorrect,
        }),
      });
      assert.equal(att1.status, 201);
      const att1Json = await att1.json();
      assert.ok(att1Json.attempt.totalScore > 310);
      assert.equal(att1Json.attempt.isPreviewOnly, false);
      assert.equal(att1Json.attemptQuota.attemptsUsed, 1);
      assert.equal(att1Json.attemptQuota.lockedPackId, "final-test-1");
      // Opsi A: sebelum testimoni diisi, token verifikasi ditahan di server
      assert.equal(att1Json.requiresTestimonial, true);
      assert.equal(att1Json.hasTestimonial, false);
      assert.equal(att1Json.verificationToken, "");

      const preTestiAccess = await fetch(`${BASE_URL}/api/toefl/access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode: regCode, accessToken: regToken }),
      });
      assert.equal(preTestiAccess.status, 200);
      const preTestiJson = await preTestiAccess.json();
      assert.equal(preTestiJson.requiresTestimonial, true);
      assert.equal(preTestiJson.bestVerificationToken, "");

      // Validasi testimoni menolak rating di luar 1-5 atau komentar terlalu singkat
      const badRating = await fetch(`${BASE_URL}/api/toefl/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: regCode,
          accessToken: regToken,
          rating: 6,
          comment: "Sangat membantu persiapan ujian TOEFL.",
        }),
      });
      assert.equal(badRating.status, 400);

      const shortComment = await fetch(`${BASE_URL}/api/toefl/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: regCode,
          accessToken: regToken,
          rating: 5,
          comment: "Bagus",
        }),
      });
      assert.equal(shortComment.status, 400);

      // Kirim testimoni valid -> membuka sertifikat & masuk antrean moderasi Pending
      const submitTesti = await fetch(`${BASE_URL}/api/toefl/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: regCode,
          accessToken: regToken,
          rating: 5,
          comment:
            "Audio Listening sangat jernih dan skor sertifikat langsung bisa diunduh.",
        }),
      });
      assert.equal(submitTesti.status, 201);
      const testiJson = await submitTesti.json();
      assert.equal(testiJson.requiresTestimonial, false);
      assert.equal(testiJson.hasTestimonial, true);
      assert.equal(testiJson.testimonial.isApproved, false);
      assert.equal(testiJson.testimonial.displayName, "Rina T.");
      const unlockedVerificationToken = testiJson.verificationToken as string;
      assert.ok(unlockedVerificationToken.length >= 24);

      // Sebelum disetujui Admin, publik belum menampilkan testimoni Pending
      const pubPendingRes = await fetch(`${BASE_URL}/api/toefl/testimonials`);
      assert.equal(pubPendingRes.status, 200);
      const pubPendingJson = await pubPendingRes.json();
      assert.equal(pubPendingJson.testimonials.length, 0);

      // Admin menyetujui testimoni -> langsung tampil di publik dengan nama inisial
      const approveTesti = await fetch(`${BASE_URL}/api/toefl/testimonials`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          id: testiJson.testimonial.id,
          isApproved: true,
        }),
      });
      assert.equal(approveTesti.status, 200);

      const pubApprovedRes = await fetch(`${BASE_URL}/api/toefl/testimonials`);
      assert.equal(pubApprovedRes.status, 200);
      const pubApprovedJson = await pubApprovedRes.json();
      assert.equal(pubApprovedJson.testimonials.length, 1);
      assert.equal(pubApprovedJson.testimonials[0].displayName, "Rina T.");
      assert.equal(pubApprovedJson.testimonials[0].rating, 5);
      assert.equal("enrollmentCode" in pubApprovedJson.testimonials[0], false);

      // Saat masih ada sisa kuota 1/2, pendaftaran ulang dengan email yang sama tetap ditolak 409
      const midDupRes = await fetch(`${BASE_URL}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: "TOEFL_PREDICTION",
          applicantName: "Rina TOEFL",
          applicantEmail: "rina.toefl@example.test",
          applicantPhone: "081298765432",
          antiJokiAgreed: true,
          privacyAgreed: true,
        }),
      });
      assert.equal(midDupRes.status, 409);

      // Kesempatan 2 beda paket (final-test-2) harus ditolak 400
      const diffPack = await fetch(`${BASE_URL}/api/toefl`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: "final-test-2",
          enrollmentCode: regCode,
          accessToken: regToken,
          answers: {},
        }),
      });
      assert.equal(diffPack.status, 400);

      // Kesempatan 2 paket sama (final-test-1) dengan skor lebih rendah (0 benar) -> langsung buka tanpa wajib isi testimoni ulang
      const att2 = await fetch(`${BASE_URL}/api/toefl`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: "final-test-1",
          enrollmentCode: regCode,
          accessToken: regToken,
          answers: {},
        }),
      });
      assert.equal(att2.status, 201);
      const att2Json = await att2.json();
      assert.equal(att2Json.attemptQuota.attemptsUsed, 2);
      assert.equal(att2Json.attemptQuota.attemptsRemaining, 0);
      assert.equal(att2Json.requiresTestimonial, false);
      assert.equal(att2Json.hasTestimonial, true);
      assert.ok(att2Json.bestAttempt.totalScore >= att2Json.attempt.totalScore);
      assert.equal(att2Json.bestAttempt.certificateCode, att1Json.attempt.certificateCode);
      // Token sertifikat terbaik #1 tidak berubah walau kesempatan #2 skor lebih rendah
      assert.equal(att2Json.verificationToken, unlockedVerificationToken);

      // Cek akses ulang berkali-kali tidak memutar/merusak token verifikasi PDF lama
      const reAccess = await fetch(`${BASE_URL}/api/toefl/access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode: regCode, accessToken: regToken }),
      });
      assert.equal(reAccess.status, 200);
      const reAccessJson = await reAccess.json();
      assert.equal(reAccessJson.bestVerificationToken, unlockedVerificationToken);
      assert.equal(reAccessJson.requiresTestimonial, false);

      const verifyOldPdf = await fetch(
        `${BASE_URL}/api/toefl?code=${encodeURIComponent(
          att1Json.attempt.certificateCode
        )}&token=${encodeURIComponent(unlockedVerificationToken)}`
      );
      assert.equal(verifyOldPdf.status, 200);

      // Setelah kuota 2/2 habis (toeflCompleted=true), alumni dapat mendaftar paket baru dengan email yang sama
      const repeatOrder = await fetch(`${BASE_URL}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: "TOEFL_PREDICTION",
          applicantName: "Rina TOEFL",
          applicantEmail: "rina.toefl@example.test",
          applicantPhone: "081298765432",
          antiJokiAgreed: true,
          privacyAgreed: true,
        }),
      });
      assert.equal(repeatOrder.status, 201);

      // Kesempatan 3 harus ditolak 409
      const att3 = await fetch(`${BASE_URL}/api/toefl`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: "final-test-1",
          enrollmentCode: regCode,
          accessToken: regToken,
          answers: {},
        }),
      });
      assert.equal(att3.status, 409);
    }
  });

  it("Kursus Excel: toggle fitur, akses manual WA, unduh Modul 1 gratis, grader .xlsx otomatis, wajib testimoni, dan cek sertifikat", async () => {
      // Default enableExcelCourse adalah false -> publik tidak melihat /kursus-excel di menu utama dan melihat halaman nonaktif
      const hiddenSalesRes = await fetch(`${BASE_URL}/kursus-excel`);
      assert.equal(hiddenSalesRes.status, 200);
      const hiddenHtml = await hiddenSalesRes.text();
      assert.match(hiddenHtml, /Sedang dalam Tahap Persiapan|segera hadir/i);

      // Modul 1 gratis tanpa auth, Modul 2 & Bonus wajib terautentikasi
      const dlFree = await fetch(`${BASE_URL}/api/excel/download?file=modul-1-data-cleaning.xlsx`);
      assert.equal(dlFree.status, 200);
      const dlLocked = await fetch(`${BASE_URL}/api/excel/download?file=modul-2-rumus-pencarian.xlsx`);
      assert.equal(dlLocked.status, 401);

      // Admin login & aktifkan Kursus Excel + buat akses manual peserta
      const adminRes = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPass }),
      });
      assert.equal(adminRes.status, 200);
      const adminCookie = adminRes.headers.get("set-cookie")?.split(";")[0] || "";

      const toggleOn = await fetch(`${BASE_URL}/api/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ enableExcelCourse: true }),
      });
      assert.equal(toggleOn.status, 200);

      // Sekarang halaman /kursus-excel aktif untuk umum dengan harga Rp49.999 & CTA WA 0812-9128-4040
      const publicSalesRes = await fetch(`${BASE_URL}/kursus-excel`);
      assert.equal(publicSalesRes.status, 200);
      const salesHtml = await publicSalesRes.text();
      assert.match(salesHtml, /Siap menghadapi tes Excel masuk kerja/);
      assert.match(salesHtml, /49\.999/);
      assert.match(salesHtml, /Video Pendamping/);
      assert.match(salesHtml, /Halo Admin, saya mau daftar Kursus Excel Rp49\.999|wa\.me/);

      // Halaman /daftar memiliki dropdown TOEFL (Rp89.999) dan Kursus Excel (Rp49.999), serta POST /api/enrollments memakai tarif Rp49.999
      const daftarRes = await fetch(`${BASE_URL}/daftar`);
      assert.equal(daftarRes.status, 200);
      const daftarHtml = await daftarRes.text();
      assert.match(daftarHtml, /89\.999/);
      assert.match(daftarHtml, /49\.999/);

      const publicExcelOrder = await fetch(`${BASE_URL}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: "EXCEL_COURSE",
          applicantName: "Budi Excel",
          applicantEmail: "budi.excel.daftar@example.test",
          applicantPhone: "081234567899",
          applicantRole: "Pencari Kerja",
          antiJokiAgreed: true,
          privacyAgreed: true,
        }),
      });
      assert.equal(publicExcelOrder.status, 201);
      const publicExcelJson = await publicExcelOrder.json();
      assert.equal(publicExcelJson.enrollment.amountDue, 49999);
      assert.ok(publicExcelJson.enrollment.registrationCode.startsWith("EXL-"));

      const manualEnroll = await fetch(`${BASE_URL}/api/excel/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          applicantName: "Sinta Kusuma",
          applicantEmail: "sinta.excel@example.test",
          applicantPhone: "081291284040",
          applicantRole: "Pencari Kerja",
        }),
      });
      assert.equal(manualEnroll.status, 201);
      const enrollJson = await manualEnroll.json();
      const exCode = enrollJson.enrollment.registrationCode as string;
      const exToken = enrollJson.lookupToken as string;
      assert.ok(exCode.startsWith("EXL-"));

      // Unduh modul 2 dan bonus memakai token peserta
      const dlMod2 = await fetch(
        `${BASE_URL}/api/excel/download?file=modul-2-rumus-pencarian.xlsx&code=${encodeURIComponent(exCode)}&token=${encodeURIComponent(exToken)}`
      );
      assert.equal(dlMod2.status, 200);
      const dlBonus = await fetch(
        `${BASE_URL}/api/excel/download?file=bonus-template-siap-pakai.xlsx&code=${encodeURIComponent(exCode)}&token=${encodeURIComponent(exToken)}`
      );
      assert.equal(dlBonus.status, 200);

      // Siapkan 5 buffer jawaban .xlsx yang lulus
      const dataDir = path.join(process.cwd(), "data", "excel-course");
      const solvedBuffers: Record<number, Buffer> = {};
      const loadForTest = async (fileName: string) => {
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.load(fs.readFileSync(path.join(dataDir, fileName)) as unknown as Parameters<ExcelJS.Workbook["xlsx"]["load"]>[0]);
        wb.created = new Date();
        wb.modified = new Date();
        return wb;
      };

      // M1
      {
        const wb = await loadForTest("modul-1-data-cleaning.xlsx");
        const ws = wb.getWorksheet("Data")!;
        for (const r of [35, 36]) {
          for (let c = 1; c <= 7; c++) ws.getRow(r).getCell(c).value = null;
        }
        for (let r = 5; r <= 34; r++) {
          ws.getCell(`H${r}`).value = { formula: `PROPER(B${r})`, result: "Dewi Anggraini" };
          ws.getCell(`I${r}`).value = { formula: `DATE(RIGHT(G${r},4),MID(G${r},4,2),LEFT(G${r},2))`, result: new Date(2025, 11, 5) };
          ws.getCell(`J${r}`).value = { formula: `LEFT(B${r},FIND(" ",B${r})-1)`, result: "Dewi" };
          ws.getCell(`K${r}`).value = { formula: `MID(B${r},FIND(" ",B${r})+1,50)`, result: "Anggraini" };
          ws.getCell(`L${r}`).dataValidation = { type: "list", formulae: ['"Admin,HR,Finance,Operasional,Marketing"'] };
        }
        ws.addConditionalFormatting({
          ref: "F5:F34",
          rules: [
            { type: "cellIs", operator: "greaterThan", priority: 1, formulae: [9000000], style: {} },
            { type: "cellIs", operator: "lessThan", priority: 2, formulae: [5500000], style: {} },
          ],
        });
        solvedBuffers[1] = Buffer.from(await wb.xlsx.writeBuffer());
      }

      // M2
      {
        const wb = await loadForTest("modul-2-rumus-pencarian.xlsx");
        const tx = wb.getWorksheet("Transaksi")!;
        tx.getCell("E5").value = { formula: 'IFNA(VLOOKUP(B5,\'Master Produk\'!$A$5:$C$12,2,FALSE),"Kode tidak ditemukan")', result: "Buku Catatan" };
        tx.getCell("F5").value = { formula: 'VLOOKUP(B5,\'Master Produk\'!$A$5:$C$12,3,FALSE)', result: 84500 };
        tx.getCell("G5").value = { formula: "C5*F5", result: 1183000 };
        tx.getCell("H5").value = { formula: 'IFS(G5>=1000000,"Besar",G5>=500000,"Sedang",TRUE,"Kecil")', result: "Besar" };
        tx.getCell("I5").value = { formula: 'XLOOKUP(B5,\'Master Produk\'!$A$5:$A$12,\'Master Produk\'!$B$5:$B$12)', result: "Buku Catatan" };
        solvedBuffers[2] = Buffer.from(await wb.xlsx.writeBuffer());
      }

      // M3
      {
        const wb = await loadForTest("modul-3-agregasi-laporan.xlsx");
        const ws = wb.getWorksheet("Data")!;
        ws.getCell("H5").value = { formula: 'LEFT(B5,1)&MID(B5,FIND(" ",B5)+1,1)', result: "AP" };
        ws.getCell("I5").value = { formula: 'DATEDIF(G5,TODAY(),"Y")', result: 1 };
        ws.getCell("J5").value = { formula: "TRIM(B5)", result: "Andi Pratama" };
        ws.getCell("K5").value = { formula: 'SUMIF($C$5:$C$44,"Admin",$E$5:$E$44)', result: 10000000 };
        ws.getCell("K6").value = { formula: 'COUNTIF($C$5:$C$44,"Admin")', result: 8 };
        ws.getCell("K7").value = { formula: 'AVERAGEIFS($F$5:$F$44,$C$5:$C$44,"Finance",$D$5:$D$44,"Jakarta")', result: 900000 };
        ws.getCell("K8").value = { formula: 'SUMIFS($E$5:$E$44,$E$5:$E$44,">8000000")', result: 50000000 };
        solvedBuffers[3] = Buffer.from(await wb.xlsx.writeBuffer());
      }

      // M4
      {
        const wb = await loadForTest("modul-4-pivottable-dashboard.xlsx");
        wb.addWorksheet("Dashboard");
        const zip = await JSZip.loadAsync(await wb.xlsx.writeBuffer());
        zip.file("xl/tables/table1.xml", '<table id="1" name="Tabel1" ref="A4:F304"><tableColumns count="1"><tableColumn id="1" name="Tanggal"/></tableColumns></table>');
        zip.file("xl/pivotTables/pivotTable1.xml", '<pivotTableDefinition name="Pivot1"/>');
        zip.file("xl/pivotTables/pivotTable2.xml", '<pivotTableDefinition name="Pivot2"><dataField showDataAs="percentOfTotal"/></pivotTableDefinition>');
        zip.file("xl/slicers/slicer1.xml", '<slicers><slicer name="Kota"/></slicers>');
        zip.file("xl/charts/chart1.xml", "<c:chartSpace/>");
        solvedBuffers[4] = await zip.generateAsync({ type: "nodebuffer" });
      }

      // M5
      {
        const wb = await loadForTest("modul-5-studi-kasus-tes-kerja.xlsx");
        const gaji = wb.getWorksheet("Kasus Gaji")!;
        const stok = wb.getWorksheet("Kasus Stok")!;
        gaji.getCell("G5").value = { formula: "E5*25000", result: 475000 };
        gaji.getCell("H5").value = { formula: "F5*100000", result: 300000 };
        gaji.getCell("I5").value = { formula: "D5+G5-H5", result: 6225057 };
        gaji.getCell("J5").value = { formula: 'IF(E5=22,"Lembur Layak","-")', result: "-" };
        gaji.getCell("K5").value = { formula: 'SUMIF($C$5:$C$24,"Admin",$I$5:$I$24)', result: 12000000 };
        gaji.getCell("K6").value = { formula: "AVERAGE($I$5:$I$24)", result: 6500000 };
        stok.getCell("E5").value = { formula: 'IF(C5<D5,"Reorder","Aman")', result: "Aman" };
        stok.getCell("F5").value = { formula: 'COUNTIF($E$5:$E$19,"Reorder")', result: 4 };
        stok.addConditionalFormatting({
          ref: "A5:E19",
          rules: [{ type: "expression", priority: 1, formulae: ['$E5="Reorder"'], style: {} }],
        });
        solvedBuffers[5] = Buffer.from(await wb.xlsx.writeBuffer());
      }

      // Submit kelima modul via multipart/form-data
      for (const modNum of [1, 2, 3, 4, 5]) {
        const fd = new FormData();
        fd.append("moduleNumber", String(modNum));
        fd.append("enrollmentCode", exCode);
        fd.append("accessToken", exToken);
        fd.append(
          "file",
          new Blob([new Uint8Array(solvedBuffers[modNum])], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          }),
          `modul-${modNum}-jawaban.xlsx`
        );
        const subRes = await fetch(`${BASE_URL}/api/excel/submit`, {
          method: "POST",
          body: fd,
        });
        assert.equal(subRes.status, 200);
        const subJson = await subRes.json();
        assert.deepEqual(
          subJson.result.tasks.filter((t: { ok: boolean }) => !t.ok),
          []
        );
        assert.equal(subJson.result.passed, true);
        if (modNum < 5) {
          assert.equal(subJson.allModulesPassed, false);
        } else {
          assert.equal(subJson.allModulesPassed, true);
          assert.equal(subJson.requiresTestimonial, true);
        }
      }

      // Klaim sertifikat sebelum mengisi testimoni wajib ditolak 409
      const claimBeforeReview = await fetch(`${BASE_URL}/api/excel/certificate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentCode: exCode, accessToken: exToken }),
      });
      assert.equal(claimBeforeReview.status, 409);

      // Isi testimoni 1-5 bintang -> otomatis terbit sertifikat PDF
      const reviewRes = await fetch(`${BASE_URL}/api/excel/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentCode: exCode,
          accessToken: exToken,
          rating: 5,
          comment: "Studi kasus payroll dan PivotTable sangat membantu persiapan tes Excel kerja!",
        }),
      });
      assert.equal(reviewRes.status, 201);
      const reviewJson = await reviewRes.json();
      const certCode = reviewJson.certificate.certificateCode as string;
      assert.match(certCode, /^EXCEL-\d{4}-[0-9A-F]{32}$/);

      // Verifikasi sertifikat 1-kode berhasil
      const verifyCertRes = await fetch(
        `${BASE_URL}/api/excel/certificate?code=${encodeURIComponent(certCode)}`
      );
      assert.equal(verifyCertRes.status, 200);
      const verifyCertJson = await verifyCertRes.json();
      assert.equal(verifyCertJson.verified, true);
      assert.equal(verifyCertJson.certificate.participantName, "Sinta Kusuma");

      // Admin menyetujui testimoni Excel -> muncul di GET /api/excel/testimonials publik
      const approveExcelRev = await fetch(`${BASE_URL}/api/excel/testimonials`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ id: reviewJson.testimonial.id, isApproved: true }),
      });
      assert.equal(approveExcelRev.status, 200);

      const pubReviews = await fetch(`${BASE_URL}/api/excel/testimonials`);
      assert.equal(pubReviews.status, 200);
      const pubReviewsJson = await pubReviews.json();
      assert.equal(pubReviewsJson.totalCount, 1);

      // Ketika enableExcelCourse=true, /kategori menampilkan keduanya (/toefl dan /kursus-excel)
      const kategoriActiveRes = await fetch(`${BASE_URL}/kategori`);
      assert.equal(kategoriActiveRes.status, 200);
      const kategoriActiveHtml = await kategoriActiveRes.text();
      assert.ok(kategoriActiveHtml.includes('href="/toefl"'));
      assert.ok(kategoriActiveHtml.includes('href="/kursus-excel"'));

      // Kembalikan toggle enableExcelCourse: false untuk konsistensi default
      await fetch(`${BASE_URL}/api/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ enableExcelCourse: false }),
      });

      // Ketika enableExcelCourse=false, /kategori menyembunyikan /kursus-excel bagi publik
      const kategoriHiddenRes = await fetch(`${BASE_URL}/kategori`);
      assert.equal(kategoriHiddenRes.status, 200);
      const kategoriHiddenHtml = await kategoriHiddenRes.text();
      assert.ok(kategoriHiddenHtml.includes('href="/toefl"'));
      assert.equal(kategoriHiddenHtml.includes('href="/kursus-excel"'), false);

      const cekSertifRes = await fetch(`${BASE_URL}/cek-sertifikat`);
      assert.equal(cekSertifRes.status, 200);
      const cekSertifHtml = await cekSertifRes.text();
      assert.match(cekSertifHtml, /Cek Keaslian Sertifikat/);

      const toeflUnifiedRes = await fetch(`${BASE_URL}/toefl`);
      assert.equal(toeflUnifiedRes.status, 200);
      const toeflUnifiedHtml = await toeflUnifiedRes.text();
      assert.match(toeflUnifiedHtml, /E-Book Panduan Belajar 5 Bab/);

      const materiRedirectRes = await fetch(`${BASE_URL}/toefl/materi`, {
        redirect: "manual",
      });
      assert.ok(materiRedirectRes.status === 307 || materiRedirectRes.status === 308);
      assert.match(materiRedirectRes.headers.get("location") || "", /\/toefl\?tab=ebook/);
  });

  it("Admin mengaktifkan promo tema & diskon 10/20/30 (.999) dan memotong tagihan server-side secara otomatis", async () => {
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    assert.equal(aLogin.status, 200);
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    // Diskon di luar 0/10/20/30 harus ditolak 400
    const badDiscountRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ promoDiscountPct: 15, promoTheme: "Invalid" }),
    });
    assert.equal(badDiscountRes.status, 400);

    // Aktifkan Promo Natal -20% untuk ALL (TOEFL + Excel)
    const enablePromoRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        enableToefl: true,
        enableExcelCourse: true,
        promoDiscountPct: 20,
        promoTheme: "Natal",
        promoTarget: "ALL",
      }),
    });
    assert.equal(enablePromoRes.status, 200);

    // Halaman publik /kursus-excel & /daftar menampilkan tema promo & harga .999 terpotong
    const excelPageRes = await fetch(`${BASE_URL}/kursus-excel`);
    assert.equal(excelPageRes.status, 200);
    const excelHtml = await excelPageRes.text();
    assert.match(excelHtml, /Natal/);
    assert.match(excelHtml, /39\.999/);
    assert.match(excelHtml, /49\.999/);

    const createdIds: string[] = [];

    // Pendaftaran TOEFL dikenakan Rp 71.999 otomatis
    const regToeflRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "TOEFL_PREDICTION",
        preferredMode: "FULL_SELF_STUDY",
        applicantName: "Promo Toefl Uji",
        applicantEmail: "promo.toefl@example.test",
        applicantPhone: "081234500001",
        applicantRole: "Mahasiswa",
        antiJokiAgreed: true,
        privacyAgreed: true,
        paymentMethod: "TRANSFER",
      }),
    });
    assert.equal(regToeflRes.status, 201);
    const regToeflJson = await regToeflRes.json();
    assert.equal(regToeflJson.enrollment.amountDue, 71999);
    assert.equal(regToeflJson.enrollment.promoThemeApplied, "Natal");
    assert.equal(regToeflJson.enrollment.promoDiscountPctApplied, 20);
    createdIds.push(regToeflJson.enrollment.id);

    // Pendaftaran Excel via Admin manual /api/excel/enroll juga otomatis Rp 39.999
    const regExcelRes = await fetch(`${BASE_URL}/api/excel/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        applicantName: "Promo Excel Uji",
        applicantEmail: "promo.excel@example.test",
        applicantPhone: "081234500002",
        applicantRole: "Fresh Graduate",
      }),
    });
    assert.equal(regExcelRes.status, 201);
    const regExcelJson = await regExcelRes.json();
    assert.equal(regExcelJson.enrollment.amountDue, 39999);
    assert.equal(regExcelJson.enrollment.promoThemeApplied, "Natal");
    assert.equal(regExcelJson.enrollment.promoDiscountPctApplied, 20);
    createdIds.push(regExcelJson.enrollment.id);

    // Ubah ke EXCEL_COURSE -30% -> TOEFL kembali normal 89.999, Excel jadi 34.999
    const excelOnlyRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        promoDiscountPct: 30,
        promoTheme: "Tahun Baru",
        promoTarget: "EXCEL_COURSE",
      }),
    });
    assert.equal(excelOnlyRes.status, 200);

    const regToeflNormalRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "TOEFL_PREDICTION",
        preferredMode: "FULL_SELF_STUDY",
        applicantName: "Promo Toefl Normal",
        applicantEmail: "promo.toeflnormal@example.test",
        applicantPhone: "081234500003",
        applicantRole: "Umum",
        antiJokiAgreed: true,
        privacyAgreed: true,
        paymentMethod: "TRANSFER",
      }),
    });
    assert.equal(regToeflNormalRes.status, 201);
    const regToeflNormalJson = await regToeflNormalRes.json();
    assert.equal(regToeflNormalJson.enrollment.amountDue, 89999);
    assert.equal(regToeflNormalJson.enrollment.promoDiscountPctApplied, 0);
    createdIds.push(regToeflNormalJson.enrollment.id);

    const regExcel30Res = await fetch(`${BASE_URL}/api/excel/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        applicantName: "Promo Excel 30",
        applicantEmail: "promo.excel30@example.test",
        applicantPhone: "081234500004",
        applicantRole: "Umum",
      }),
    });
    assert.equal(regExcel30Res.status, 201);
    const regExcel30Json = await regExcel30Res.json();
    assert.equal(regExcel30Json.enrollment.amountDue, 34999);
    assert.equal(regExcel30Json.enrollment.promoThemeApplied, "Tahun Baru");
    assert.equal(regExcel30Json.enrollment.promoDiscountPctApplied, 30);
    createdIds.push(regExcel30Json.enrollment.id);

    // Cleanup records & reset setting ke default
    await prisma.enrollment.deleteMany({ where: { id: { in: createdIds } } });
    await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        promoDiscountPct: 0,
        promoTheme: "",
        promoTarget: "ALL",
        enableExcelCourse: false,
      }),
    });
  });

  it("Pembuatan Website: terpisah dari Sistem IT & LMS, toggle enableWebsiteService default OFF & showcase template saat aktif", async () => {
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    assert.equal(aLogin.status, 200);
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    // Saat enableWebsiteService = false, publik melihat status pemeliharaan/pengembangan
    const pubOffRes = await fetch(`${BASE_URL}/pembuatan-website`);
    assert.equal(pubOffRes.status, 200);
    const pubOffHtml = await pubOffRes.text();
    assert.match(pubOffHtml, /Dalam Pengembangan/i);
    assert.equal(pubOffHtml.includes("Landing Page Promosi"), false);

    // Admin tetap bisa preview saat OFF
    const adminPreviewRes = await fetch(`${BASE_URL}/pembuatan-website`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(adminPreviewRes.status, 200);
    const adminPreviewHtml = await adminPreviewRes.text();
    assert.match(adminPreviewHtml, /Mode Preview Admin/);
    assert.match(adminPreviewHtml, /Landing Page Promosi/);

    // Aktifkan Pembuatan Website & periksa pemisahan menu di /pembuatan-website serta /kategori
    const enableRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        enableWebsiteService: true,
        enableWebSolutions: true,
        enableLmsServices: true,
      }),
    });
    assert.equal(enableRes.status, 200);

    const pubOnRes = await fetch(`${BASE_URL}/pembuatan-website`);
    assert.equal(pubOnRes.status, 200);
    const pubOnHtml = await pubOnRes.text();
    assert.match(pubOnHtml, /Landing Page Promosi/);
    assert.match(pubOnHtml, /Company Profile/);
    assert.match(pubOnHtml, /Hubungi admin untuk penawaran/);
    assert.match(pubOnHtml, /digilearn\.id/);
    assert.equal(pubOnHtml.includes("dribbble.com"), false);

    const kategoriRes = await fetch(`${BASE_URL}/kategori`);
    assert.equal(kategoriRes.status, 200);
    const kategoriHtml = await kategoriRes.text();
    assert.ok(kategoriHtml.includes('href="/pembuatan-website"'));
    assert.ok(kategoriHtml.includes('href="/solusi-it"'));
    assert.ok(kategoriHtml.includes('href="/lms"'));

    // Kembalikan flag ke default OFF
    await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        enableWebsiteService: false,
      }),
    });
  });
});
