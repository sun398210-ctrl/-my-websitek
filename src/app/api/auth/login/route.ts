import { NextResponse } from "next/server";
import {
  findUserByEmail,
  readStore,
  writeStore,
} from "@/lib/db/store";
import {
  checkEnvAdminCredentials,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/security/auth";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = await checkRateLimit("auth-login", ip, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !email.includes("@") || !password) {
      return NextResponse.json(
        { ok: false, error: "Valid email and password are required." },
        { status: 400 }
      );
    }

    // 1. Check environment-configured administrator credentials first
    if (checkEnvAdminCredentials(email, password)) {
      const token = signSessionToken({
        userId: "env-admin",
        email,
        name: "Site Administrator",
        role: "admin",
        plan: "pro",
      });

      const res = NextResponse.json({
        ok: true,
        user: {
          id: "env-admin",
          email,
          name: "Site Administrator",
          role: "admin",
          plan: "pro",
        },
      });
      res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
      return res;
    }

    // 2. Check stored accounts
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!user.active) {
      return NextResponse.json(
        { ok: false, error: "This account is currently disabled." },
        { status: 403 }
      );
    }

    const store = await readStore();
    const target = store.users.find((u) => u.id === user.id);
    if (target) {
      target.lastLoginAt = new Date().toISOString();
      await writeStore(store);
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan,
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
