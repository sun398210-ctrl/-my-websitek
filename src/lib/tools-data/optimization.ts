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
    searchAliases: ["reduce pdf file size", "optimize pdf", "shrink pdf", "pdf compressor", "compress pdf to 100kb", "compress pdf to 200kb", "compress pdf to 500kb", "compress pdf to 1mb", "compress pdf for email", "compress pdf without losing quality"],
    seoTitle: "Compress PDF to 100KB, 200KB or 500KB Free — No Upload",
    seoDescription:
      "Compress PDFs to 100 KB, 200 KB, 500 KB, or custom KB limits online free. Lossless, balanced, or target-size optimization locally in browser—no uploads.",
    keywords: ["Compress PDF", "compress PDF to 100KB", "compress PDF to 200KB", "reduce PDF file size no upload", "optimize PDF free", "compress PDF for email", "compress PDF to 1MB", "compress PDF without losing quality"],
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
      {
        heading: "Choosing Between Lossless, Recommended, Extreme, and Target KB Modes",
        paragraphs: [
          "Different portals impose strict megabyte or kilobyte caps. Visa applications, university admissions systems, and government recruitment websites (such as UPSC, SSC, FPSC, PPSC, NTS, and IRCC) frequently reject uploads above 100 KB, 200 KB, 500 KB, or 2 MB. Picking the right compression profile prevents blurry signatures while meeting strict file-size rules.",
          "Lossless optimization removes redundant object streams, unused font subsets, and hidden metadata without touching page images or sharp vector typography. Recommended mode optimizes embedded images while keeping crisp readability. Target File Size mode offers one-click 100 KB, 200 KB, and 500 KB presets (plus a custom KB limit) that try lossless and vector-preserving reduction before falling back to tuned raster passes only when necessary.",
          "Custom sliders, extreme reduction, lossless mode, and target-KB presets all remain unlocked at zero price across PDF-Converter7's entire free platform.",
        ],
        bullets: [
          "Invoices, legal contracts, and resumes with selectable fonts benefit most from Lossless or Recommended profiles.",
          "Scanned property deeds, receipts, and camera photos inside a PDF see the largest percentage shrinkage.",
          "Inspect the live file-size comparison badge before saving so you know the exact kilobyte reduction achieved.",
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
      {
        question: "Can I shrink a PDF under 100 KB, 200 KB, or 500 KB for job or exam portals?",
        answer: "Yes. Select Target File Size mode and choose the 100 KB, 200 KB, or 500 KB preset (or type a custom KB cap down to 20 KB). The engine tries vector-preserving passes first before raster fallback.",
      },
      {
        question: "Does compression strip digital form fields or bookmarks?",
        answer: "Lossless optimization preserves structural metadata cleanly, while rasterized modes flatten visual layers into compact standalone pages suited for static archiving.",
      },
      {
        question: "How do I compress a large PDF for email or under 1 MB?",
        answer: "Use Recommended mode for balanced email attachments, or switch to Target File Size mode and enter 1024 KB (or pick 100/200/500 KB presets for portal uploads) while previewing exact byte savings locally.",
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
    searchAliases: ["bulk compress pdf", "compress multiple pdfs at once", "zip compressed pdfs", "batch pdf compressor free"],
    seoTitle: "Batch Compress Multiple PDFs Free — Shrink to One ZIP",
    seoDescription:
      "Compress multiple PDF files at once free with no signup. Inspect per-file savings and download every optimized PDF in one ZIP—100% local in browser.",
    keywords: ["Batch PDF compression", "batch compress multiple PDFs free", "bulk compress PDF ZIP", "compress multiple PDFs no upload"],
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
      {
        heading: "Practical Workflows for Bulk Document Archives",
        paragraphs: [
          "Accounting teams closing monthly books, HR departments collecting candidate dossiers, and students bundling semester lab reports often deal with dozens of oversized PDFs exported from scanners at 300 DPI or higher. Shrinking each attachment individually wastes valuable administrative time and invites missed files.",
          "Dropping an entire folder selection into the batch compressor processes every PDF sequentially inside your browser memory without uploading sensitive payroll records or ID scans to external servers. Once complete, the workspace displays per-file original megabytes, final kilobytes, and percentage saved side by side before packaging clean downloads into a single ZIP bundle.",
          "Multi-file optimization and bundled ZIP downloads impose zero paid ceiling—PDF-Converter7 provides every tool and batch option completely free.",
        ],
        bullets: [
          "Ideal for trimming email attachments so large multi-document quotes stay well below common 10 MB or 25 MB mail relay limits.",
          "Keeps original filenames intact inside the generated archive for straightforward filing and accounting reconciliation.",
          "Skip password-locked files safely or unlock authorized documents beforehand so every file in the queue succeeds cleanly.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many PDFs can I compress in one batch?",
        answer: "Every visitor can batch-process files completely free with zero daily caps, no paid Pro tier, and no checkout screens.",
      },
      {
        question: "Are batch compressed files uploaded to cloud workers?",
        answer: "No. Every document in the queue runs locally inside browser WebAssembly and canvas pipelines so client records stay private.",
      },
      {
        question: "What happens if one PDF in my queue is already tiny?",
        answer: "Each item runs through an automatic size check so already-compact vector PDFs keep their smaller original byte stream rather than inflating.",
      },
    ],
  }),
];
