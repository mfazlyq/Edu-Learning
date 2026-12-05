import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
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
    instructors,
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
    prisma.roadmapMilestone.findMany({ orderBy: [{ track: "asc" }, { period: "asc" }] }),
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
    prisma.toeflAttempt.findMany({ orderBy: { completedAt: "desc" }, take: 20 }),
    prisma.user.findMany({
      where: { role: "INSTRUCTOR" },
      select: { id: true, name: true, email: true },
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

  return NextResponse.json({
    setting,
    kpi: {
      totalLeads,
      totalTrials,
      totalPaid,
      totalDemos,
      totalRevenue,
    },
    courses,
    enrollments,
    institutionLeads,
    lmsPackages,
    contentPlans,
    milestones,
    commissions,
    toeflAttempts,
    instructors,
  });
}
