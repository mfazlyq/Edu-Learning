import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { cleanText, isValidEmail, parseJsonObject } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 20, 15 * 60 * 1000);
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

    const emailRaw = cleanText(bodyRes.data.email, 160);
    const password =
      typeof bodyRes.data.password === "string" ? bodyRes.data.password : "";

    if (!emailRaw || !isValidEmail(emailRaw.toLowerCase()) || !password || password.length > 128) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi dengan format valid." },
        { status: 400 }
      );
    }

    const email = emailRaw.toLowerCase();
    const accountLimit = checkRateLimit(
      `login:acct:${ip}:${email}`,
      8,
      15 * 60 * 1000
    );
    if (!accountLimit.allowed) {
      return rateLimitExceededResponse(accountLimit.retryAfterSeconds);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;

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

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        referralCode: user.referralCode,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
      secure: process.env.NODE_ENV === "production",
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
