import crypto from "crypto";
import net from "net";
import tls from "tls";
import { NextResponse } from "next/server";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimitBackend {
  readonly name: "memory" | "redis";
  consume(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<RateLimitResult>;
}

interface Bucket {
  count: number;
  resetAt: number;
}

class InMemoryRateLimitBackend implements RateLimitBackend {
  readonly name = "memory" as const;
  private readonly buckets = new Map<string, Bucket>();
  private opCounter = 0;

  private sweepExpired(now: number) {
    for (const [k, v] of this.buckets.entries()) {
      if (v.resetAt <= now) {
        this.buckets.delete(k);
      }
    }
  }

  consumeSync(
    key: string,
    maxRequests: number,
    windowMs: number
  ): RateLimitResult {
    const now = Date.now();
    this.opCounter += 1;

    if (this.opCounter % 250 === 0 || this.buckets.size > 5000) {
      this.sweepExpired(now);
    }

    const current = this.buckets.get(key);
    if (!current || current.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - 1),
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    if (current.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((current.resetAt - now) / 1000)
        ),
      };
    }

    current.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - current.count),
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  async consume(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<RateLimitResult> {
    return this.consumeSync(key, maxRequests, windowMs);
  }

  clear() {
    this.buckets.clear();
    this.opCounter = 0;
  }

  getSizeForTests(): number {
    return this.buckets.size;
  }
}

function encodeRespCommand(args: string[]): string {
  let out = `*${args.length}\r\n`;
  for (const arg of args) {
    const byteLen = Buffer.byteLength(arg, "utf8");
    out += `$${byteLen}\r\n${arg}\r\n`;
  }
  return out;
}

class RedisRateLimitBackend implements RateLimitBackend {
  readonly name = "redis" as const;
  private readonly url: URL;

  constructor(redisUrl: string) {
    this.url = new URL(redisUrl);
  }

  private async runPipeline(commands: string[][]): Promise<(string | number | null)[]> {
    const isTls = this.url.protocol === "rediss:";
    const host = this.url.hostname || "127.0.0.1";
    const port = Number(this.url.port || (isTls ? 6380 : 6379));
    const password = this.url.password ? decodeURIComponent(this.url.password) : "";
    const username = this.url.username ? decodeURIComponent(this.url.username) : "";

    const allCmds: string[][] = [];
    if (password) {
      allCmds.push(username ? ["AUTH", username, password] : ["AUTH", password]);
    }
    const dbMatch = this.url.pathname.match(/^\/(\d+)$/);
    if (dbMatch && dbMatch[1] !== "0") {
      allCmds.push(["SELECT", dbMatch[1]]);
    }
    const authCount = allCmds.length;
    allCmds.push(...commands);

    return new Promise((resolve, reject) => {
      const socket = isTls
        ? tls.connect({ host, port, rejectUnauthorized: true })
        : net.connect({ host, port });

      let buffer = "";
      let settled = false;
      const results: (string | number | null)[] = [];

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          socket.destroy();
          reject(new Error("Redis timeout"));
        }
      }, 2000);

      const finish = (err?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        socket.end();
        if (err) reject(err);
        else resolve(results.slice(authCount));
      };

      socket.on("error", (err) => finish(err));

      socket.on("connect", () => {
        socket.write(allCmds.map(encodeRespCommand).join(""));
      });

      socket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        while (buffer.length > 0 && results.length < allCmds.length) {
          const lineEnd = buffer.indexOf("\r\n");
          if (lineEnd === -1) break;
          const prefix = buffer[0];
          const line = buffer.slice(1, lineEnd);

          if (prefix === "+" || prefix === ":") {
            buffer = buffer.slice(lineEnd + 2);
            results.push(prefix === ":" ? Number(line) : line);
          } else if (prefix === "-") {
            finish(new Error(`Redis error: ${line}`));
            return;
          } else if (prefix === "$") {
            const len = Number(line);
            if (len === -1) {
              buffer = buffer.slice(lineEnd + 2);
              results.push(null);
            } else {
              const totalNeeded = lineEnd + 2 + len + 2;
              if (buffer.length < totalNeeded) break;
              const val = buffer.slice(lineEnd + 2, lineEnd + 2 + len);
              buffer = buffer.slice(totalNeeded);
              results.push(val);
            }
          } else {
            finish(new Error("Unsupported Redis RESP reply"));
            return;
          }
        }
        if (results.length >= allCmds.length) {
          finish();
        }
      });
    });
  }

  async consume(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<RateLimitResult> {
    const namespaced = `educore:rl:${key}`;
    const [countRaw, pttlRaw] = await this.runPipeline([
      ["INCR", namespaced],
      ["PTTL", namespaced],
    ]);

    const count = Number(countRaw || 1);
    let pttl = Number(pttlRaw ?? -1);
    if (count === 1 || pttl < 0) {
      await this.runPipeline([["PEXPIRE", namespaced, String(windowMs)]]);
      pttl = windowMs;
    }

    const retryAfterSeconds = Math.max(1, Math.ceil(pttl / 1000));
    if (count > maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - count),
      retryAfterSeconds,
    };
  }
}

