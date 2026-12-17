import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMoodleIntegrationConfigured } from "@/lib/moodle";
import { getRateLimitBackendInfo } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      moodleIntegrationConfigured: isMoodleIntegrationConfigured(),
      rateLimit: getRateLimitBackendInfo(),
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "disconnected",
      },
      { status: 503 }
    );
  }
}
