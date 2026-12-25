import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  DEV_SESSION_COOKIE_NAME,
  HOST_SESSION_COOKIE_NAME,
  decryptAdminToken,
  encryptAdminToken,
  generateLookupToken,
  getAuthSecret,
  getSessionCookieConfig,
  hashLookupToken,
  signSessionToken,
  verifyLookupToken,
  verifySessionToken,
} from "../src/lib/auth";
import {
  checkRateLimit,
  checkRateLimitAsync,
  getClientIp,
  hashRateLimitKeyPart,
  resetRateLimitsForTests,
  setRateLimitBackendForTests,
} from "../src/lib/rate-limit";
import {
  toPublicCourseDto,
  toPublicEnrollmentDto,
  toPublicToeflVerificationDto,
} from "../src/lib/dto";
import {
  computeToeflSectionScore,
  computeToeflTotalScore,
} from "../src/lib/constants";
import {
  getExamPackById,
  toPublicExamQuestions,
} from "../src/lib/toefl-exams";
import { getRatingLabel, maskTestimonialName } from "../src/lib/testimonials";
import {
  computeDiscounted999Price,
  formatPromoBadgeLabel,
  getServicePromoPricing,
  resolvePromoConfig,
} from "../src/lib/promo";
import {
  VALID_INSTITUTION_PAYMENT_STATUSES,
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseEnum,
  parseIntInRange,
  parseOptionalHttpUrl,
  parseStrictBoolean,
} from "../src/lib/validation";

describe("Auth & Session Security", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET =
      "test-secret-key-with-more-than-32-characters-123456";
    delete process.env.COOKIE_SECURE;
    process.env.TRUST_PROXY = "false";
  });

  it("menolak AUTH_SECRET kosong, terlalu pendek, berulang, atau placeholder", () => {
    process.env.AUTH_SECRET = "";
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "too-short";
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "educore-dev-secret-change-in-production-2026";
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "a".repeat(40);
    assert.throws(() => getAuthSecret());

    process.env.AUTH_SECRET = "my-changeme-placeholder-secret-value-1234";
    assert.throws(() => getAuthSecret());
  });

  it("memverifikasi token HMAC valid dan menolak signature palsu, iat/exp invalid, atau role palsu", () => {
    const token = signSessionToken({
      userId: "u1",
      email: "user@example.test",
      role: "ADMIN",
    });

    const verified = verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.userId, "u1");
    assert.equal(verified.role, "ADMIN");
    assert.ok(typeof verified.iat === "number" && verified.iat > 0);
    assert.ok(verified.exp > verified.iat);

    const tampered = `${token.slice(0, -2)}xx`;
    assert.equal(verifySessionToken(tampered), null);

    const expiredToken = signSessionToken(
      { userId: "u1", email: "user@example.test", role: "STUDENT" },
      -1000
    );
    assert.equal(verifySessionToken(expiredToken), null);

    // Payload tanpa iat harus ditolak
    const crypto = require("node:crypto") as typeof import("node:crypto");
    const badData = Buffer.from(
      JSON.stringify({
        userId: "u1",
        email: "user@example.test",
        role: "ADMIN",
        exp: Date.now() + 60_000,
      })
    ).toString("base64url");
    const badSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(badData)
      .digest("base64url");
    assert.equal(verifySessionToken(`${badData}.${badSig}`), null);
  });

  it("hanya memakai prefix __Host- ketika HTTPS/Secure aktif dengan Path=/", () => {
    const httpReq = new Request("http://127.0.0.1:3000/api/auth/login");
    const httpCfg = getSessionCookieConfig(httpReq);
    assert.equal(httpCfg.name, DEV_SESSION_COOKIE_NAME);
    assert.equal(httpCfg.options.secure, false);
    assert.equal(httpCfg.options.httpOnly, true);
    assert.equal(httpCfg.options.path, "/");

    const httpsReq = new Request("https://portal.example.com/api/auth/login");
    const httpsCfg = getSessionCookieConfig(httpsReq);
    assert.equal(httpsCfg.name, HOST_SESSION_COOKIE_NAME);
    assert.equal(httpsCfg.options.secure, true);
    assert.equal(httpsCfg.options.httpOnly, true);
    assert.equal(httpsCfg.options.path, "/");

    process.env.TRUST_PROXY = "true";
    const proxiedReq = new Request("http://127.0.0.1:3000/api/auth/login", {
      headers: { "x-forwarded-proto": "https" },
    });
    const proxiedCfg = getSessionCookieConfig(proxiedReq);
    assert.equal(proxiedCfg.name, HOST_SESSION_COOKIE_NAME);
    assert.equal(proxiedCfg.options.secure, true);
  });

  it("memverifikasi lookup token kriptografis secara constant-time", () => {
    const raw = generateLookupToken();
    const hashed = hashLookupToken(raw);
    assert.ok(raw.length >= 32);
    assert.equal(verifyLookupToken(raw, hashed), true);
    assert.equal(verifyLookupToken("wrong-token", hashed), false);
    assert.equal(verifyLookupToken(raw, null), false);

    const enc = encryptAdminToken(raw);
    assert.notEqual(enc, raw);
    assert.equal(decryptAdminToken(enc), raw);
    assert.equal(decryptAdminToken(`${enc.slice(0, -2)}zz`), null);
    assert.equal(decryptAdminToken(null), null);
  });
});