const memoryBackend = new InMemoryRateLimitBackend();
let customBackendOverride: RateLimitBackend | null = null;
let warnedProductionMemoryFallback = false;

export function setRateLimitBackendForTests(backend: RateLimitBackend | null) {
  customBackendOverride = backend;
}

export function getRateLimitBackendInfo() {
  const hasRedis = Boolean(process.env.REDIS_URL?.trim());
  const mode = customBackendOverride
    ? customBackendOverride.name
    : hasRedis
      ? "redis"
      : "memory-single-instance";
  return {
    mode,
    distributed: mode === "redis",
    trustedProxyEnabled: process.env.TRUST_PROXY === "true",
  };
}

function resolveActiveBackend(): RateLimitBackend {
  if (customBackendOverride) return customBackendOverride;
  const redisUrl = process.env.REDIS_URL?.trim();
  if (redisUrl) {
    return new RedisRateLimitBackend(redisUrl);
  }
  if (
    process.env.NODE_ENV === "production" &&
    !warnedProductionMemoryFallback
  ) {
    warnedProductionMemoryFallback = true;
    console.warn(
      "[rate-limit] REDIS_URL belum diset pada production; fallback ke InMemoryRateLimitBackend (hanya cocok untuk deployment satu instance)."
    );
  }
  return memoryBackend;
}

export function hashRateLimitKeyPart(raw: string): string {
  return crypto
    .createHash("sha256")
    .update(raw.trim().toLowerCase())
    .digest("hex")
    .slice(0, 24);
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    num = (num << 8) | n;
  }
  return num >>> 0;
}

function normalizeIp(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase().startsWith("::ffff:")) {
    const v4 = trimmed.slice(7);
    if (net.isIPv4(v4)) return v4;
  }
  return trimmed;
}

function isIpInTrustedList(ip: string, trustedEntries: string[]): boolean {
  const normalized = normalizeIp(ip);
  for (const entry of trustedEntries) {
    const rule = entry.trim();
    if (!rule) continue;
    if (!rule.includes("/")) {
      if (normalized === normalizeIp(rule)) return true;
      continue;
    }
    const [cidrBase, prefixStr] = rule.split("/");
    const prefix = Number(prefixStr);
    const ipInt = ipv4ToInt(normalized);
    const baseInt = ipv4ToInt(normalizeIp(cidrBase));
    if (
      ipInt !== null &&
      baseInt !== null &&
      Number.isInteger(prefix) &&
      prefix >= 0 &&
      prefix <= 32
    ) {
      const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
      if ((ipInt & mask) === (baseInt & mask)) return true;
    }
  }
  return false;
}

/**
 * Ekstraksi IP client secara aman:
 * - Default (TRUST_PROXY != "true"): MENGABAIKAN X-Forwarded-For / X-Real-IP agar spoofing header tidak melewati rate limit.
 * - Jika TRUST_PROXY="true": membaca X-Forwarded-For dari kanan ke kiri, melewati IP yang masuk TRUSTED_PROXY_IPS.
 */
export function getClientIp(req: Request): string {
  if (process.env.TRUST_PROXY !== "true") {
    return "untrusted-proxy-direct";
  }

  const trustedRaw = process.env.TRUSTED_PROXY_IPS || "";
  const trustedList = trustedRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const hops = fwd
      .split(",")
      .map((s) => normalizeIp(s))
      .filter((s) => net.isIP(s) !== 0);

    if (hops.length > 0) {
      for (let i = hops.length - 1; i >= 0; i -= 1) {
        const hop = hops[i];
        if (trustedList.length === 0 || !isIpInTrustedList(hop, trustedList)) {
          return hop;
        }
      }
      return hops[0];
    }
  }

  const realIp = normalizeIp(req.headers.get("x-real-ip") || "");
  if (realIp && net.isIP(realIp) !== 0) {
    return realIp;
  }

  return "proxy-unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  return memoryBackend.consumeSync(key, maxRequests, windowMs);
}

export async function checkRateLimitAsync(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const backend = resolveActiveBackend();
  if (backend.name === "memory") {
    return memoryBackend.consumeSync(key, maxRequests, windowMs);
  }
  try {
    return await backend.consume(key, maxRequests, windowMs);
  } catch (err) {
    console.warn(
      "[rate-limit] Redis backend gagal, fallback sementara ke memori:",
      err instanceof Error ? err.message : "unknown"
    );
    return memoryBackend.consumeSync(key, maxRequests, windowMs);
  }
}

export function rateLimitExceededResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    {
      error:
        "Terlalu banyak permintaan. Silakan tunggu beberapa saat sebelum mencoba lagi.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}

export function resetRateLimitsForTests() {
  memoryBackend.clear();
}

export function getInMemoryBucketCountForTests(): number {
  return memoryBackend.getSizeForTests();
}
