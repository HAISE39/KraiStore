import "server-only";

import {
  createHash,
  createHmac,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "krai_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 jam

function sessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) return null;
  return secret;
}

function safeEqualText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

/**
 * Memeriksa password admin di sisi server.
 * Mendukung dua mode:
 * 1. ADMIN_PASSWORD_HASH berformat "scrypt:<salt>:<hash>" (disarankan untuk produksi).
 * 2. ADMIN_PASSWORD biasa untuk prototype lokal.
 */
export function verifyAdminPassword(input: string): boolean {
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (passwordHash) {
    const [scheme, salt, expected] = passwordHash.split(":");
    if (scheme !== "scrypt" || !salt || !expected) return false;
    try {
      const actual = scryptSync(input, salt, 32);
      const expectedBuffer = Buffer.from(expected, "hex");
      return (
        actual.length === expectedBuffer.length &&
        timingSafeEqual(actual, expectedBuffer)
      );
    } catch {
      return false;
    }
  }

  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword) return false;
  return safeEqualText(input, expectedPassword);
}

export function isAuthConfigured(): boolean {
  return Boolean(
    (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD) &&
      sessionSecret(),
  );
}

export function createSessionToken(): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({
      sub: "admin",
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = sessionSecret();
  if (!secret) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length) return false;
  if (!timingSafeEqual(actualBuffer, expectedBuffer)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === "admin" && typeof parsed.exp === "number" && parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export const SESSION_MAX_AGE = SESSION_TTL_SECONDS;
