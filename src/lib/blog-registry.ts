import type { AppLocale } from "@/i18n/locales";
import type { ToolSlug } from "./tools-types";

export interface BlogVisualGuideMeta {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Zero-based index into post.sections after which the diagram is rendered */
  afterSectionIndex: number;
}

export interface BlogRegistryEntry {
  sourceSlug: string;
  primaryKeyword: string;
  relatedToolSlug: ToolSlug;
  /** Exactly 3 genuinely topically related English blog slugs (no self-links) */
  relatedBlogSlugs: [string, string, string];
  visualGuide: BlogVisualGuideMeta;
}

/**
 * Central blog asset, keyword, and internal-linking registry covering all 26 English articles.
 * Each visual guide points to a unique, descriptive 1200x675 WebP file built from authentic
 * PDF-Converter7 workspace screenshots paired with original workflow/comparison diagrams.
 */
export const BLOG_REGISTRY: Record<string, BlogRegistryEntry> = {
  "how-to-convert-pdf-to-word": {
    sourceSlug: "how-to-convert-pdf-to-word",
    primaryKeyword: "PDF to Word",
    relatedToolSlug: "pdf-to-word",
    relatedBlogSlugs: [
      "word-to-pdf-complete-guide",
      "ocr-pdf-make-scanned-documents-searchable",
      "pdf-to-excel-extract-tables-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-word-step-by-step.webp",
      width: 1200,
      height: 675,
      alt: "Four-step PDF to Word conversion workflow paired with live PDF-Converter7 DOCX result preview",
      caption:
        "How Mozilla PDF.js reads fixed PDF coordinates and reconstructs flowing, editable OpenXML .docx paragraphs and tables locally in browser RAM.",
      afterSectionIndex: 1,
    },
  },
  "pdf-converter-complete-guide": {
    sourceSlug: "pdf-converter-complete-guide",
    primaryKeyword: "PDF Converter",
    relatedToolSlug: "pdf-to-word",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-word",
      "how-to-merge-pdf-online-free",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-converter-workflow-map.webp",
      width: 1200,
      height: 675,
      alt: "Bi-directional PDF conversion matrix showing export formats from PDF and input formats to PDF",
      caption:
        "Decision map connecting every common source format (Word, Excel, PowerPoint, JPG, PNG, HEIC) with the matching PDF-Converter7 browser tool.",
      afterSectionIndex: 0,
    },
  },
  "how-to-merge-pdf-online-free": {
    sourceSlug: "how-to-merge-pdf-online-free",
    primaryKeyword: "Merge PDF",
    relatedToolSlug: "merge-pdf",
    relatedBlogSlugs: [
      "how-to-split-pdf-pages",
      "organize-delete-number-pdf-pages-guide",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/merge-pdf-tutorial.webp",
      width: 1200,
      height: 675,
      alt: "Step-by-step Merge PDF tutorial showing queued sample PDFs combined losslessly into one 5-page file",
      caption:
        "Real browser output combining two sample PDFs (4.9 KB total) into one lossless 5-page file (4.2 KB) while preserving selectable text.",
      afterSectionIndex: 1,
    },
  },
  "how-to-compress-pdf-file": {
    sourceSlug: "how-to-compress-pdf-file",
    primaryKeyword: "Compress PDF",
    relatedToolSlug: "compress-pdf",
    relatedBlogSlugs: [
      "how-to-merge-pdf-online-free",
      "jpg-to-pdf-complete-guide",
      "how-to-make-pdf-from-mobile",
    ],
    visualGuide: {
      src: "/images/blog/guides/compress-pdf-before-after.webp",
      width: 1200,
      height: 675,
      alt: "Before-and-after Compress PDF comparison reducing a 54 KB photo PDF by 35% to 35 KB with portal KB presets",
      caption:
        "Verified sample compression (54 KB → 35 KB, 35% saved) using vector-preserving optimization alongside 100 KB–2 MB portal caps and Smart Size Guard.",
      afterSectionIndex: 1,
    },
  },
  "word-to-pdf-complete-guide": {
    sourceSlug: "word-to-pdf-complete-guide",
    primaryKeyword: "Word to PDF",
    relatedToolSlug: "word-to-pdf",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-word",
      "sign-pdf-online-guide",
      "protect-pdf-password-security-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/word-to-pdf-workflow.webp",
      width: 1200,
      height: 675,
      alt: "Word to PDF format-lock comparison and live result converting project-proposal-template.docx to PDF",
      caption:
        "Converting .docx files locally locks headings, tables, and margins so resumes and contracts never reflow across recipients' computers.",
      afterSectionIndex: 1,
    },
  },
  "how-to-convert-pdf-to-jpg": {
    sourceSlug: "how-to-convert-pdf-to-jpg",
    primaryKeyword: "PDF to JPG",
    relatedToolSlug: "pdf-to-jpg",
    relatedBlogSlugs: [
      "pdf-to-png-guide",
      "pdf-to-image-extract-guide",
      "jpg-to-pdf-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-jpg-dpi-comparison.webp",
      width: 1200,
      height: 675,
      alt: "PDF to JPG DPI preset comparison at 72, 144, and 216 DPI with live 3-page white-backdrop export",
      caption:
        "White-background canvas rendering prevents black transparent artifacts; 144 DPI produces crisp 1190×1683 px A4 JPG frames bundled in a ZIP.",
      afterSectionIndex: 1,
    },
  },
  "jpg-to-pdf-complete-guide": {
    sourceSlug: "jpg-to-pdf-complete-guide",
    primaryKeyword: "JPG to PDF",
    relatedToolSlug: "jpg-to-pdf",
    relatedBlogSlugs: [
      "how-to-convert-image-to-pdf",
      "heic-to-pdf-convert-iphone-photos-guide",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/jpg-to-pdf-page-layout.webp",
      width: 1200,
      height: 675,
      alt: "JPG to PDF auto-orientation workflow turning portrait and landscape camera photos into A4 or Letter PDF",
      caption:
        "Automatic portrait/landscape detection matches camera aspect ratios cleanly before assembling A4, US Letter, or zero-margin Fit PDFs.",
      afterSectionIndex: 1,
    },
  },
  "how-to-edit-pdf-online": {
    sourceSlug: "how-to-edit-pdf-online",
    primaryKeyword: "Edit PDF Online",
    relatedToolSlug: "edit-pdf",
    relatedBlogSlugs: [
      "pdf-editor-free-guide",
      "sign-pdf-online-guide",
      "how-to-convert-pdf-to-word",
    ],
    visualGuide: {
      src: "/images/blog/guides/edit-pdf-canvas-tools.webp",
      width: 1200,
      height: 675,
      alt: "Interactive Edit PDF Online workspace showing Text, Whiteout, Highlight, Draw, Shapes, and Undo/Redo controls",
      caption:
        "Direct visual canvas editing inside browser RAM lets you place text, whiteout patches, highlights, arrows, and logos without watermarks.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-excel-extract-tables-guide": {
    sourceSlug: "pdf-to-excel-extract-tables-guide",
    primaryKeyword: "PDF to Excel",
    relatedToolSlug: "pdf-to-excel",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-word",
      "ocr-pdf-make-scanned-documents-searchable",
      "pdf-to-text-extract-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-excel-table-extraction.webp",
      width: 1200,
      height: 675,
      alt: "Spatial PDF to Excel table extraction turning coordinates into numeric OpenXML XLSX worksheets",
      caption:
        "Live extraction output showing 3 worksheets, 26 aligned rows, and real numeric cells formatted cleanly for Excel formulas and CSV exports.",
      afterSectionIndex: 1,
    },
  },
  "how-to-split-pdf-pages": {
    sourceSlug: "how-to-split-pdf-pages",
    primaryKeyword: "Split PDF",
    relatedToolSlug: "split-pdf",
    relatedBlogSlugs: [
      "how-to-merge-pdf-online-free",
      "organize-delete-number-pdf-pages-guide",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/split-pdf-three-modes.webp",
      width: 1200,
      height: 675,
      alt: "Split PDF interface showing Extract Ranges, Burst Every Page ZIP, and Equal Chunks thumbnail modes",
      caption:
        "Three lossless splitting modes preserve vector text, fonts, and hyperlinks without blurry Print-to-PDF re-encoding.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-png-guide": {
    sourceSlug: "pdf-to-png-guide",
    primaryKeyword: "PDF to PNG",
    relatedToolSlug: "pdf-to-png",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-jpg",
      "pdf-to-image-extract-guide",
      "how-to-convert-image-to-pdf",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-png-transparency-comparison.webp",
      width: 1200,
      height: 675,
      alt: "PDF to PNG lossless graphic comparison and optional transparent background mode",
      caption:
        "Lossless DEFLATE PNG keeps vector diagrams, logos, and crisp typography artifact-free with optional transparent canvas backing.",
      afterSectionIndex: 1,
    },
  },
  "pdf-editor-free-guide": {
    sourceSlug: "pdf-editor-free-guide",
    primaryKeyword: "PDF Editor Free",
    relatedToolSlug: "edit-pdf",
    relatedBlogSlugs: [
      "how-to-edit-pdf-online",
      "best-free-pdf-tools-in-2026",
      "sign-pdf-online-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/free-pdf-editor-comparison.webp",
      width: 1200,
      height: 675,
      alt: "Decision matrix comparing direct overlay editing, interactive form filling, and DOCX paragraph reflow",
      caption:
        "Choose between Edit PDF Online, Fill PDF Forms, Sign PDF, Redact PDF, or PDF to Word reflow—all locally with zero watermarks.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-ppt-powerpoint-guide": {
    sourceSlug: "pdf-to-ppt-powerpoint-guide",
    primaryKeyword: "PDF to PPT",
    relatedToolSlug: "pdf-to-ppt",
    relatedBlogSlugs: [
      "pdf-converter-complete-guide",
      "pdf-to-png-guide",
      "how-to-convert-pdf-to-word",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-ppt-slide-modes.webp",
      width: 1200,
      height: 675,
      alt: "PDF to PowerPoint comparison between Editable Text Slides and Exact Visual 16:9 slide modes",
      caption:
        "Pick Editable Text mode for rewriting bullet frames or Exact Visual mode to preserve complex charts and gradients inside .pptx decks.",
      afterSectionIndex: 1,
    },
  },
  "how-to-remove-pdf-password": {
    sourceSlug: "how-to-remove-pdf-password",
    primaryKeyword: "Unlock PDF",
    relatedToolSlug: "unlock-pdf",
    relatedBlogSlugs: [
      "protect-pdf-password-security-guide",
      "how-to-merge-pdf-online-free",
      "best-free-pdf-tools-in-2026",
    ],
    visualGuide: {
      src: "/images/blog/guides/unlock-pdf-qpdf-flow.webp",
      width: 1200,
      height: 675,
      alt: "Authorized QPDF WebAssembly Unlock PDF workflow showing open vs owner password removal",
      caption:
        "Authorized decryption runs entirely inside browser RAM using QPDF WebAssembly—only when you confirm permission and supply the valid password.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-text-extract-guide": {
    sourceSlug: "pdf-to-text-extract-guide",
    primaryKeyword: "PDF to Text",
    relatedToolSlug: "pdf-to-text",
    relatedBlogSlugs: [
      "ocr-pdf-make-scanned-documents-searchable",
      "pdf-translator-multilingual-guide",
      "pdf-to-excel-extract-tables-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-text-reading-order.webp",
      width: 1200,
      height: 675,
      alt: "PDF to Text reading-order extraction pipeline producing clean UTF-8 copyable text",
      caption:
        "Coordinate-sorted line assembly eliminates broken line wraps and scrambled columns when extracting plain UTF-8 text from multi-page PDFs.",
      afterSectionIndex: 1,
    },
  },
  "how-to-convert-image-to-pdf": {
    sourceSlug: "how-to-convert-image-to-pdf",
    primaryKeyword: "Image to PDF",
    relatedToolSlug: "image-to-pdf",
    relatedBlogSlugs: [
      "jpg-to-pdf-complete-guide",
      "heic-to-pdf-convert-iphone-photos-guide",
      "how-to-make-pdf-from-mobile",
    ],
    visualGuide: {
      src: "/images/blog/guides/image-to-pdf-multi-up-grids.webp",
      width: 1200,
      height: 675,
      alt: "Multi-format Image to PDF studio diagram showing WebP, PNG, SVG, HEIC normalization and 2-up/4-up grids",
      caption:
        "Normalize mixed WebP, SVG, GIF, BMP, PNG, JPG, and HEIC images locally and arrange 1-up, 2-up ID pairs, or 4-up contact proof sheets.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-image-extract-guide": {
    sourceSlug: "pdf-to-image-extract-guide",
    primaryKeyword: "PDF to Image",
    relatedToolSlug: "pdf-to-image",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-jpg",
      "pdf-to-png-guide",
      "how-to-convert-image-to-pdf",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-image-xobject-vs-render.webp",
      width: 1200,
      height: 675,
      alt: "Comparison between extracting embedded Image XObjects and rendering full PDF pages to WebP, PNG, or JPG",
      caption:
        "Pull original embedded photos directly without page margins—or switch to full-page rendering when graphics are drawn as pure PDF vectors.",
      afterSectionIndex: 1,
    },
  },
  "sign-pdf-online-guide": {
    sourceSlug: "sign-pdf-online-guide",
    primaryKeyword: "Sign PDF Online",
    relatedToolSlug: "sign-pdf",
    relatedBlogSlugs: [
      "protect-pdf-password-security-guide",
      "how-to-edit-pdf-online",
      "word-to-pdf-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/sign-pdf-signature-modes.webp",
      width: 1200,
      height: 675,
      alt: "Sign PDF Online interface showing Draw, Type, and Upload electronic signature modes with legal scope notice",
      caption:
        "Embed drawn, cursive typed, or transparent PNG electronic visual signatures locally without uploading contracts or signature files.",
      afterSectionIndex: 1,
    },
  },
  "protect-pdf-password-security-guide": {
    sourceSlug: "protect-pdf-password-security-guide",
    primaryKeyword: "Protect PDF",
    relatedToolSlug: "protect-pdf",
    relatedBlogSlugs: [
      "how-to-remove-pdf-password",
      "sign-pdf-online-guide",
      "best-free-pdf-tools-in-2026",
    ],
    visualGuide: {
      src: "/images/blog/guides/protect-pdf-aes256-security.webp",
      width: 1200,
      height: 675,
      alt: "Side-by-side comparison of QPDF AES-256 password encryption and permanent raster PDF redaction",
      caption:
        "AES-256 open passwords control who opens a file, while permanent raster redaction (/redact-pdf) purges masked text so it cannot be recovered.",
      afterSectionIndex: 1,
    },
  },
  "pdf-translator-multilingual-guide": {
    sourceSlug: "pdf-translator-multilingual-guide",
    primaryKeyword: "PDF Translator",
    relatedToolSlug: "pdf-translator",
    relatedBlogSlugs: [
      "ocr-pdf-make-scanned-documents-searchable",
      "pdf-to-text-extract-guide",
      "pdf-kaise-banaye-in-urdu",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-translator-ltr-rtl-pipeline.webp",
      width: 1200,
      height: 675,
      alt: "PDF Translator pipeline showing sentence joining, Chrome on-device AI detection, and LTR/RTL output support",
      caption:
        "Sentence reconstruction fixes fragmented PDF line breaks while Chrome On-Device AI keeps translations private unless Cloud fallback is opted in.",
      afterSectionIndex: 1,
    },
  },
  "heic-to-pdf-convert-iphone-photos-guide": {
    sourceSlug: "heic-to-pdf-convert-iphone-photos-guide",
    primaryKeyword: "HEIC to PDF",
    relatedToolSlug: "heic-to-pdf",
    relatedBlogSlugs: [
      "how-to-make-pdf-from-mobile",
      "how-to-convert-image-to-pdf",
      "jpg-to-pdf-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/heic-to-pdf-iphone-windows.webp",
      width: 1200,
      height: 675,
      alt: "Step-by-step HEIC to PDF guide solving iPhone photo rejection on Windows and portal upload forms",
      caption:
        "WebAssembly decodes Apple .heic and .heif containers inside Windows, Mac, and mobile browsers without uploading private camera rolls.",
      afterSectionIndex: 1,
    },
  },
  "ocr-pdf-make-scanned-documents-searchable": {
    sourceSlug: "ocr-pdf-make-scanned-documents-searchable",
    primaryKeyword: "OCR PDF",
    relatedToolSlug: "ocr-pdf",
    relatedBlogSlugs: [
      "how-to-convert-pdf-to-word",
      "pdf-to-text-extract-guide",
      "pdf-to-excel-extract-tables-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/ocr-pdf-tesseract-pipeline.webp",
      width: 1200,
      height: 675,
      alt: "Before-and-after OCR PDF diagram comparing flat unsearchable scans with Tesseract WebAssembly text layers",
      caption:
        "Client-side Tesseract WebAssembly adds an aligned invisible text layer so scanned invoices and archives support Ctrl+F search and Word export.",
      afterSectionIndex: 1,
    },
  },
  "organize-delete-number-pdf-pages-guide": {
    sourceSlug: "organize-delete-number-pdf-pages-guide",
    primaryKeyword: "Organize PDF",
    relatedToolSlug: "organize-pdf",
    relatedBlogSlugs: [
      "how-to-split-pdf-pages",
      "how-to-merge-pdf-online-free",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/organize-delete-crop-number-flow.webp",
      width: 1200,
      height: 675,
      alt: "Four-stage PDF page cleanup pipeline: Delete blanks, Organize/Rotate thumbnails, CropBox trim, and Page Numbers",
      caption:
        "Combine visual drag-and-drop page ordering, blank sheet deletion, native vector CropBox trimming, and custom pagination without raster loss.",
      afterSectionIndex: 1,
    },
  },
  "how-to-make-pdf-from-mobile": {
    sourceSlug: "how-to-make-pdf-from-mobile",
    primaryKeyword: "Make PDF from Mobile",
    relatedToolSlug: "jpg-to-pdf",
    relatedBlogSlugs: [
      "heic-to-pdf-convert-iphone-photos-guide",
      "pdf-kaise-banaye-in-urdu",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/mobile-pdf-ios-android-guide.webp",
      width: 1200,
      height: 675,
      alt: "Smartphone PDF creation guide comparing browser photo conversion with built-in iPhone Safari and Android Chrome Print shortcuts",
      caption:
        "Create crisp watermark-free PDFs directly in Android Chrome or iOS Safari using camera photos, HEIC shots, or built-in Share/Print-to-PDF.",
      afterSectionIndex: 1,
    },
  },
  "best-free-pdf-tools-in-2026": {
    sourceSlug: "best-free-pdf-tools-in-2026",
    primaryKeyword: "Best Free PDF Tools 2026",
    relatedToolSlug: "pdf-to-word",
    relatedBlogSlugs: [
      "pdf-editor-free-guide",
      "protect-pdf-password-security-guide",
      "pdf-converter-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/browser-ram-vs-cloud-upload-architecture.webp",
      width: 1200,
      height: 675,
      alt: "Comparison checklist contrasting local browser RAM PDF processing against mandatory cloud upload paywall funnels",
      caption:
        "Technical checklist to verify whether a free PDF platform processes locally, avoids watermarks, and uses honest AES-256 encryption and redaction.",
      afterSectionIndex: 0,
    },
  },
  "pdf-kaise-banaye-in-urdu": {
    sourceSlug: "pdf-kaise-banaye-in-urdu",
    primaryKeyword: "PDF Kaise Banaye in Urdu",
    relatedToolSlug: "jpg-to-pdf",
    relatedBlogSlugs: [
      "how-to-make-pdf-from-mobile",
      "how-to-compress-pdf-file",
      "heic-to-pdf-convert-iphone-photos-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/urdu-cnic-portal-200kb-workflow.webp",
      width: 1200,
      height: 675,
      alt: "Urdu/bilingual portal checklist: camera photos, 2-up CNIC, Merge PDF, and 200 KB Target File Size compression",
      caption:
        "HEC, FPSC, PPSC, NTS aur university portals ke liye photos, 2-up CNIC, merge aur 200 KB target size compression ka asaan workflow.",
      afterSectionIndex: 1,
    },
  },
};

export function getBlogRegistryEntry(sourceSlug: string): BlogRegistryEntry | undefined {
  return BLOG_REGISTRY[sourceSlug];
}

const LOCALIZED_VISUAL_GUIDE_LABEL: Partial<Record<AppLocale, string>> = {
  en: "Visual Workflow Guide",
  ur: "بصری رہنمائی خاکہ",
  ar: "دليل سير العمل المرئي",
  es: "Guía visual del proceso",
  fr: "Guide visuel du workflow",
  de: "Visuelle Schritt-für-Schritt-Grafik",
  it: "Guida visiva al flusso di lavoro",
  pt: "Guia visual do processo",
  nl: "Visuele workflowgids",
  ru: "Наглядная схема процесса",
  zh: "可视化操作流程图解",
  ja: "ワークフロー図解ガイド",
  ko: "작업 흐름 시각 가이드",
  hi: "विज़ुअल वर्कफ़्लो गाइड",
  tr: "Görsel İş Akışı Rehberi",
  pl: "Wizualny schemat procesu",
  id: "Panduan Visual Alur Kerja",
  th: "ภาพประกอบขั้นตอนการทำงาน",
  vi: "Sơ đồ hướng dẫn trực quan",
  sv: "Visuell arbetsflödesguide",
  ca: "Guia visual del procés",
  bg: "Визуално ръководство за процеса",
  el: "Οπτικός οδηγός ροής εργασίας",
  uk: "Наочна схема процесу",
  ms: "Panduan Visual Aliran Kerja",
  cs: "Vizuální průvodce postupem",
};

export function getVisualGuideHeading(locale: AppLocale): string {
  return LOCALIZED_VISUAL_GUIDE_LABEL[locale] ?? LOCALIZED_VISUAL_GUIDE_LABEL.en!;
}

/**
 * Tool names & routes eligible for single-occurrence contextual auto-linking inside English prose.
 * Ordered longest-first so "Batch Compress PDF" matches before "Compress PDF".
 */
export const CONTEXTUAL_TOOL_MATCHES: { phrase: string; slug: ToolSlug }[] = [
  { phrase: "Extract Tables From PDF", slug: "extract-tables-from-pdf" },
  { phrase: "Redact Sensitive Information", slug: "redact-pdf" },
  { phrase: "PDF Document Analysis", slug: "pdf-document-analysis" },
  { phrase: "Batch PDF Compression", slug: "batch-compress-pdf" },
  { phrase: "Batch Compress PDF", slug: "batch-compress-pdf" },
  { phrase: "Duplicate PDF Pages", slug: "duplicate-pdf-pages" },
  { phrase: "Reorder PDF Pages", slug: "reorder-pdf-pages" },
  { phrase: "Extract PDF Pages", slug: "extract-pdf-pages" },
  { phrase: "Delete PDF Pages", slug: "delete-pdf-pages" },
  { phrase: "Add Page Numbers", slug: "add-page-numbers" },
  { phrase: "AI PDF Summarizer", slug: "ai-pdf-summarizer" },
  { phrase: "PowerPoint to PDF", slug: "powerpoint-to-pdf" },
  { phrase: "Add Watermarks", slug: "add-watermark" },
  { phrase: "Add Watermark", slug: "add-watermark" },
  { phrase: "Fill PDF Forms", slug: "fill-pdf-forms" },
  { phrase: "Edit PDF Online", slug: "edit-pdf" },
  { phrase: "Sign PDF Online", slug: "sign-pdf" },
  { phrase: "Chat With PDF", slug: "chat-with-pdf" },
  { phrase: "PDF Translator", slug: "pdf-translator" },
  { phrase: "Image to Text", slug: "image-to-text" },
  { phrase: "PDF to Excel", slug: "pdf-to-excel" },
  { phrase: "Excel to PDF", slug: "excel-to-pdf" },
  { phrase: "PDF to Notes", slug: "pdf-to-notes" },
  { phrase: "PDF to Image", slug: "pdf-to-image" },
  { phrase: "Image to PDF", slug: "image-to-pdf" },
  { phrase: "Annotate PDF", slug: "annotate-pdf" },
  { phrase: "Highlight PDF", slug: "highlight-pdf" },
  { phrase: "Organize PDF", slug: "organize-pdf" },
  { phrase: "Compress PDF", slug: "compress-pdf" },
  { phrase: "PDF to Word", slug: "pdf-to-word" },
  { phrase: "Word to PDF", slug: "word-to-pdf" },
  { phrase: "HEIC to PDF", slug: "heic-to-pdf" },
  { phrase: "PDF to Text", slug: "pdf-to-text" },
  { phrase: "PDF to JPG", slug: "pdf-to-jpg" },
  { phrase: "JPG to PDF", slug: "jpg-to-pdf" },
  { phrase: "PDF to PNG", slug: "pdf-to-png" },
  { phrase: "PNG to PDF", slug: "png-to-pdf" },
  { phrase: "PDF to PPT", slug: "pdf-to-ppt" },
  { phrase: "Draw on PDF", slug: "draw-on-pdf" },
  { phrase: "Protect PDF", slug: "protect-pdf" },
  { phrase: "Unlock PDF", slug: "unlock-pdf" },
  { phrase: "Redact PDF", slug: "redact-pdf" },
  { phrase: "Rotate PDF", slug: "rotate-pdf" },
  { phrase: "Merge PDF", slug: "merge-pdf" },
  { phrase: "Split PDF", slug: "split-pdf" },
  { phrase: "Crop PDF", slug: "crop-pdf" },
  { phrase: "Sign PDF", slug: "sign-pdf" },
  { phrase: "OCR PDF", slug: "ocr-pdf" },
];
