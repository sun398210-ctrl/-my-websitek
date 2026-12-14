import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Crown, Home } from "lucide-react";
import { PricingCards } from "@/components/PricingCards";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing & Plans — Free & Pro Preview",
  description:
    "Compare PDF-Converter7 Free access across browser PDF tools (no signup, zero watermarks) with higher file-limit Pro Preview options.",
  path: "/pricing",
});

export default function PricingPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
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
            Pricing
          </span>
        </nav>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
            <Crown className="w-3.5 h-3.5" />
            Simple Transparent Plans
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Start Free Across All {TOOLS.length} Tools
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Use PDF-Converter7 every day without registration, or preview unlimited local
            batch mode inside your account dashboard.
          </p>
        </div>

        <PricingCards />

        <section className="mt-14 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 shadow-xs space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Transparent Plan Details &amp; Browser Processing Limits
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              PDF-Converter7 is designed so everyday document work remains accessible without
              subscription walls. Because all core conversions, merging, splitting, cropping,
              signing, redaction, and compression tools execute locally inside your browser RAM,
              free visitors enjoy unlimited daily tasks (up to 25 MB per file) with zero
              forced watermarks and zero account signup.
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Optional Pro Preview mode inside your account settings unlocks higher batch
              thresholds (up to 150 MB per file where device memory permits) and larger AI
              quotas when server-side inference is configured. No credit cards or automated
              billing charges are collected while Pro Preview remains free during platform
              expansion.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                q: "Do free users get watermarks on converted or compressed PDFs?",
                a: "Never. Every file downloaded from PDF-Converter7 is clean, watermark-free, and ready for university portals, job applications, or business contracts.",
              },
              {
                q: "Are credit cards required or charged in Pro Preview?",
                a: "No. Payment checkout is disabled until an official payment gateway is live, so switching to Pro Preview inside your dashboard costs nothing.",
              },
              {
                q: "Why is there a 25 MB default file guideline for free local jobs?",
                a: "Processing large multi-hundred-megabyte scanned PDFs inside mobile browser tabs can exhaust device memory. Keeping default files under 25 MB keeps performance smooth.",
              },
              {
                q: "Can I use AI PDF Summarizer or PDF Translator without a Pro account?",
                a: "Yes. Local extractive summarization and BM25 document Q&A work offline for free, and you can supply your own Gemini/OpenAI key or supported Chrome Translator anytime.",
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
