import { NextResponse } from "next/server";
import { createAccount, hasAnyAdminAccount } from "@/lib/db/store";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/security/auth";
import { sanitizeTextInput } from "@/lib/security/validation";

export async function POST(request: Request) {
  // Only works once when ZERO admin accounts exist (and requires setup token in prod if configured)
  const alreadyInitialized = await hasAnyAdminAccount();
  if (alreadyInitialized) {
    return NextResponse.json(
      {
        ok: false,
        error: "Administrator account already initialized. Sign in via /login or /admin.",
      },
      { status: 403 }
    );
  }

  const requiredSetupToken = process.env.ADMIN_SETUP_TOKEN;
  if (process.env.NODE_ENV === "production" && !requiredSetupToken) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "In production, configure ADMIN_EMAIL and ADMIN_PASSWORD (or ADMIN_SETUP_TOKEN) in Vercel Environment Variables to initialize admin access securely.",
      },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      setupToken?: string;
    };

    if (requiredSetupToken && body.setupToken !== requiredSetupToken) {
      return NextResponse.json(
        { ok: false, error: "Invalid administrator setup token." },
        { status: 403 }
      );
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const name = sanitizeTextInput(body.name ?? "Administrator", 80);

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Valid administrator email is required." },
        { status: 400 }
      );
    }
    if (password.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Admin password must be at least 10 characters." },
        { status: 400 }
      );
    }

    const admin = await createAccount({
      name,
      email,
      password,
      role: "admin",
      plan: "pro",
    });

    const token = signSessionToken({
      userId: admin.id,
      email: admin.email,
      name: admin.name,
      role: "admin",
      plan: "pro",
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: "admin",
        plan: "pro",
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Admin setup failed.",
      },
      { status: 400 }
    );
  }
}
