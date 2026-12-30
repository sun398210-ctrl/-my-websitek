import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ChevronRight, Home } from "lucide-react";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  SITE_URL,
  SUPPORT_EMAIL,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Disclaimer & Advertising Disclosure",
  description:
    "Read PDF-Converter7 disclosures covering client-side PDF processing, educational guides, authorized decryption, AI verification, and AdSense ads.",
  path: "/disclaimer",
  keywords: [
    "PDF-Converter7 disclaimer",
    "online PDF converter disclaimer",
    "document processing disclaimer",
  ],
});

export default function DisclaimerPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Disclaimer", path: "/disclaimer" },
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
            Disclaimer
          </span>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Disclaimer
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 13, 2026 · PDF-Converter7 ({SITE_URL})
            </p>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          The PDF utilities and tutorials provided on <strong>PDF-Converter7</strong> are
          offered for lawful productivity and educational purposes. By using this site, you
          acknowledge the disclosures outlined below.
        </p>

        <div className="space-y-4">
          {[
            {
              title: "1. Browser Processing & Source File Backups",
              body: "Because core tools execute locally inside your browser memory, performance and capacity depend on your device RAM, browser engine, and source PDF complexity. Heavily scanned, malformed, or subset-font PDFs may render differently when converted to editable formats. Always retain backups of original documents and visually verify exported files.",
            },
            {
              title: "2. Password Protection & Authorized Unlocking Only",
              body: "Unlock PDF strictly requires valid password entry and user confirmation of legal ownership or authorization. PDF-Converter7 does not support bypassing DRM or cracking unauthorized third-party passwords.",
            },
            {
              title: "3. Not Legal, Financial, Tax, or Compliance Advice",
              body: "Nothing published on PDF-Converter7—including electronic signature tutorials, redaction guides, privacy notes, or blog posts—constitutes formal legal, financial, or regulatory counsel. Consult qualified counsel when specific filing statutes (e.g., notarization or PKCS#7 digital certificates) apply.",
            },
            {
              title: "4. AI Summary & Translation Verification",
              body: "Automated summaries, extracted tables, OCR transcripts, and translations accelerate review but can contain recognition or phrasing imperfections. Always double-check critical numbers, legal clauses, names, and dates against the source PDF.",
            },
            {
              title: "5. External Links & Advertising",
              body: "PDF-Converter7 displays Google AdSense advertisements (ca-pub-5592778246694287) and a single in-page Adsterra native banner unit (served via bauval.org) on public pages only—login, account, and admin screens stay ad-free, and pop-up social-bar overlays and adult ad categories remain disabled. External standards documentation (ISO, ECMA, Mozilla, OWASP) and ad networks follow their own privacy policies and terms.",
            },
            {
              title: "6. Device Memory Constraints & Large Document Stability",
              body: "Browser-based PDF rendering, OCR scanning, and target-size image recompression allocate temporary memory inside your browser process. On older smartphones or devices with limited RAM, opening multiple large scanned files simultaneously may trigger browser tab reloads. Splitting oversized PDFs into smaller batches first helps maintain reliability.",
            },
            {
              title: "7. Educational & Localized Content Accuracy",
              body: "Tutorials and multi-language guides are published for general informational assistance and updated periodically as web standards and browser APIs evolve. Features, supported file formats, and third-party portal upload limits (such as university or government KB caps) should always be double-checked against the destination portal's latest guidelines.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {sec.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <p className="text-xs text-slate-500">
          Questions? Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-blue-600 underline">
            {SUPPORT_EMAIL}
          </a>{" "}
          or visit our{" "}
          <Link href="/contact" className="text-blue-600 underline">
            Contact Us
          </Link>{" "}
          page.
        </p>
      </div>
    </div>
  );
}
