import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Home, ShieldCheck } from "lucide-react";
import { PricingCards } from "@/components/PricingCards";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "100% Free Forever — All 46 PDF Tools Unlocked",
  description:
    "Every PDF-Converter7 tool, 300 DPI Print HD export, batch compression mode, QPDF encryption, OCR, and offline AI feature is 100% free with zero paid tiers.",
  path: "/pricing",
});

export default function PricingPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Free Access", path: "/pricing" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-14 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Free Access
          </span>
        </nav>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            No Paid Plans · No Paywalls · No Subscriptions
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            All {TOOLS.length} PDF Tools Are 100% Free Forever
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            There is no paid subscription, no checkout, and no locked HD or batch option on
            PDF-Converter7. Open any tool and run full-quality processing directly in your
            browser without creating an account.
          </p>
        </div>

        <PricingCards />

        <section className="mt-14 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 shadow-xs space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Why Every Tool &amp; Feature Runs Free
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              PDF-Converter7 executes all core conversions, merging, splitting, cropping,
              signing, redaction, compression, OCR, and encryption locally inside your
              browser memory instead of charging per upload on remote conversion servers.
              Because your device handles processing directly, every visitor receives full
              access to all {TOOLS.length} tools, Print HD (300 DPI) output, custom and
              target-size compression, and multi-file ZIP exports with zero watermarks and
              zero paywalls.
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Display advertising helps keep the platform free and maintained while leaving
              downloaded documents completely untouched and watermark-free. Optional user
              accounts are strictly for saving workspace preferences such as theme settings—never
              for unlocking tools or lifting artificial conversion caps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                q: "Are any PDF tools, HD DPI modes, or batch downloads paid?",
                a: "No. Every single tool across all six categories—including 300 DPI Print HD rendering, custom compression sliders, batch ZIP exports, and QPDF AES-256 protection—is completely free for everyone.",
              },
              {
                q: "Do exported PDFs, Word files, or images contain watermarks?",
                a: "Never. Every file you download from PDF-Converter7 is clean, watermark-free, and ready for academic, legal, or business submissions.",
              },
              {
                q: "Why is there a 150 MB practical guideline for in-browser files?",
                a: "That guideline protects your device browser tab from running out of RAM—not a paid restriction. Splitting giant scanned packets into smaller batches helps mobile devices stay responsive.",
              },
              {
                q: "Do AI PDF Summarizer, Chat, or Translator require a paid plan?",
                a: "No. Local extractive summarization, study notes, and BM25 document Q&A work offline for free with no API key. If you choose optional external Cloud LLM mode, you may supply your own Gemini or OpenAI key or use supported Chrome on-device translation.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
