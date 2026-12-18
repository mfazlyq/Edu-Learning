import { NextResponse } from "next/server";
import { verifyExcelParticipantAccess, getExcelCourseState } from "@/lib/excel-server";
import {
  checkRateLimitAsync,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { assertAllowedKeys, cleanText, parseJsonObject } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set(["enrollmentCode", "accessToken"]);

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = await checkRateLimitAsync(`excel-access:${ip}`, 40, 15 * 60 * 1000);
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit.retryAfterSeconds);
  }

  let enrollmentCode = "";
  let accessToken = "";

  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const bodyRes = await parseJsonObject(req, 4096);
    if (!bodyRes.ok) {
      return NextResponse.json({ error: bodyRes.error }, { status: bodyRes.status });
    }
    const keyCheck = assertAllowedKeys(bodyRes.data, ALLOWED_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }
    enrollmentCode = cleanText(bodyRes.data.enrollmentCode, 64) || "";
    accessToken = cleanText(bodyRes.data.accessToken, 128) || "";
  }

  const access = await verifyExcelParticipantAccess({ enrollmentCode, accessToken });
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const state = await getExcelCourseState(access.enrollmentCode);

  return NextResponse.json({
    authorized: true,
    isAdminPreview: access.isAdmin,
    participant: {
      enrollmentCode: access.enrollmentCode,
      name: access.participantName,
      email: access.participantEmail,
      role: access.participantRole,
    },
    ...state,
  });
}
