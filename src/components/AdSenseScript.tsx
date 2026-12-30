"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const EXCLUDED_PREFIXES = ["/login", "/account", "/admin"];

export function AdSenseScript({ adsenseId }: { adsenseId: string }) {
  const pathname = usePathname() || "/";
  const suppressed = EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!adsenseId || suppressed) {
    return null;
  }

  return (
    <Script
      id="google-adsense-loader"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsenseId
      )}`}
      crossOrigin="anonymous"
    />
  );
}
