import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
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
    `Integration test hanya boleh dijalankan pada database test (DATABASE_URL saat ini tidak mengandung 'test').`
  );
}

const prisma = new PrismaClient();
const TEST_PORT = 3199;
const BASE_URL = process.env.TEST_BASE_URL || `http://127.0.0.1:${TEST_PORT}`;

let serverProc: ChildProcess | null = null;
let adminEmail = "admin.test@educore.local";
let adminPass = "TestAdminPass2026!@#";
let studentEmail = "student.test@educore.local";
let studentPass = "TestStudentPass2026!@#";
let courseId = "";
let createdEnrollmentId = "";
let createdRegCode = "";
let createdLookupToken = "";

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
    // Bersihkan tabel pada DB test saja
    await prisma.moodleSyncLog.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.commissionLedger.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.institutionLead.deleteMany();
    await prisma.lmsPackage.deleteMany();
    await prisma.toeflAttempt.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    await prisma.siteSetting.deleteMany();

    await prisma.siteSetting.create({
      data: { id: "default", businessName: "EduCore Test" },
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
        email: "instructor.test@educore.local",
        passwordHash: await bcrypt.hash(studentPass, 10),
        role: "INSTRUCTOR",
      },
    });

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
          env: { ...process.env },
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

  it("GET /api/health mengembalikan status ok dan database connected", async () => {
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

  it("POST /api/enrollments memvalidasi input, menghitung harga server-side, dan menerbitkan lookupToken", async () => {
    const badRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_PACKAGE",
        courseId,
        applicantName: "Siti",
        applicantEmail: "siti@example.test",
        applicantPhone: "081234567890",
        antiJokiAgreed: false,
        privacyAgreed: true,
      }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_PACKAGE",
        courseId,
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Siti Rahma",
        applicantEmail: "siti.rahma@example.test",
        applicantPhone: "081234567890",
        applicantRole: "Mahasiswa",
        antiJokiAgreed: true,
        privacyAgreed: true,
        amountDue: 1, // upaya manipulasi harga dari client harus diabaikan
        paymentMethod: "TRANSFER",
      }),
    });
    assert.equal(okRes.status, 201);
    const created = await okRes.json();
    assert.equal(created.enrollment.amountDue, 360000);
    assert.equal(created.enrollment.paymentStatus, "PENDING_PAYMENT");
    assert.equal(created.enrollment.course.liveLink, null);
    assert.ok(created.lookupToken);
    createdEnrollmentId = created.enrollment.id;
    createdRegCode = created.enrollment.registrationCode;
    createdLookupToken = created.lookupToken;

    // Duplikasi aktif harus ditolak 409
    const dupRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceType: "CLASS_PACKAGE",
        courseId,
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Siti Rahma",
        applicantEmail: "siti.rahma@example.test",
        applicantPhone: "081234567890",
        applicantRole: "Mahasiswa",
        antiJokiAgreed: true,
        privacyAgreed: true,
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  it("GET /api/enrollments menolak akses tanpa token dan mengembalikan DTO terproteksi dengan token sah", async () => {
    const noToken = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(createdRegCode)}`
    );
    assert.equal(noToken.status, 404);

    const withToken = await fetch(
      `${BASE_URL}/api/enrollments?code=${encodeURIComponent(
        createdRegCode
      )}&token=${encodeURIComponent(createdLookupToken)}`
    );
    assert.equal(withToken.status, 200);
    const body = await withToken.json();
    assert.equal(body.enrollment.applicantEmailMasked, "si***@example.test");
    assert.equal(body.enrollment.course.liveLink, null);
  });

  it("PATCH /api/enrollments/[id] menolak tanpa token dan menerima catatan bukti bayar dengan token sah", async () => {
    const noToken = await fetch(
      `${BASE_URL}/api/enrollments/${createdEnrollmentId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: createdRegCode,
          paymentProofNote: "Transfer palsu",
        }),
      }
    );
    assert.equal(noToken.status, 403);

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

  it("RBAC & Login: Student ditolak di /api/admin/overview, Admin berhasil login dan verifikasi pembayaran", async () => {
    // Login student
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

    // Login admin
    const aLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    assert.equal(aLogin.status, 200);
    const adminCookie = aLogin.headers.get("set-cookie")?.split(";")[0] || "";

    // Admin verifikasi enrollment
    const verifyRes = await fetch(
      `${BASE_URL}/api/enrollments/${createdEnrollmentId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({ paymentStatus: "VERIFIED" }),
      }
    );
    assert.equal(verifyRes.status, 200);
    const verifyData = await verifyRes.json();
    assert.equal(verifyData.enrollment.paymentStatus, "VERIFIED");
    assert.equal(verifyData.moodleSync.status, "PENDING_CONFIG");

    // Setelah VERIFIED, peserta dengan token sah mendapat akses link kelas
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

  it("POST /api/toefl & GET /api/toefl menjaga privasi dan menyertakan disclaimer non-ETS", async () => {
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
    assert.equal(sJson.attempt.isOfficialEtsScore, false);

    const lookup = await fetch(
      `${BASE_URL}/api/toefl?code=${encodeURIComponent(
        sJson.attempt.certificateCode
      )}`
    );
    assert.equal(lookup.status, 200);
    const lJson = await lookup.json();
    assert.equal("participantEmail" in lJson.attempt, false);
    assert.equal(lJson.attempt.isOfficialEtsScore, false);
    assert.match(lJson.attempt.disclaimer, /bukan skor resmi/i);
  });

  it("POST /api/lms memvalidasi format domain dan jumlah pengguna", async () => {
    const invalid = await fetch(`${BASE_URL}/api/lms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institutionName: "SMA Uji",
        institutionType: "Sekolah",
        contactName: "PIC Uji",
        contactEmail: "pic@sekolah.example",
        contactPhone: "081234567890",
        estimatedUsers: 2, // terlalu kecil (< 10)
        serviceModel: "DEMO",
      }),
    });
    assert.equal(invalid.status, 400);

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
  });

  it("POST /api/auth/login menerapkan rate limiting saat percobaan gagal berulang", async () => {
    let hit429 = false;
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
});
