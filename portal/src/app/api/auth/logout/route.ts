import { NextResponse } from "next/server";
import {
  DEV_SESSION_COOKIE_NAME,
  HOST_SESSION_COOKIE_NAME,
  getSessionCookieConfig,
} from "@/lib/auth";

export async function POST(req: Request) {
  const cookieCfg = getSessionCookieConfig(req);
  const res = NextResponse.json({ ok: true });

  res.cookies.set(cookieCfg.name, "", {
    ...cookieCfg.options,
    maxAge: 0,
  });
  res.cookies.set(DEV_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: cookieCfg.options.secure,
    maxAge: 0,
  });
  if (cookieCfg.options.secure) {
    res.cookies.set(HOST_SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: true,
      maxAge: 0,
    });
  }
  return res;
}
