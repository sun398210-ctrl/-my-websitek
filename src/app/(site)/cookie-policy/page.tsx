import React from "react";
import Link from "next/link";
import { ChevronRight, Cookie, Home } from "lucide-react";
import { buildBreadcrumbSchema, buildPageMetadata, SUPPORT_EMAIL } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Cookie Policy",
  description:
    "How PDF-Converter7 uses essential authentication cookies, localStorage theme/quota preferences, Vercel Analytics, Google AdSense, and Adsterra native banners.",
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Cookie Policy", path: "/cookie-policy" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 shadow-xs space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Cookie Policy
          </span>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <Cookie className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Cookie Policy
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 13, 2026
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            PDF-Converter7 keeps cookies minimal and transparent. You can convert, merge,
            compress, and edit PDFs locally without signing in or accepting optional
            preference storage beyond basic browser memory.
          </p>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Essential Security Cookies
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <code>pdfc7_session</code> (HttpOnly, SameSite=Lax): Issued only when you
              sign into an optional User or Administrator account to verify authenticated
              requests securely.
            </li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Local Browser Storage (Non-Tracking)
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <code>pdfc7_theme</code>: Remembers whether you selected Light Mode or Dark
              Mode.
            </li>
            <li>
              <code>pdfc7_state_v1</code>: Tracks your local daily free-tier conversion
              counter cleanly on your own device.
            </li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Advertising &amp; Optional Site Analytics
          </h2>
          <p>
            Google AdSense (<code>ca-pub-5592778246694287</code>) may place cookies or
            read browser signals to serve and measure ads in compliance with Google&apos;s
            Advertising Policies. Public pages also display a single in-page Adsterra
            native banner unit (served via <code>bauval.org</code>), which may use
            standard third-party delivery signals or cookies to prevent duplicate
            impressions. Pop-up social-bar overlays and adult ad categories are kept off,
            and login, account, and admin pages stay ad-free. You can adjust personalized
            advertising preferences via{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 underline"
            >
              Google Ad Settings
            </a>{" "}
            or clear cookies anytime in your browser settings. To learn how Google uses
            information from sites that use its services, review Google&apos;s Privacy &amp;
            Terms page, or opt out of third-party vendor cookies via the{" "}
            <a
              href="https://optout.networkadvertising.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 underline"
            >
              Network Advertising Initiative opt-out portal
            </a>
            .
          </p>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. How to Manage or Disable Cookies in Your Browser
          </h2>
          <p>
            Every modern desktop and mobile web browser lets you inspect, block, or erase
            stored cookies and site storage at any time without affecting local PDF conversion
            reliability:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Google Chrome &amp; Microsoft Edge:</strong> Open Settings &rarr; Privacy
              and Security &rarr; Third-party cookies / Site Data to review or clear entries
              for <code>pdf-converter7.vercel.app</code>.
            </li>
            <li>
              <strong>Apple Safari (macOS &amp; iOS):</strong> Open Settings &rarr; Privacy
              &rarr; Manage Website Data to inspect or remove stored preferences individually.
            </li>
            <li>
              <strong>Mozilla Firefox:</strong> Open Settings &rarr; Privacy &amp; Security
              &rarr; Cookies and Site Data to enable Enhanced Tracking Protection or purge
              data on exit.
            </li>
          </ul>
          <p>
            Notice that blocking <code>pdfc7_session</code> prevents staying signed into an
            optional account, while clearing <code>localStorage</code> simply resets your dark
            mode and language switcher selection back to English defaults. None of your PDF
            documents are ever stored in browser cookies. For related disclosures, please
            read our{" "}
            <Link href="/privacy-policy" className="text-blue-600 dark:text-blue-400 underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/data-deletion" className="text-blue-600 dark:text-blue-400 underline">
              Data Deletion Policy
            </Link>
            .
          </p>

          <p className="text-xs text-slate-500">
            Questions? Contact{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-blue-600 underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
