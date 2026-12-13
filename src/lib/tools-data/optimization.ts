import type { ToolDefinition } from "../tools-types";
import { defineTool } from "./helpers";

export const OPTIMIZATION_TOOLS: ToolDefinition[] = [
  defineTool({
    slug: "compress-pdf",
    category: "optimization",
    name: "Compress PDF",
    shortName: "Compress PDF",
    h1: "Free Online Compress PDF Tool",
    tagline: "Reduce PDF file size cleanly while preserving sharp readability",
    description:
      "Shrink oversized PDFs using Lossless object compaction, Recommended smart optimization, or Maximum reduction—never inflating already-small files.",
    fromLabel: "LARGE",
    toLabel: "SMALL",
    accept: ".pdf,application/pdf",
    acceptLabel: "One or more PDF files (.pdf)",
    multiple: true,
    minFiles: 1,
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeText: "Smart Size Guard",
    popular: true,
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["reduce pdf file size", "optimize pdf", "shrink pdf", "pdf compressor"],
    seoTitle: "Compress PDF Online Free — Reduce PDF Size Without Losing Readability",
    seoDescription:
      "Compress PDF files online free in seconds. Choose Lossless, Recommended, or Maximum compression with guaranteed size savings and browser privacy.",
    keywords: ["Compress PDF", "reduce PDF file size", "optimize PDF", "shrink PDF online"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["batch-compress-pdf", "merge-pdf", "split-pdf", "pdf-to-jpg"],
    steps: [
      { title: "Upload one or multiple PDFs", detail: "Drop a bulky PDF (or several files at once) into the compressor." },
      { title: "Pick compression level", detail: "Select Recommended for balanced quality, Maximum for smallest size, or Lossless to keep pure vector text." },
      { title: "Download smaller PDF", detail: "See exact byte savings and download your optimized PDF or ZIP immediately." },
    ],
    seoSections: [
      {
        heading: "How Smart PDF Compression Protects Readability",
        paragraphs: [
          "Email attachments and application portals frequently reject PDFs over 2 MB or 5 MB. PDF-Converter7 compares lossless object stream compaction (stripping redundant metadata and unused objects) against smart image optimization, and automatically guarantees your download is never larger than your original upload.",
        ],
        bullets: [
          "Three calibrated presets: Lossless, Recommended, and Maximum.",
          "Supports single files as well as multi-PDF batch compression into a ZIP.",
          "Zero server uploads: tax forms, CVs, and IDs stay on your device.",
        ],
      },
    ],
    faqs: [
      {
        question: "Will compressing a PDF make text blurry?",
        answer: "Lossless mode keeps vector text 100% untouched. Recommended mode preserves clean legibility at 1.35x scale while dramatically shrinking heavy embedded scans.",
      },
      {
        question: "Why did a 3 KB PDF stay the same size?",
        answer: "Tiny vector-only PDFs are already near minimum byte size. Our smart size guard detects when re-encoding would not help and keeps the smallest valid file.",
      },
    ],
  }),

  defineTool({
    slug: "batch-compress-pdf",
    category: "optimization",
    name: "Batch PDF Compression",
    shortName: "Batch Compress",
    h1: "Free Online Batch PDF Compression Tool",
    tagline: "Optimize multiple PDF documents simultaneously and download in one ZIP",
    description:
      "Queue multiple PDFs together, apply Lossless, Recommended, or Maximum compression across the batch, inspect per-file savings, and save all in one ZIP.",
    fromLabel: "PDFs",
    toLabel: "ZIP",
    accept: ".pdf,application/pdf",
    acceptLabel: "2+ PDF files (.pdf)",
    multiple: true,
    minFiles: 2,
    iconBg: "bg-teal-50 dark:bg-teal-950/60",
    iconColor: "text-teal-600 dark:text-teal-400",
    badgeText: "Multi-File Batch",
    processingMode: "browser-only",
    searchAliases: ["bulk compress pdf", "compress multiple pdfs at once", "zip compressed pdfs"],
    seoTitle: "Batch PDF Compression Online Free — Shrink Multiple PDFs to ZIP",
    seoDescription:
      "Compress multiple PDF files at once inside your browser. Compare per-file size savings and download every optimized PDF in a single ZIP.",
    keywords: ["Batch PDF compression", "bulk compress PDF", "compress multiple PDFs online"],
    sampleIds: ["quarterly-report", "appendix-pdf"],
    relatedSlugs: ["compress-pdf", "merge-pdf", "split-pdf", "organize-pdf"],
    steps: [
      { title: "Select multiple PDF files", detail: "Drop a folder's worth of PDF reports, invoices, or scans." },
      { title: "Choose batch preset", detail: "Apply Lossless, Recommended, or Maximum compression to the whole queue." },
      { title: "Download batch ZIP", detail: "Inspect individual byte savings and download every compressed PDF in one ZIP." },
    ],
    seoSections: [
      {
        heading: "Shrink Entire Project Folders Privately in One Pass",
        paragraphs: [
          "Compressing twenty client invoices or class handouts one by one wastes valuable time. Batch PDF Compression processes each file sequentially inside browser memory, tracks exact per-document savings, and packages everything cleanly into a ZIP archive.",
        ],
        bullets: [
          "Shows individual file-by-file size reductions alongside aggregate total savings.",
          "Download individual compressed PDFs or grab the entire ZIP archive.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many PDFs can I compress in one batch?",
        answer: "Free accounts can batch-process daily tasks; Pro removes daily caps for large document queues.",
      },
    ],
  }),
];
