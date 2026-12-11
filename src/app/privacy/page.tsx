import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — Zero Server Uploads",
  description:
    "PDFMaster Privacy Policy: All PDF conversions run 100% locally in your browser without uploading or storing your documents.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
        <ShieldCheck className="w-3.5 h-3.5" />
        Privacy Policy
      </div>

      <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
        Your Documents Never Leave Your Device
      </h1>
      <p className="mt-2 text-xs font-medium text-slate-500">
        Last updated: December 6, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm sm:text-base leading-relaxed text-slate-600">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            1. Local Browser Processing
          </h2>
          <p>
            PDFMaster performs all PDF, Word, image, and text conversions entirely
            client-side inside your browser using JavaScript, HTML5 Canvas,{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">pdf-lib</code>, and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">pdfjs-dist</code>.
            We never upload your files to any external server or cloud storage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            2. Local Storage &amp; Daily Quota
          </h2>
          <p>
            To keep track of the Free plan&apos;s daily conversion allowance (2
            files/day) and optional account session preferences, PDFMaster stores
            minimal state locally in your browser&apos;s{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">localStorage</code>.
            You can clear this at any time from your browser settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            3. No Signup Needed for Free Tools
          </h2>
          <p>
            You do not have to share an email address, name, or payment details to
            use any of our 8 PDF tools on the Free plan.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Questions?</h2>
          <p>
            If you have any questions about how PDFMaster handles privacy, visit our{" "}
            <Link href="/contact" className="font-semibold text-blue-600 hover:underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
