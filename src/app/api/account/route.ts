import { NextResponse } from "next/server";
import { readStore, sanitizePublicUser, writeStore } from "@/lib/db/store";
import {
  getServerSession,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/security/auth";
import { sanitizeTextInput } from "@/lib/security/validation";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 }
    );
  }

  const store = await readStore();
  if (session.userId === "env-admin") {
    return NextResponse.json({
      ok: true,
      user: {
        id: "env-admin",
        name: session.name,
        email: session.email,
        role: "admin",
        plan: "pro",
        active: true,
        createdAt: "",
        lastLoginAt: "",
      },
      settings: {
        freeDailyLimit: store.settings.freeDailyLimit,
        freeMaxFileMb: store.settings.freeMaxFileMb,
        proMaxFileMb: store.settings.proMaxFileMb,
      },
    });
  }

  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    user: sanitizePublicUser(user),
    settings: {
      freeDailyLimit: store.settings.freeDailyLimit,
      freeMaxFileMb: store.settings.freeMaxFileMb,
      proMaxFileMb: store.settings.proMaxFileMb,
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  if (session.userId === "env-admin") {
    return NextResponse.json(
      { ok: false, error: "Environment administrator profile is read-only." },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      plan?: "free" | "pro";
    };

    const store = await readStore();
    const idx = store.users.findIndex((u) => u.id === session.userId);
    if (idx === -1) {
      return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
    }

    const user = store.users[idx];
    if (typeof body.name === "string") {
      const cleaned = sanitizeTextInput(body.name, 80);
      if (cleaned.length >= 2) {
        user.name = cleaned;
      }
    }

    if (body.plan === "free" || body.plan === "pro") {
      user.plan = body.plan;
    }

    store.users[idx] = user;
    await writeStore(store);

    const newToken = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan,
    });

    const res = NextResponse.json({ ok: true, user: sanitizePublicUser(user) });
    res.cookies.set(SESSION_COOKIE_NAME, newToken, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
