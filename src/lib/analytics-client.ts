"use client";

export type AnalyticsEventType =
  | "tool_view"
  | "file_upload"
  | "conversion_success"
  | "conversion_failed"
  | "download"
  | "blog_visit"
  | "blog_engagement";

export interface TrackEventInput {
  eventType: AnalyticsEventType;
  toolSlug?: string;
  blogSlug?: string;
  path?: string;
  fileSizeBytes?: number;
  durationMs?: number;
  errorMessage?: string;
  readSeconds?: number;
}

export function trackAnalyticsEvent(payload: TrackEventInput): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({
      ...payload,
      path: payload.path ?? window.location.pathname,
    });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/event", blob);
      return;
    }
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking privacy-first analytics
  }
}
