import { NextResponse } from "next/server";
import { readStore, writeStore, type SiteSettings } from "@/lib/db/store";
import { requireAdminSession } from "@/lib/security/admin-guard";
import { isValidHttpUrl, sanitizeTextInput } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const store = await readStore();
  return NextResponse.json({ ok: true, settings: store.settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const store = await readStore();
    const next = { ...store.settings };

    if (typeof body.siteName === "string" && body.siteName.trim()) {
      next.siteName = sanitizeTextInput(body.siteName, 80);
    }
    if (typeof body.tagline === "string") {
      next.tagline = sanitizeTextInput(body.tagline, 160);
    }
    if (typeof body.freeDailyLimit === "number" && body.freeDailyLimit >= 1 && body.freeDailyLimit <= 500) {
      next.freeDailyLimit = Math.round(body.freeDailyLimit);
    }
    if (typeof body.freeMaxFileMb === "number" && body.freeMaxFileMb >= 1 && body.freeMaxFileMb <= 250) {
      next.freeMaxFileMb = Math.round(body.freeMaxFileMb);
    }
    if (typeof body.proMaxFileMb === "number" && body.proMaxFileMb >= 10 && body.proMaxFileMb <= 1024) {
      next.proMaxFileMb = Math.round(body.proMaxFileMb);
    }
    if (typeof body.gaMeasurementId === "string") {
      next.gaMeasurementId = sanitizeTextInput(body.gaMeasurementId, 40);
    }
    if (typeof body.gtmId === "string") {
      next.gtmId = sanitizeTextInput(body.gtmId, 40);
    }
    if (typeof body.bingVerificationCode === "string") {
      next.bingVerificationCode = sanitizeTextInput(body.bingVerificationCode, 80);
    }
    if (typeof body.adsenseClientId === "string") {
      next.adsenseClientId = sanitizeTextInput(body.adsenseClientId, 40);
    }
    if (typeof body.processingBackendUrl === "string") {
      const trimmed = body.processingBackendUrl.trim();
      if (trimmed === "" || isValidHttpUrl(trimmed)) {
        next.processingBackendUrl = trimmed;
      } else {
        return NextResponse.json(
          { ok: false, error: "Processing backend URL must be empty or a valid http/https URL." },
          { status: 400 }
        );
      }
    }
    if (typeof body.maintenanceMode === "boolean") {
      next.maintenanceMode = body.maintenanceMode;
    }

    store.settings = next;
    await writeStore(store);
    return NextResponse.json({ ok: true, settings: store.settings });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid settings update." }, { status: 400 });
  }
}
