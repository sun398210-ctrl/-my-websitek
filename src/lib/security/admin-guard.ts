import { NextResponse } from "next/server";
import { readStore } from "@/lib/db/store";
import { getServerSession, type SessionPayload } from "@/lib/security/auth";

export async function requireAdminSession(): Promise<
  { session: SessionPayload; errorResponse?: never } | { session?: never; errorResponse: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (session.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { ok: false, error: "Administrator privileges are required." },
        { status: 403 }
      ),
    };
  }

  if (session.userId !== "env-admin") {
    const store = await readStore();
    const user = store.users.find((u) => u.id === session.userId);
    if (!user || !user.active || user.role !== "admin") {
      return {
        errorResponse: NextResponse.json(
          { ok: false, error: "Administrator session is inactive or revoked." },
          { status: 403 }
        ),
      };
    }
  }

  return { session };
}
