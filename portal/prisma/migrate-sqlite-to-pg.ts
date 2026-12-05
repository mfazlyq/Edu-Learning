/**
 * Migrasi non-destruktif dari SQLite (prisma/dev.db) ke PostgreSQL (DATABASE_URL).
 * Menggunakan node:sqlite bawaan Node.js 22+/24+ dan PrismaClient PostgreSQL.
 * Jalankan dari folder portal/: npx tsx prisma/migrate-sqlite-to-pg.ts
 */
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function toDate(val: unknown): Date | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return new Date(val);
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? null : d;
}

function toBool(val: unknown): boolean {
  return val === 1 || val === true || val === "1" || val === "true";
}

async function migrate() {
  const sqlitePath = path.resolve(process.cwd(), "prisma", "dev.db");
  if (!fs.existsSync(sqlitePath)) {
    console.log("Tidak ditemukan prisma/dev.db; melewati migrasi SQLite.");
    return;
  }

  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const readTable = (name: string): Record<string, unknown>[] => {
    try {
      return sqlite.prepare(`SELECT * FROM "${name}"`).all() as Record<
        string,
        unknown
      >[];
    } catch {
      return [];
    }
  };

  console.log("Memulai migrasi non-destruktif SQLite -> PostgreSQL...");

  const settings = readTable("SiteSetting");
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { id: String(s.id) },
      update: {},
      create: {
        id: String(s.id),
        businessName: String(s.businessName),
        tagline: String(s.tagline),
        whatsappNumber: String(s.whatsappNumber),
        supportEmail: String(s.supportEmail),
        bankName: String(s.bankName),
        bankAccountNumber: String(s.bankAccountNumber),
        bankAccountName: String(s.bankAccountName),
        qrisLabel: String(s.qrisLabel),
        moodleTrademarkNoticeAccepted: toBool(s.moodleTrademarkNoticeAccepted),
        targetLeads: Number(s.targetLeads),
        targetTrials: Number(s.targetTrials),
        targetPaid: Number(s.targetPaid),
        targetDemos: Number(s.targetDemos),
        defaultReferralCommissionPct: Number(s.defaultReferralCommissionPct),
      },
    });
  }

  const users = readTable("User");
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: String(u.id) },
      update: {},
      create: {
        id: String(u.id),
        name: String(u.name),
        email: String(u.email),
        phone: u.phone ? String(u.phone) : null,
        passwordHash: String(u.passwordHash),
        role: String(u.role),
        referralCode: u.referralCode ? String(u.referralCode) : null,
        isMinor: toBool(u.isMinor),
        guardianName: u.guardianName ? String(u.guardianName) : null,
        guardianPhone: u.guardianPhone ? String(u.guardianPhone) : null,
        guardianConsent: toBool(u.guardianConsent),
        createdAt: toDate(u.createdAt) ?? new Date(),
      },
    });
  }

  const courses = readTable("Course");
  for (const c of courses) {
    const moodleMatch = c.lmsCourseUrl
      ? String(c.lmsCourseUrl).match(/[?&]id=(\d+)/)
      : null;
    await prisma.course.upsert({
      where: { id: String(c.id) },
      update: {},
      create: {
        id: String(c.id),
        slug: String(c.slug),
        title: String(c.title),
        category: String(c.category),
        audience: String(c.audience),
        description: String(c.description),
        syllabus: String(c.syllabus),
        learningMode: String(c.learningMode),
        priceSingle: Number(c.priceSingle),
        pricePackage: Number(c.pricePackage),
        trialAvailable: toBool(c.trialAvailable),
        livePlatform: String(c.livePlatform),
        liveLink: c.liveLink ? String(c.liveLink) : null,
        lmsCourseUrl: c.lmsCourseUrl ? String(c.lmsCourseUrl) : null,
        moodleCourseId: moodleMatch ? Number(moodleMatch[1]) : null,
        scheduleNote: String(c.scheduleNote),
        instructorId: c.instructorId ? String(c.instructorId) : null,
        isActive: toBool(c.isActive),
        createdAt: toDate(c.createdAt) ?? new Date(),
      },
    });
  }

  const packages = readTable("LmsPackage");
  for (const p of packages) {
    await prisma.lmsPackage.upsert({
      where: { id: String(p.id) },
      update: {},
      create: {
        id: String(p.id),
        code: String(p.code),
        name: String(p.name),
        serviceModel: String(p.serviceModel),
        maxUsers: Number(p.maxUsers),
        price: Number(p.price),
        features: String(p.features),
        isRecommended: toBool(p.isRecommended),
        isActive: toBool(p.isActive),
      },
    });
  }

  const leads = readTable("InstitutionLead");
  for (const l of leads) {
    await prisma.institutionLead.upsert({
      where: { id: String(l.id) },
      update: {},
      create: {
        id: String(l.id),
        institutionName: String(l.institutionName),
        institutionType: String(l.institutionType),
        contactName: String(l.contactName),
        contactEmail: String(l.contactEmail),
        contactPhone: String(l.contactPhone),
        estimatedUsers: Number(l.estimatedUsers),
        serviceModel: String(l.serviceModel),
        packageId: l.packageId ? String(l.packageId) : null,
        domainRequested: l.domainRequested ? String(l.domainRequested) : null,
        dbNameIsolated: l.dbNameIsolated ? String(l.dbNameIsolated) : null,
        lmsVersion: String(l.lmsVersion),
        stage: String(l.stage),
        paymentStatus: String(l.paymentStatus),
        lastBackupAt: toDate(l.lastBackupAt),
        lastRestoreTestAt: toDate(l.lastRestoreTestAt),
        twoFactorEnabled: toBool(l.twoFactorEnabled),
        httpsEnabled: toBool(l.httpsEnabled),
        notes: l.notes ? String(l.notes) : null,
        createdAt: toDate(l.createdAt) ?? new Date(),
      },
    });
  }

  const enrollments = readTable("Enrollment");
  for (const e of enrollments) {
    const tokenHash = crypto
      .createHash("sha256")
      .update(crypto.randomBytes(24))
      .digest("hex");
    await prisma.enrollment.upsert({
      where: { id: String(e.id) },
      update: {},
      create: {
        id: String(e.id),
        registrationCode: String(e.registrationCode),
        lookupTokenHash: tokenHash,
        serviceType: String(e.serviceType),
        courseId: e.courseId ? String(e.courseId) : null,
        requestedTopic: e.requestedTopic ? String(e.requestedTopic) : null,
        preferredMode: String(e.preferredMode),
        applicantName: String(e.applicantName),
        applicantEmail: String(e.applicantEmail),
        applicantPhone: String(e.applicantPhone),
        applicantRole: String(e.applicantRole),
        isMinor: toBool(e.isMinor),
        guardianName: e.guardianName ? String(e.guardianName) : null,
        guardianPhone: e.guardianPhone ? String(e.guardianPhone) : null,
        guardianConsent: toBool(e.guardianConsent),
        antiJokiAgreed: toBool(e.antiJokiAgreed),
        privacyAgreed: toBool(e.privacyAgreed),
        referralCodeUsed: e.referralCodeUsed
          ? String(e.referralCodeUsed)
          : null,
        referrerId: e.referrerId ? String(e.referrerId) : null,
        amountDue: Number(e.amountDue),
        paymentMethod: String(e.paymentMethod),
        paymentProofNote: e.paymentProofNote
          ? String(e.paymentProofNote)
          : null,
        paymentStatus: String(e.paymentStatus),
        verifiedAt: toDate(e.verifiedAt),
        adminNotes: e.adminNotes ? String(e.adminNotes) : null,
        createdAt: toDate(e.createdAt) ?? new Date(),
      },
    });
  }

  const toefl = readTable("ToeflAttempt");
  for (const t of toefl) {
    const vHash = crypto
      .createHash("sha256")
      .update(crypto.randomBytes(24))
      .digest("hex");
    await prisma.toeflAttempt.upsert({
      where: { id: String(t.id) },
      update: {},
      create: {
        id: String(t.id),
        certificateCode: String(t.certificateCode),
        verificationHash: vHash,
        participantName: String(t.participantName),
        participantEmail: String(t.participantEmail),
        enrollmentCode: t.enrollmentCode ? String(t.enrollmentCode) : null,
        listeningCorrect: Number(t.listeningCorrect),
        structureCorrect: Number(t.structureCorrect),
        readingCorrect: Number(t.readingCorrect),
        listeningScore: Number(t.listeningScore),
        structureScore: Number(t.structureScore),
        readingScore: Number(t.readingScore),
        totalScore: Number(t.totalScore),
        completedAt: toDate(t.completedAt) ?? new Date(),
      },
    });
  }

  const contents = readTable("ContentPlan");
  for (const cp of contents) {
    await prisma.contentPlan.upsert({
      where: { id: String(cp.id) },
      update: {},
      create: {
        id: String(cp.id),
        weekLabel: String(cp.weekLabel),
        category: String(cp.category),
        title: String(cp.title),
        channel: String(cp.channel),
        status: String(cp.status),
        leadsGenerated: Number(cp.leadsGenerated),
        createdAt: toDate(cp.createdAt) ?? new Date(),
      },
    });
  }

  const milestones = readTable("RoadmapMilestone");
  for (const m of milestones) {
    await prisma.roadmapMilestone.upsert({
      where: { id: String(m.id) },
      update: {},
      create: {
        id: String(m.id),
        track: String(m.track),
        period: String(m.period),
        title: String(m.title),
        doneCriteria: String(m.doneCriteria),
        isDone: toBool(m.isDone),
      },
    });
  }

  const commissions = readTable("CommissionLedger");
  for (const cm of commissions) {
    await prisma.commissionLedger.upsert({
      where: { id: String(cm.id) },
      update: {},
      create: {
        id: String(cm.id),
        promoterId: String(cm.promoterId),
        enrollmentId: String(cm.enrollmentId),
        amount: Number(cm.amount),
        status: String(cm.status),
        createdAt: toDate(cm.createdAt) ?? new Date(),
      },
    });
  }

  sqlite.close();
  console.log(
    `Migrasi selesai: Users=${users.length}, Courses=${courses.length}, Enrollments=${enrollments.length}, Leads=${leads.length}, TOEFL=${toefl.length}`
  );
}

migrate()
  .catch((err) => {
    console.error("Migration error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
