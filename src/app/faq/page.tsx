import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, HelpCircle, Home, Sparkles } from "lucide-react";
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from "@/lib/seo";
import { POPULAR_TOOL_SLUGS, TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ — Frequently Asked Questions About PDF-Converter7",
  description:
    "Clear answers about PDF-Converter7 privacy, offline browser processing, file limits, PDF to Word, Excel extraction, OCR, QPDF decryption, redaction, and accounts.",
  path: "/faq",
  keywords: [
    "PDF-Converter7 FAQ",
    "is PDF-Converter7 safe",
    "browser PDF converter FAQ",
    "PDF to Word formatting",
    "OCR PDF free",
  ],
});

const FAQ_ITEMS = [
  {
    q: "Does PDF-Converter7 upload my documents to an external server?",
    a: "All core tools—PDF to Word, PDF to Excel, Merge, Split, Compress, Word/Excel/PPT/JPG/PNG to PDF, Edit PDF, AcroForm Filling, Signing, Protect, Unlock (QPDF), Irreversible Redaction, and Local OCR/BM25 Q&A—run directly inside your browser memory (RAM). Only optional Cloud LLM / Server AI Translation modes send selected text excerpts over HTTPS when explicitly chosen.",
  },
  {
    q: "Are PDF-Converter7 outputs watermark-free?",
    a: "Yes. Every converted document, merged packet, compressed PDF, spreadsheet, slide deck, or image exports cleanly without promotional stamps or watermarks.",
  },
  {
    q: "How many tools does PDF-Converter7 include?",
    a: `PDF-Converter7 includes ${TOOLS.length} dedicated working utilities organized across 6 categories: PDF Conversion, Organization, Optimization, Editing, Security, and AI PDF Intelligence.`,
  },
  {
    q: "What is the difference between Redact PDF and Whiteout in Edit PDF?",
    a: "Whiteout visually masks text with white ink layers, whereas Redact Sensitive Information permanently flattens and rasterizes the redacted pages so underlying character strings can never be selected, copied, or searched afterward.",
  },
  {
    q: "Can Unlock PDF bypass forgotten or unknown passwords?",
    a: "No. Unlock PDF requires you to confirm legal authorization and supply the valid password. No browser tool should attempt unauthorized bypassing of third-party encryption.",
  },
  {
    q: "Why did PDF to Word or PDF to Excel say 'No selectable text detected'?",
    a: "Scanned paper documents and camera snapshots store flat pixel images rather than encoded digital fonts. Run your scan through OCR PDF (powered by Tesseract WebAssembly) first to recognize editable characters.",
  },
  {
    q: "How do PDF to Excel and Extract Tables preserve numbers cleanly?",
    a: "Our spatial clustering parser aligns row Y baselines and column X anchors, writing clean integers and comma-formatted numbers natively as numeric OpenXML cells in .xlsx alongside UTF-8 .csv, JSON, and Markdown exports.",
  },
  {
    q: "Can I use PDF-Converter7 on iPhone, Android, Chromebook, Mac, and Windows?",
    a: "Yes. Every tool uses standard web APIs, HTML5 Canvas, Pointer Events, and WebAssembly inside Chrome, Safari, Edge, and Firefox without software downloads.",
  },
  {
    q: "What are Free Plan vs Pro Preview limits?",
    a: "Free users can process files right away without registration (default 5 daily local runs up to 25 MB/file). Pro Preview demonstrates unlocked daily limits and larger local file caps without taking real payment until billing is configured.",
  },
];

export default function FaqPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  const faqSchema = buildFaqSchema(
    FAQ_ITEMS.map((i) => ({ question: i.q, answer: i.a }))
  );

  const quickTools = TOOLS.filter((t) => POPULAR_TOOL_SLUGS.slice(0, 8).includes(t.slug));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mx-auto max-w-4xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">FAQ</span>
        </nav>

        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <HelpCircle className="w-3.5 h-3.5" />
            Help Center &amp; FAQ
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
            Honest technical details on how PDF-Converter7 processes, converts, secures,
            and deletes documents.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-base font-bold text-slate-900 dark:text-white">
                <span>{item.q}</span>
                <span className="text-blue-600 dark:text-blue-400 text-xl font-normal group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Sparkles className="w-4 h-4" />
            Popular Workspaces
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
            Jump Straight to a Tool
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {quickTools.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                {t.name}
                <ArrowRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
