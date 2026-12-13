import { NextResponse } from "next/server";
import { createAccount } from "@/lib/db/store";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/security/auth";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import { sanitizeTextInput } from "@/lib/security/validation";

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = await checkRateLimit("auth-register", ip, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = sanitizeTextInput(body.name ?? "", 80);
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    // Never allow public signup to request "admin" or unpaid "pro" self-elevation!
    const created = await createAccount({
      name: name || email.split("@")[0],
      email,
      password,
      role: "user",
      plan: "free",
    });

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
      plan: created.plan,
    });

    const res = NextResponse.json(
      {
        ok: true,
        user: {
          id: created.id,
          email: created.email,
          name: created.name,
          role: created.role,
          plan: created.plan,
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create account.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
