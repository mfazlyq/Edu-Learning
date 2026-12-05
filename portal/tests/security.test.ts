import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  generateLookupToken,
  getAuthSecret,
  hashLookupToken,
  signSessionToken,
  verifyLookupToken,
  verifySessionToken,
} from "../src/lib/auth";
import { checkRateLimit, resetRateLimitsForTests } from "../src/lib/rate-limit";
import {
  toPublicCourseDto,
  toPublicEnrollmentDto,
  toPublicToeflVerificationDto,
} from "../src/lib/dto";
import { cleanText, isValidEmail, normalizePhone } from "../src/lib/validation";

describe("Auth & Session Security", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET =
      "test-secret-key-with-more-than-32-characters-123456";
  });

  it("menolak AUTH_SECRET kosong atau terlalu pendek atau placeholder", () => {
    process.env.AUTH_SECRET = "";
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "too-short";
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "educore-dev-secret-change-in-production-2026";
    assert.throws(() => getAuthSecret());
  });

  it("memverifikasi token HMAC valid dan menolak signature palsu atau kedaluwarsa", () => {
    const token = signSessionToken({
      userId: "u1",
      email: "user@example.test",
      role: "ADMIN",
    });

    const verified = verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.userId, "u1");
    assert.equal(verified.role, "ADMIN");

    const tampered = `${token.slice(0, -2)}xx`;
    assert.equal(verifySessionToken(tampered), null);

    const expiredToken = signSessionToken(
      { userId: "u1", email: "user@example.test", role: "STUDENT" },
      -1000
    );
    assert.equal(verifySessionToken(expiredToken), null);
  });

  it("memverifikasi lookup token kriptografis secara constant-time", () => {
    const raw = generateLookupToken();
    const hashed = hashLookupToken(raw);
    assert.ok(raw.length >= 32);
    assert.equal(verifyLookupToken(raw, hashed), true);
    assert.equal(verifyLookupToken("wrong-token", hashed), false);
    assert.equal(verifyLookupToken(raw, null), false);
  });
});

describe("Rate Limiting & Input Validation", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it("membatasi permintaan setelah melewati batas dalam window waktu", () => {
    for (let i = 0; i < 3; i++) {
      assert.equal(checkRateLimit("k1", 3, 60_000).allowed, true);
    }
    const blocked = checkRateLimit("k1", 3, 60_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });

  it("memvalidasi email, telepon Indonesia, dan panjang teks", () => {
    assert.equal(isValidEmail("peserta@example.test"), true);
    assert.equal(isValidEmail("bukan-email"), false);
    assert.equal(normalizePhone("0812-3456-7890"), "6281234567890");
    assert.equal(normalizePhone("123"), null);
    assert.equal(cleanText("  Halo  ", 10), "Halo");
    assert.equal(cleanText("terlalu panjang", 5), null);
  });
});

describe("DTO Privacy & Non-ETS Enforcement", () => {
  it("menghapus email pengajar dari DTO publik kursus", () => {
    const dto = toPublicCourseDto({
      id: "c1",
      slug: "mtk",
      title: "Matematika",
      category: "Matematika",
      audience: "Siswa",
      description: "Desc",
      syllabus: "[]",
      learningMode: "MIX_TATAP_MAYA",
      priceSingle: 100000,
      pricePackage: 300000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      scheduleNote: "Senin",
      moodleCourseId: 6,
      instructor: { id: "i1", name: "Pengajar A" },
    });
    assert.equal("email" in (dto.instructor || {}), false);
  });

  it("menyembunyikan link kelas sebelum verified dan menyamarkan kontak", () => {
    const base = {
      id: "e1",
      registrationCode: "EDU-202612-AA11",
      serviceType: "CLASS_SINGLE",
      preferredMode: "MIX_TATAP_MAYA",
      applicantName: "Bima Santoso",
      applicantEmail: "bima.santoso@example.test",
      applicantPhone: "6281234567890",
      applicantRole: "Mahasiswa",
      requestedTopic: null,
      amountDue: 100000,
      paymentMethod: "TRANSFER",
      paymentProofNote: "Rahasia bukti",
      moodleEnrolStatus: "NOT_SYNCED",
      createdAt: new Date(),
      course: {
        id: "c1",
        title: "Akuntansi",
        category: "Akuntansi",
        livePlatform: "Google Meet",
        liveLink: "https://meet.example.test/abc",
        lmsCourseUrl: "https://lms.example.test/course/view.php?id=2",
        moodleCourseId: 2,
        scheduleNote: "Sabtu",
      },
    };

    const pendingDto = toPublicEnrollmentDto({
      ...base,
      paymentStatus: "PENDING_PAYMENT",
    });
    assert.equal(pendingDto.course?.liveLink, null);
    assert.equal(pendingDto.course?.lmsCourseUrl, null);
    assert.equal(pendingDto.applicantEmailMasked, "bi***@example.test");
    assert.equal(pendingDto.applicantPhoneMasked, "6281****890");
    assert.equal("paymentProofNote" in pendingDto, false);

    const verifiedDto = toPublicEnrollmentDto({
      ...base,
      paymentStatus: "VERIFIED",
    });
    assert.equal(verifiedDto.course?.liveLink, "https://meet.example.test/abc");
    assert.equal(
      verifiedDto.course?.lmsCourseUrl,
      "https://lms.example.test/course/view.php?id=2"
    );
  });

  it("menampilkan verifikasi TOEFL secara minimal dan menegaskan bukan skor resmi ETS", () => {
    const dto = toPublicToeflVerificationDto({
      certificateCode: "TOEFL-SIM-2026-ABCD1234",
      participantName: "Bima Santoso",
      listeningScore: 55,
      structureScore: 56,
      readingScore: 57,
      totalScore: 560,
      completedAt: new Date(),
    });
    assert.equal(dto.isOfficialEtsScore, false);
    assert.match(dto.disclaimer, /bukan skor resmi/i);
    assert.equal("participantEmail" in dto, false);
    assert.equal(dto.participantNameMasked, "B*** S****");
  });
});
