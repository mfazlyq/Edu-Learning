import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionCookieConfig, signSessionToken } from "@/lib/auth";
import {
  checkRateLimitAsync,
  getClientIp,
  hashRateLimitKeyPart,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  assertAllowedKeys,
  cleanText,
  isValidEmail,
  parseJsonObject,
} from "@/lib/validation";

const ALLOWED_LOGIN_KEYS = new Set(["email", "password"]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = await checkRateLimitAsync(
      `login:ip:${ip}`,
      20,
      15 * 60 * 1000
    );
    if (!ipLimit.allowed) {
      return rateLimitExceededResponse(ipLimit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 8_192);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }

    const keyCheck = assertAllowedKeys(bodyRes.data, ALLOWED_LOGIN_KEYS);
    if (!keyCheck.ok) {
      return NextResponse.json({ error: keyCheck.error }, { status: 400 });
    }

    const emailRaw = cleanText(bodyRes.data.email, 160);
    const password =
      typeof bodyRes.data.password === "string" ? bodyRes.data.password : "";

    if (
      !emailRaw ||
      !isValidEmail(emailRaw.toLowerCase()) ||
      !password ||
      password.length > 128
    ) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi dengan format valid." },
        { status: 400 }
      );
    }

    const email = emailRaw.toLowerCase();
    const accountHash = hashRateLimitKeyPart(email);
    const accountLimit = await checkRateLimitAsync(
      `login:acct:${ip}:${accountHash}`,
      8,
      15 * 60 * 1000
    );
    if (!accountLimit.allowed) {
      return rateLimitExceededResponse(accountLimit.retryAfterSeconds);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!user || !valid) {
      await prisma.auditLog
        .create({
          data: {
            actorId: user?.id ?? null,
            actorRole: user?.role ?? null,
            action: "AUTH_LOGIN_FAILED",
            targetType: "User",
            targetId: user?.id ?? null,
            ipAddress: ip,
          },
        })
        .catch(() => {});

      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const validRoles = ["ADMIN", "INSTRUCTOR", "PROMOTER", "STUDENT"] as const;
    type Role = (typeof validRoles)[number];
    const role = validRoles.includes(user.role as Role)
      ? (user.role as Role)
      : "STUDENT";

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role,
    });

    await prisma.auditLog
      .create({
        data: {
          actorId: user.id,
          actorRole: role,
          action: "AUTH_LOGIN_SUCCESS",
          targetType: "User",
          targetId: user.id,
          ipAddress: ip,
        },
      })
      .catch(() => {});

    const cookieCfg = getSessionCookieConfig(req);
    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        referralCode: user.referralCode,
      },
    });

    res.cookies.set(cookieCfg.name, token, {
      ...cookieCfg.options,
      maxAge: 7 * 24 * 60 * 60,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
