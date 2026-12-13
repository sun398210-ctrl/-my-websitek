import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/security/auth";
import { hasAnyAdminAccount, readStore } from "@/lib/db/store";

export async function GET() {
  const session = await getServerSession();
  const hasAdmin = await hasAnyAdminAccount();
  const store = await readStore();

  return NextResponse.json({
    authenticated: Boolean(session),
    user: session
      ? {
          id: session.userId,
          email: session.email,
          name: session.name,
          role: session.role,
          plan: session.plan,
        }
      : null,
    hasAdminAccount: hasAdmin,
    limits: {
      freeDailyLimit: store.settings.freeDailyLimit,
      freeMaxFileMb: store.settings.freeMaxFileMb,
      proMaxFileMb: store.settings.proMaxFileMb,
    },
  });
}
