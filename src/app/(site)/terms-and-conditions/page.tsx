import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileCheck, Home } from "lucide-react";
import { TermsContent } from "@/components/TermsContent";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions — PDF Tools Usage Policy",
  description:
    "PDF-Converter7 Terms of Service: authorized document usage rules, electronic signature guidance, and transparent service disclosures.",
  path: "/terms-and-conditions",
  keywords: [
    "PDF-Converter7 terms and conditions",
    "PDF tools terms of service",
    "terms of use",
  ],
});

export default function TermsAndConditionsPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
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
            Terms &amp; Conditions
          </span>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Terms of Service
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 13, 2026 · PDF-Converter7
            </p>
          </div>
        </div>

        <TermsContent />

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Service Updates, Availability &amp; Questions
          </h2>
          <p>
            PDF-Converter7 continuously updates client-side WebAssembly engines and tutorial
            content without notice to maintain browser compatibility, security, and accuracy.
            Core tools remain free for lawful personal, academic, and commercial document
            preparation without forced watermarks. If any provision of these Terms requires
            clarification or you wish to report misuse or copyright concerns, contact support
            via our{" "}
            <Link href="/contact" className="text-blue-600 dark:text-blue-400 underline">
              Contact Us
            </Link>{" "}
            page or review our{" "}
            <Link href="/disclaimer" className="text-blue-600 dark:text-blue-400 underline">
              Platform Disclaimer
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="text-blue-600 dark:text-blue-400 underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
