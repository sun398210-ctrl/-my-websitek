"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

const EXCLUDED_PREFIXES = ["/login", "/account", "/admin"];

/**
 * Renders only the in-page Adsterra Native Banner container and script
 * on public routes while keeping auth/account/admin pages ad-free.
 * (The intrusive social-bar popup/floating overlay unit was removed.)
 */
export function AdsterraAds() {
  const pathname = usePathname() || "/";
  const suppressed = EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (suppressed) {
    return null;
  }

  return (
    <>
      <aside
        aria-label="Advertisement"
        data-ad-provider="adsterra"
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-hidden [&:has(>div:not(:empty))]:py-6"
      >
        <div
          id="container-ad886174e9fb61dca9743a7a4211cb68"
          className="w-full max-w-full overflow-hidden"
        />
      </aside>
      <Script
        id="adsterra-native-banner"
        strategy="afterInteractive"
        async
        data-cfasync="false"
        src="https://bauval.org/21/ad886174e9fb61dca9743a7a4211cb68"
      />
    </>
  );
}
