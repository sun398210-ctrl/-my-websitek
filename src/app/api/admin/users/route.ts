import { NextResponse } from "next/server";
import { readStore, sanitizePublicUser, writeStore } from "@/lib/db/store";
import { requireAdminSession } from "@/lib/security/admin-guard";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const store = await readStore();
  return NextResponse.json({
    ok: true,
    users: store.users.map(sanitizePublicUser),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      id?: string;
      plan?: "free" | "pro";
      role?: "user" | "editor" | "admin";
      active?: boolean;
      contactId?: string;
      contactStatus?: "new" | "reviewed";
    };

    const store = await readStore();

    if (body.contactId && body.contactStatus) {
      const cIdx = store.contacts.findIndex((c) => c.id === body.contactId);
      if (cIdx === -1) {
        return NextResponse.json({ ok: false, error: "Message not found." }, { status: 404 });
      }
      store.contacts[cIdx].status = body.contactStatus;
      await writeStore(store);
      return NextResponse.json({ ok: true, contact: store.contacts[cIdx] });
    }

    if (!body.id) {
      return NextResponse.json({ ok: false, error: "User id is required." }, { status: 400 });
    }

    const idx = store.users.findIndex((u) => u.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });
    }

    const user = store.users[idx];
    if (body.plan === "free" || body.plan === "pro") user.plan = body.plan;
    if (body.role === "user" || body.role === "editor" || body.role === "admin") {
      user.role = body.role;
    }
    if (typeof body.active === "boolean") user.active = body.active;

    store.users[idx] = user;
    await writeStore(store);

    return NextResponse.json({ ok: true, user: sanitizePublicUser(user) });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
