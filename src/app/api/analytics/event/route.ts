import { NextResponse } from "next/server";
import { readStore, writeStore, type AnalyticsRecord } from "@/lib/db/store";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import { sanitizeTextInput } from "@/lib/security/validation";

const ALLOWED_EVENTS = new Set<AnalyticsRecord["eventType"]>([
  "tool_view",
  "file_upload",
  "conversion_success",
  "conversion_failed",
  "download",
  "blog_visit",
  "blog_engagement",
]);

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = await checkRateLimit("analytics-event", ip, 120, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const body = (await request.json()) as Partial<AnalyticsRecord>;
    if (!body.eventType || !ALLOWED_EVENTS.has(body.eventType)) {
      return NextResponse.json({ ok: false, error: "Invalid eventType" }, { status: 400 });
    }

    const record: AnalyticsRecord = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      eventType: body.eventType,
      toolSlug: body.toolSlug ? sanitizeTextInput(body.toolSlug, 80) : undefined,
      blogSlug: body.blogSlug ? sanitizeTextInput(body.blogSlug, 120) : undefined,
      path: body.path ? sanitizeTextInput(body.path, 200) : undefined,
      fileSizeBytes:
        typeof body.fileSizeBytes === "number" && Number.isFinite(body.fileSizeBytes)
          ? Math.max(0, Math.round(body.fileSizeBytes))
          : undefined,
      durationMs:
        typeof body.durationMs === "number" && Number.isFinite(body.durationMs)
          ? Math.max(0, Math.round(body.durationMs))
          : undefined,
      readSeconds:
        typeof body.readSeconds === "number" && Number.isFinite(body.readSeconds)
          ? Math.max(0, Math.round(body.readSeconds))
          : undefined,
      errorMessage: body.errorMessage
        ? sanitizeTextInput(body.errorMessage, 240)
        : undefined,
      timestamp: new Date().toISOString(),
    };

    const store = await readStore();
    store.analytics.push(record);
    await writeStore(store);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
