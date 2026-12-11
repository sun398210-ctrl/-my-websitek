import type { Metadata } from "next";
import Link from "next/link";
import { FileCheck2, Scale, ShieldCheck } from "lucide-react";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions — Free PDF Converter Usage Rules",
  description:
    "Read PDFMaster Terms and Conditions: tool is free for personal use, users are responsible for their own files, we are not responsible for data loss, and terms may be updated anytime.",
  path: "/terms",
  keywords: [
    "PDFMaster terms and conditions",
    "PDFMaster terms of service",
    "PDF converter usage rules",
  ],
});

export default function TermsPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms and Conditions", path: "/terms" },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/50 via-white to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-2xs">
          <Scale className="w-3.5 h-3.5 text-blue-600" />
          Terms and Conditions
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-xs font-medium text-slate-500">
          Last updated: December 11, 2026 · Website:{" "}
          <Link href="/" className="text-blue-600 hover:underline">
            https://pdf-converter7.vercel.app
          </Link>
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Welcome to PDFMaster. By accessing or using our website and browser-based
          PDF tools, you agree to the following Terms and Conditions. Please read
          them carefully before using any converter.
        </p>

        <div className="mt-10 space-y-6">
          {[
            {
              title: "1. Free for Personal Use",
              body: "PDFMaster (https://pdf-converter7.vercel.app) is free for personal use without requiring signup. Students, teachers, and everyday users may convert, merge, split, and compress documents directly in their web browser. Optional paid upgrades apply only if you choose an unlimited Pro plan.",
            },
            {
              title: "2. User Responsibility for Own Files",
              body: "Every user is fully responsible for their own files. Because all PDF processing happens locally in your own web browser and we do not collect, store, or review your documents, you must ensure you have the legal right or permission to convert, merge, or modify any file you load into the tool.",
            },
            {
              title: "3. Not Responsible for Data Loss",
              body: "Our PDF tools are provided on an 'as is' and 'as available' basis. While we work hard to deliver fast and reliable browser conversions, we are not responsible for data loss, formatting changes, browser crashes, or file corruption. Always keep a backup copy of your important original files before converting, merging, or compressing.",
            },
            {
              title: "4. Acceptable & Lawful Use",
              body: "You agree to use PDFMaster strictly for lawful purposes and not to process illegal content, distribute malware, or attempt to disrupt website hosting, analytics, or advertising services.",
            },
            {
              title: "5. Advertising & Third-Party Services",
              body: "To keep our tools free, PDFMaster uses Google AdSense and analytics services, which may use cookies as described in our Privacy Policy. We are not responsible for external websites linked through advertisements.",
            },
            {
              title: "6. Updates to These Terms Anytime",
              body: "We reserve the right to update or modify these Terms and Conditions anytime without prior notice. Any changes take effect immediately once posted on this page, and continued use of the website means you accept the updated terms.",
            },
            {
              title: "7. Contact Us",
              body: "If you have questions about these Terms and Conditions, email us at support@pdf-converter7.vercel.app or visit our Contact Us page.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:border-blue-200 transition-colors"
            >
              <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-blue-100" />
            <div>
              <h2 className="text-lg font-bold">Need Clarification or Support?</h2>
              <p className="text-sm text-blue-100 mt-1">
                Review our{" "}
                <Link href="/privacy-policy" className="underline font-semibold">
                  Privacy Policy
                </Link>{" "}
                or send a message to{" "}
                <a
                  href="mailto:support@pdf-converter7.vercel.app"
                  className="underline font-semibold"
                >
                  support@pdf-converter7.vercel.app
                </a>
                .
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/contact"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50 transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              All PDF Tools
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