describe("Rate Limiting, Trusted Proxy & Input Validation", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
    setRateLimitBackendForTests(null);
    process.env.TRUST_PROXY = "false";
    delete process.env.TRUSTED_PROXY_IPS;
  });

  it("membatasi permintaan setelah melewati batas dalam window waktu dan menghash identifier sensitif", async () => {
    for (let i = 0; i < 3; i++) {
      assert.equal(checkRateLimit("k1", 3, 60_000).allowed, true);
    }
    const blocked = checkRateLimit("k1", 3, 60_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);

    const hashedEmail = hashRateLimitKeyPart("SensitiveUser@Example.test");
    assert.equal(hashedEmail.includes("sensitiveuser"), false);
    assert.equal(hashedEmail.length, 24);

    // Uji abstraction backend (mock Redis-like backend)
    let calls = 0;
    setRateLimitBackendForTests({
      name: "redis",
      async consume() {
        calls += 1;
        return { allowed: true, remaining: 5, retryAfterSeconds: 60 };
      },
    });
    const asyncRes = await checkRateLimitAsync("k-async", 6, 60_000);
    assert.equal(calls, 1);
    assert.equal(asyncRes.remaining, 5);
  });

  it("mengabaikan X-Forwarded-For palsu saat TRUST_PROXY=false dan mem-parsing right-to-left saat TRUST_PROXY=true", () => {
    process.env.TRUST_PROXY = "false";
    const spoofedReq = new Request("http://localhost:3000/api/auth/login", {
      headers: {
        "x-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
      },
    });
    assert.equal(getClientIp(spoofedReq), "untrusted-proxy-direct");

    process.env.TRUST_PROXY = "true";
    process.env.TRUSTED_PROXY_IPS = "127.0.0.1,172.16.0.0/12";
    const proxiedReq = new Request("http://localhost:3000/api/auth/login", {
      headers: {
        // Kiri (1.2.3.4) bisa dipalsukan client, kanan adalah hop nyata dari reverse proxy
        "x-forwarded-for": "1.2.3.4, 203.0.113.42, 172.18.0.5",
      },
    });
    assert.equal(getClientIp(proxiedReq), "203.0.113.42");
  });

  it("memvalidasi email, telepon Indonesia, strict boolean, integer, enum, URL, dan whitelist field", () => {
    assert.equal(isValidEmail("peserta@example.test"), true);
    assert.equal(isValidEmail("bukan-email"), false);
    assert.equal(normalizePhone("0812-3456-7890"), "6281234567890");
    assert.equal(normalizePhone("123"), null);
    assert.equal(cleanText("  Halo  ", 10), "Halo");
    assert.equal(cleanText("terlalu panjang", 5), null);

    assert.equal(parseStrictBoolean(true, "flag").ok, true);
    assert.equal(parseStrictBoolean("false", "flag").ok, false);
    assert.equal(parseStrictBoolean(1, "flag").ok, false);

    assert.equal(parseIntInRange(10, 0, 100, "n").ok, true);
    assert.equal(parseIntInRange(10.5, 0, 100, "n").ok, false);
    assert.equal(parseIntInRange("10", 0, 100, "n").ok, false);

    assert.equal(
      parseEnum("VERIFIED", VALID_INSTITUTION_PAYMENT_STATUSES, "paymentStatus").ok,
      true
    );
    assert.equal(
      parseEnum("HACKED", VALID_INSTITUTION_PAYMENT_STATUSES, "paymentStatus").ok,
      false
    );

    assert.equal(
      parseOptionalHttpUrl("https://meet.example.com/abc", 200, "liveLink").ok,
      true
    );
    assert.equal(
      parseOptionalHttpUrl("javascript:alert(1)", 200, "liveLink").ok,
      false
    );

    assert.equal(
      assertAllowedKeys({ a: 1 }, new Set(["a", "b"])).ok,
      true
    );
    assert.equal(
      assertAllowedKeys({ a: 1, amountDue: 0 }, new Set(["a", "b"])).ok,
      false
    );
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
      certificateCode: "TOEFL-SIM-2026-0123456789ABCDEF0123456789ABCDEF",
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
    assert.equal(dto.participantName, "Bima Santoso");
    assert.equal(dto.participantNameMasked, "B*** S****");
  });

  it("mengonversi skor TOEFL ITP 50/40/50 dan menghapus answerIndex dari soal publik", () => {
    assert.equal(computeToeflSectionScore(0, 50, "LISTENING"), 31);
    assert.equal(computeToeflSectionScore(50, 50, "LISTENING"), 68);
    assert.equal(computeToeflSectionScore(40, 40, "STRUCTURE"), 68);
    assert.equal(computeToeflSectionScore(50, 50, "READING"), 67);
    assert.equal(computeToeflTotalScore(68, 68, 67), 677);
    assert.equal(computeToeflTotalScore(31, 31, 31), 310);

    const quickPack = getExamPackById("quick-sim");
    assert.ok(quickPack);
    const pubQs = toPublicExamQuestions(quickPack);
    assert.ok(pubQs.length > 0);
    assert.equal(pubQs.some((q) => "answerIndex" in q), false);
  });

  it("menyamarkan nama peserta testimoni dan memberi label rating 1-5", () => {
    assert.equal(maskTestimonialName("Ahmad Rahman"), "Ahmad R.");
    assert.equal(maskTestimonialName("Siti Nurhaliza Putri"), "Siti N. P.");
    assert.equal(maskTestimonialName("Budi"), "Bu**");
    assert.equal(getRatingLabel(5), "Sangat Puas");
    assert.equal(getRatingLabel(1), "Perlu Perbaikan");
  });

  it("menghitung diskon promo otomatis berakhiran .999 dan memfilter target program", () => {
    // TOEFL Rp 89.999 -> 80.999 / 71.999 / 62.999
    assert.equal(computeDiscounted999Price(89999, 0), 89999);
    assert.equal(computeDiscounted999Price(89999, 10), 80999);
    assert.equal(computeDiscounted999Price(89999, 20), 71999);
    assert.equal(computeDiscounted999Price(89999, 30), 62999);

    // Kursus Excel Rp 49.999 -> 44.999 / 39.999 / 34.999
    assert.equal(computeDiscounted999Price(49999, 10), 44999);
    assert.equal(computeDiscounted999Price(49999, 20), 39999);
    assert.equal(computeDiscounted999Price(49999, 30), 34999);

    const promoExcelOnly = resolvePromoConfig({
      promoDiscountPct: 20,
      promoTheme: "Natal",
      promoTarget: "EXCEL_COURSE",
    });
    assert.equal(promoExcelOnly.isActive, true);
    assert.equal(
      formatPromoBadgeLabel(promoExcelOnly.theme, promoExcelOnly.discountPct),
      "Promo Natal · Diskon 20%"
    );

    const excelResult = getServicePromoPricing("EXCEL_COURSE", 49999, promoExcelOnly);
    assert.equal(excelResult.hasPromo, true);
    assert.equal(excelResult.finalPrice, 39999);

    const toeflResult = getServicePromoPricing("TOEFL_PREDICTION", 89999, promoExcelOnly);
    assert.equal(toeflResult.hasPromo, false);
    assert.equal(toeflResult.finalPrice, 89999);

    const promoOff = resolvePromoConfig({
      promoDiscountPct: 0,
      promoTheme: "Natal",
      promoTarget: "ALL",
    });
    assert.equal(promoOff.isActive, false);
    assert.equal(
      getServicePromoPricing("TOEFL_PREDICTION", 89999, promoOff).finalPrice,
      89999
    );
  });
});
