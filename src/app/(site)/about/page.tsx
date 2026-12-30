import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cpu, FileCheck2, Lock, Sparkles, Zap } from "lucide-react";
import { buildBreadcrumbSchema, buildPageMetadata, SITE_URL } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "About Us — Private Browser PDF Tools",
  description:
    `Learn how PDF-Converter7 runs ${TOOLS.length} fast, private PDF conversion, compression, OCR, signing, and editing tools inside your browser without uploads.`,
  path: "/about",
});

export default function AboutPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Sparkles className="w-3.5 h-3.5" />
            About PDF-Converter7
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Fast, Private PDF Tools Built for Modern Browsers
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>PDF-Converter7</strong> ({SITE_URL}) is an all-in-one digital document
            suite featuring {TOOLS.length} specialized tools and practical step-by-step
            educational tutorials. Our focus is keeping routine PDF workflows rapid, clean,
            and privacy-respecting without forcing software installs or risky file uploads.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            {
              icon: Lock,
              title: "Client-Side Document Privacy",
              text: "Core tools—including PDF to Word, Excel, PowerPoint, Merge, Split, Compress, Sign, Protect, Unlock, and Redact—execute in browser RAM via pdf-lib, PDF.js, QPDF WebAssembly, and Tesseract OCR.",
            },
            {
              icon: Zap,
              title: "Zero Waiting Queues",
              text: "Skipping mandatory remote upload queues for everyday conversions reduces latency on slow or cellular networks and prevents third-party retention risks.",
            },
            {
              icon: FileCheck2,
              title: "Authentic Multi-Format Output",
              text: "Outputs are constructed cleanly as real OpenXML .docx, .xlsx, and .pptx documents, lossless PDF page trees, UTF-8 text, or crisp DPI-controlled images—never watermarked.",
            },
            {
              icon: Cpu,
              title: "Transparent Hybrid AI Architecture",
              text: "Local BM25 Q&A and extractive summarization run offline; optional Cloud LLM or neural translation requests explicitly notify you and never archive source files.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
              >
                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-3" />
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-9 shadow-2xs space-y-5">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Engineering Architecture &amp; Editorial Standards
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Many free PDF websites force visitors to wait while personal contracts, medical
            records, or academic forms are transmitted to remote servers, queued behind ads,
            and stamped with watermarks. PDF-Converter7 takes a privacy-first engineering
            approach: routine conversions, compression, cropping, page organization, signing,
            and AES-256 encryption execute directly inside your browser sandbox using open
            libraries such as <code>pdf-lib</code>, Mozilla <code>PDF.js</code>,{" "}
            <code>QPDF WebAssembly</code>, <code>heic2any</code>, and{" "}
            <code>Tesseract.js</code>.
          </p>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Alongside our {TOOLS.length} interactive tools, our editorial desks—the{" "}
            <strong>PDF-Converter7 Document Engineering Desk</strong>,{" "}
            <strong>Security &amp; Compliance Desk</strong>, and{" "}
            <strong>Editorial &amp; Productivity Desk</strong>, together with staff writer{" "}
            <strong>Zaman</strong> (PDF Tools &amp; Technology Writer)—maintain original
            educational tutorials across 26 languages so students, job seekers, and small
            business teams understand formatting trade-offs, government portal size limits
            (such as KB-capped PDF uploads), OCR workflow limits, and digital security best
            practices. We never publish fabricated statistics, fake customer testimonials, or
            deceptive download buttons, and we clearly label when an optional AI feature uses
            cloud inference versus offline processing.
          </p>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Link href="/privacy-policy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="hover:underline">
              Terms of Service
            </Link>
            <Link href="/disclaimer" className="hover:underline">
              Disclaimer &amp; Ad Disclosure
            </Link>
            <Link href="/data-deletion" className="hover:underline">
              Data Deletion Transparency
            </Link>
            <Link href="/faq" className="hover:underline">
              Help Center &amp; FAQ
            </Link>
            <Link href="/contact" className="hover:underline">
              Contact Support
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-extrabold">Ready to get started?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Browse all {TOOLS.length} browser PDF tools or read our step-by-step guides.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 transition-colors"
            >
              Browse Tools
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition-colors"
            >
              Read Blog Guides
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
