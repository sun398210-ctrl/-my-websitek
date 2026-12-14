"use client";

import React, { useEffect, useRef } from "react";

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

/**
 * Policy-safe, CLS-bounded AdSense container placed strictly outside interactive
 * dropzones and download actions. Renders a real <ins class="adsbygoogle"> unit when
 * NEXT_PUBLIC_ADSENSE_SLOT_* is configured by the owner.
 */
export function AdSlot({
  slotId,
  format = "horizontal",
  className = "",
}: AdSlotProps) {
  const pushedRef = useRef(false);
  const resolvedSlot = slotId?.trim() || "";
  const client =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-5592778246694287";

  useEffect(() => {
    if (!resolvedSlot || pushedRef.current) return;
    try {
      const win = window as unknown as { adsbygoogle?: unknown[] };
      win.adsbygoogle = win.adsbygoogle || [];
      win.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push failures when blocked by extensions
    }
  }, [resolvedSlot]);

  if (!resolvedSlot) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-8 mx-auto max-w-4xl rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 text-center overflow-hidden min-h-[112px] ${className}`}
    >
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        Advertisement
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block", minHeight: "90px" }}
        data-ad-client={client}
        data-ad-slot={resolvedSlot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
