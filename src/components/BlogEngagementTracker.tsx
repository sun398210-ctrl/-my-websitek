"use client";

import { useEffect, useRef } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

export function BlogEngagementTracker({ blogSlug }: { blogSlug: string }) {
  const startTimeRef = useRef<number>(0);
  const sentEngagementRef = useRef(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
    sentEngagementRef.current = false;

    trackAnalyticsEvent({
      eventType: "blog_visit",
      blogSlug,
    });

    const flushEngagement = () => {
      if (sentEngagementRef.current) return;
      const elapsedSec = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (elapsedSec >= 4) {
        sentEngagementRef.current = true;
        trackAnalyticsEvent({
          eventType: "blog_engagement",
          blogSlug,
          readSeconds: elapsedSec,
        });
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushEngagement();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      flushEngagement();
    };
  }, [blogSlug]);

  return null;
}
