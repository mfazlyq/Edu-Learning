import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptAdminToken, getCurrentUser } from "@/lib/auth";
import { isMoodleIntegrationConfigured } from "@/lib/moodle";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [
    setting,
    courses,
    enrollments,
    institutionLeads,
    lmsPackages,
    contentPlans,
    milestones,
    commissions,
    toeflAttempts,
    toeflTestimonials,
    excelCertificates,
    excelTestimonials,
    excelProgressRows,
    instructors,
    moodleSyncLogs,
  ] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.course.findMany({
      include: { instructor: { select: { id: true, name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.enrollment.findMany({
      include: {
        course: { select: { id: true, title: true, category: true } },
        referrer: { select: { id: true, name: true, referralCode: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.institutionLead.findMany({
      include: { package: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lmsPackage.findMany({ orderBy: { price: "asc" } }),
    prisma.contentPlan.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.roadmapMilestone.findMany({
      orderBy: [{ track: "asc" }, { period: "asc" }],
    }),
    prisma.commissionLedger.findMany({
      include: {
        promoter: { select: { id: true, name: true, referralCode: true } },
        enrollment: {
          select: {
            registrationCode: true,
            applicantName: true,
            amountDue: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.toeflAttempt.findMany({
      select: {
        id: true,
        certificateCode: true,
        participantName: true,
        participantEmail: true,
        enrollmentCode: true,
        packId: true,
        isPreviewOnly: true,
        attemptNumber: true,
        listeningScore: true,
        structureScore: true,
        readingScore: true,
        totalScore: true,
        verificationExpiresAt: true,
        completedAt: true,
      },
      orderBy: { completedAt: "desc" },
      take: 30,
    }),
    prisma.toeflTestimonial.findMany({
      orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
      take: 100,
    }),
    prisma.excelCertificate.findMany({
      select: {
        id: true,
        certificateCode: true,
        participantName: true,
        participantEmail: true,
        enrollmentCode: true,
        averageScore: true,
        completedAt: true,
      },
      orderBy: { completedAt: "desc" },
      take: 30,
    }),
    prisma.excelTestimonial.findMany({
      orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
      take: 100,
    }),
    prisma.excelModuleProgress.findMany({
      select: {
        enrollmentCode: true,
        moduleNumber: true,
        score: true,
        passed: true,
        attemptsCount: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 300,
    }),
    prisma.user.findMany({
      where: { role: "INSTRUCTOR" },
      select: { id: true, name: true },
    }),
    prisma.moodleSyncLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const totalLeads =
    enrollments.length +
    contentPlans.reduce((acc, c) => acc + c.leadsGenerated, 0);
  const totalTrials = enrollments.filter(
    (e) => e.serviceType === "FREE_TRIAL"
  ).length;
  const totalPaid = enrollments.filter(
    (e) => e.paymentStatus === "VERIFIED" && e.amountDue > 0
  ).length;
  const totalDemos = institutionLeads.filter((l) =>
    ["DEMO_SCHEDULED", "PILOT_PROJECT", "ACTIVE_TENANT", "HANDOVER_DONE"].includes(
      l.stage
    )
  ).length;
  const totalRevenue = enrollments
    .filter((e) => e.paymentStatus === "VERIFIED")
    .reduce((acc, e) => acc + e.amountDue, 0);

  const toeflGroups = await prisma.toeflAttempt.groupBy({
    by: ["enrollmentCode"],
    where: { enrollmentCode: { not: null }, isPreviewOnly: false },
    _count: { _all: true },
  });
  const toeflCountMap = new Map(
    toeflGroups
      .filter((g) => Boolean(g.enrollmentCode))
      .map((g) => [g.enrollmentCode as string, g._count._all])
  );

  const enrollmentsWithQuota = enrollments.map((en) => {
    const { lookupTokenEnc, ...rest } = en;
    delete (rest as { lookupTokenHash?: string | null }).lookupTokenHash;
    return {
      ...rest,
      accessToken: decryptAdminToken(lookupTokenEnc),
      toeflAttemptsUsed: toeflCountMap.get(en.registrationCode) ?? 0,
    };
  });

  return NextResponse.json({
    setting,
    kpi: {
      totalLeads,
      totalTrials,
      totalPaid,
      totalDemos,
      totalRevenue,
    },
    moodleIntegration: {
      configured: isMoodleIntegrationConfigured(),
      recentLogs: moodleSyncLogs,
    },
    courses,
    enrollments: enrollmentsWithQuota,
    institutionLeads,
    lmsPackages,
    contentPlans,
    milestones,
    commissions,
    toeflAttempts,
    toeflTestimonials,
    excelCertificates,
    excelTestimonials,
    excelProgressRows,
    instructors,
  });
}
