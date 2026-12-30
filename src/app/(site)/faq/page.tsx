import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, HelpCircle, Home, Sparkles } from "lucide-react";
import { FaqHelpCenterClient, type FaqEntry } from "@/components/FaqHelpCenterClient";
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from "@/lib/seo";
import { POPULAR_TOOL_SLUGS, TOOLS } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ & Help Center — Questions About PDF-Converter7",
  description:
    "Help Center covering browser PDF privacy, file size limits, PDF to Word formatting, Excel extraction, OCR, QPDF decryption, redaction, and troubleshooting.",
  path: "/faq",
  keywords: [
    "PDF-Converter7 FAQ",
    "PDF help center",
    "is PDF-Converter7 safe",
    "browser PDF converter FAQ",
    "PDF to Word formatting",
    "OCR PDF free",
  ],
});

const FAQ_ITEMS: FaqEntry[] = [
  {
    category: "Privacy & Security",
    q: "Does PDF-Converter7 upload my documents to an external server?",
    a: `42 core tools—including PDF to Word, PDF to Excel, Merge, Split, Compress, Word/Excel/PPT/JPG/PNG/HEIC to PDF, Edit PDF, AcroForm Filling, Signing, Protect (QPDF AES-256), Unlock (QPDF), and Irreversible Redaction—run directly inside your browser memory (RAM). Our 4 hybrid AI workflows default to local offline algorithms (extractive summarization, BM25 Q&A, Tesseract OCR) and only contact the optional HTTPS API endpoint if you explicitly select Cloud LLM or Server Translation.`,
    relatedHref: "/privacy-policy",
    relatedLabel: "Read Privacy & Security Architecture",
  },
  {
    category: "Privacy & Security",
    q: "Are PDF-Converter7 outputs watermark-free?",
    a: "Yes. Every converted document, merged packet, compressed PDF, spreadsheet, slide deck, or image exports cleanly without promotional stamps or watermarks.",
    relatedHref: "/tools",
    relatedLabel: "Browse All PDF Tools",
  },
  {
    category: "Privacy & Security",
    q: "What is the difference between Redact PDF and Whiteout in Edit PDF?",
    a: "Whiteout visually masks text with white ink layers, whereas Redact Sensitive Information permanently flattens and rasterizes the redacted pages so underlying character strings can never be selected, copied, or searched afterward.",
    relatedHref: "/redact-pdf",
    relatedLabel: "Open Redact Sensitive Information Tool",
  },
  {
    category: "Privacy & Security",
    q: "Can Unlock PDF bypass forgotten or unknown passwords?",
    a: "No. Unlock PDF requires you to confirm legal authorization and supply the valid password. No browser tool should attempt unauthorized bypassing of third-party encryption.",
    relatedHref: "/unlock-pdf",
    relatedLabel: "Open Unlock PDF Tool",
  },
  {
    category: "Privacy & Security",
    q: "How are passwords applied in Protect PDF?",
    a: "Protect PDF encrypts documents locally using QPDF WebAssembly AES-256 / RC4 encryption, allowing you to require a document-open user password and restrict printing or copying without uploading files.",
    relatedHref: "/protect-pdf",
    relatedLabel: "Open Protect PDF Tool",
  },
  {
    category: "File Limits & Formats",
    q: "How many tools does PDF-Converter7 include?",
    a: `PDF-Converter7 includes ${TOOLS.length} dedicated working utilities organized across 6 categories: PDF Conversion, Organization, Optimization, Editing, Security, and AI PDF Intelligence.`,
    relatedHref: "/tools",
    relatedLabel: `Explore All ${TOOLS.length} Tools`,
  },
  {
    category: "File Limits & Formats",
    q: "Are there any paid plans, Pro tiers, or locked HD features?",
    a: "No. Every PDF-Converter7 tool across all six categories—including 300 DPI Print HD image exports, custom and target-size compression, batch ZIP downloads, OCR, and QPDF encryption—is 100% free with zero registration required. The 150 MB browser-RAM guideline exists purely to keep device memory responsive.",
    relatedHref: "/pricing",
    relatedLabel: "View Free Access Details",
  },
  {
    category: "File Limits & Formats",
    q: "What image and Office document formats are supported?",
    a: "You can convert DOCX/DOC to PDF, XLSX/XLS/CSV to PDF, PPTX to PDF, and JPG, JPEG, PNG, WEBP, GIF, BMP, or Apple HEIC/HEIF photos into clean multi-page PDF documents.",
    relatedHref: "/heic-to-pdf",
    relatedLabel: "Try HEIC to PDF Converter",
  },
  {
    category: "Conversion & OCR",
    q: "Why did PDF to Word or PDF to Excel say 'No selectable text detected'?",
    a: "Scanned paper documents and camera snapshots store flat pixel images rather than encoded digital fonts. Run your scan through OCR PDF (powered by Tesseract WebAssembly) first to recognize editable characters.",
    relatedHref: "/ocr-pdf",
    relatedLabel: "Open OCR PDF (Tesseract WASM)",
  },
  {
    category: "Conversion & OCR",
    q: "How do PDF to Excel and Extract Tables preserve numbers cleanly?",
    a: "Our spatial clustering parser aligns row Y baselines and column X anchors, writing clean integers and comma-formatted numbers natively as numeric OpenXML cells in .xlsx alongside UTF-8 .csv, JSON, and Markdown exports.",
    relatedHref: "/pdf-to-excel",
    relatedLabel: "Open PDF to Excel Tool",
  },
  {
    category: "Conversion & OCR",
    q: "How does AI PDF Translation work and can it translate offline?",
    a: "Our PDF Translator includes a free built-in offline phrase/gloss mode plus an optional Server Translation API mode (sent only when selected). It extracts page paragraphs cleanly so you can export translated text or rebuilt PDFs.",
    relatedHref: "/pdf-translator",
    relatedLabel: "Open PDF Translator Tool",
  },
  {
    category: "Editing & Forms",
    q: "Can I reorder, rotate, delete, or duplicate pages interactively?",
    a: "Yes. Visual organization workspaces render thumbnails locally in Canvas so you can drag/move, rotate in 90-degree increments, duplicate, delete, or extract selected pages into a new clean PDF.",
    relatedHref: "/organize-pdf",
    relatedLabel: "Open Organize PDF Workspace",
  },
  {
    category: "Editing & Forms",
    q: "Does Fill PDF Forms detect interactive AcroForm fields automatically?",
    a: "Yes. When you open a fillable PDF form, PDF-Converter7 inspects embedded AcroForm text inputs, checkboxes, radio groups, and dropdown fields so you can populate values and save either an editable or flattened PDF.",
    relatedHref: "/fill-pdf-forms",
    relatedLabel: "Open Fill PDF Forms Tool",
  },
  {
    category: "Troubleshooting",
    q: "Can I use PDF-Converter7 on iPhone, Android, Chromebook, Mac, and Windows?",
    a: "Yes. Every tool uses standard web APIs, HTML5 Canvas, Pointer Events, and WebAssembly inside Chrome, Safari, Edge, and Firefox without software downloads.",
    relatedHref: "/blog",
    relatedLabel: "Read Step-by-Step Tutorials",
  },
  {
    category: "Troubleshooting",
    q: "Why does browser processing slow down on 200+ page image PDFs?",
    a: "Heavy WebAssembly compression, OCR rasterization, and thumbnail generation run inside your browser tab memory (RAM). For very large multi-hundred-page scans, split the PDF into 20–40 page batches first or compress pages progressively.",
    relatedHref: "/split-pdf",
    relatedLabel: "Open Split PDF Tool",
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

        <FaqHelpCenterClient items={FAQ_ITEMS} />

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
