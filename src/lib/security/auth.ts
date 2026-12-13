import crypto from "node:crypto";
import { cookies } from "next/headers";

export type UserRole = "user" | "editor" | "admin";
export type PlanTier = "free" | "pro";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  plan: PlanTier;
  exp: number;
}

export const SESSION_COOKIE_NAME = "pdfc7_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

let ephemeralDevSecret: string | null = null;

function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!ephemeralDevSecret) {
    // Deterministic fallback derived from runtime key in dev; in production AUTH_SECRET should be set.
    ephemeralDevSecret =
      process.env.NODE_ENV === "production"
        ? crypto
            .createHash("sha256")
            .update(
              `${process.env.VERCEL_PROJECT_ID || "pdfc7"}-${process.env.VERCEL_URL || "local"}`
            )
            .digest("hex")
        : crypto.randomBytes(32).toString("hex");
  }
  return ephemeralDevSecret;
}

export function isAuthSecretConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  ttlMs = SESSION_TTL_MS
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    if (!parsed.userId || !parsed.email || !parsed.role) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) return null;
    return verifySessionToken(raw);
  } catch {
    return null;
  }
}

export function checkEnvAdminCredentials(
  email: string,
  password: string
): boolean {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD;
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (!envEmail || (!envPass && !envHash)) return false;
  if (email.trim().toLowerCase() !== envEmail) return false;

  if (envHash) {
    return verifyPassword(password, envHash);
  }
  if (!envPass) return false;

  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(envPass, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getSessionCookieOptions(maxAgeSeconds = 7 * 24 * 60 * 60) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
