import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Crown, Home } from "lucide-react";
import { PricingCards } from "@/components/PricingCards";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing & Plans — Free PDF Tools & Pro Preview",
  description:
    "Compare PDF-Converter7 Free (no signup required across 44 browser PDF tools) and Pro Workspace Preview (higher file limits, unlimited batch tools, $0 during preview).",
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
      </div>
    </div>
  );
}
