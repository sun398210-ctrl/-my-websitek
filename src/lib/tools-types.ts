export type ToolCategoryId =
  | "conversion"
  | "organization"
  | "optimization"
  | "editing"
  | "security"
  | "ai";

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: "conversion",
    label: "PDF Conversion",
    shortLabel: "Convert",
    description:
      "Convert PDFs to and from Word, Excel, PowerPoint, JPG, PNG, and plain text.",
    accentBg: "bg-blue-50 dark:bg-blue-950/50",
    accentText: "text-blue-700 dark:text-blue-300",
    accentBorder: "border-blue-200 dark:border-blue-800",
  },
  {
    id: "organization",
    label: "PDF Organization",
    shortLabel: "Organize",
    description:
      "Merge, split, extract, delete, reorder, rotate, and duplicate PDF pages.",
    accentBg: "bg-amber-50 dark:bg-amber-950/50",
    accentText: "text-amber-700 dark:text-amber-300",
    accentBorder: "border-amber-200 dark:border-amber-800",
  },
  {
    id: "optimization",
    label: "PDF Optimization",
    shortLabel: "Optimize",
    description:
      "Compress single or batch PDFs cleanly while preserving text readability.",
    accentBg: "bg-emerald-50 dark:bg-emerald-950/50",
    accentText: "text-emerald-700 dark:text-emerald-300",
    accentBorder: "border-emerald-200 dark:border-emerald-800",
  },
  {
    id: "editing",
    label: "PDF Editing",
    shortLabel: "Edit",
    description:
      "Edit PDFs online: add text, images, highlights, drawings, watermarks, page numbers, and forms.",
    accentBg: "bg-violet-50 dark:bg-violet-950/50",
    accentText: "text-violet-700 dark:text-violet-300",
    accentBorder: "border-violet-200 dark:border-violet-800",
  },
  {
    id: "security",
    label: "PDF Security",
    shortLabel: "Security",
    description:
      "Encrypt PDFs with passwords, unlock authorized files, sign documents, and redact sensitive data.",
    accentBg: "bg-rose-50 dark:bg-rose-950/50",
    accentText: "text-rose-700 dark:text-rose-300",
    accentBorder: "border-rose-200 dark:border-rose-800",
  },
  {
    id: "ai",
    label: "AI PDF Intelligence",
    shortLabel: "AI & OCR",
    description:
      "Summarize PDFs, chat with citations, translate documents, extract tables, run OCR, and analyze metadata.",
    accentBg: "bg-cyan-50 dark:bg-cyan-950/50",
    accentText: "text-cyan-700 dark:text-cyan-300",
    accentBorder: "border-cyan-200 dark:border-cyan-800",
  },
];

export type ToolSlug =
  // Conversion (13)
  | "pdf-to-word"
  | "pdf-to-excel"
  | "pdf-to-ppt"
  | "pdf-to-jpg"
  | "pdf-to-png"
  | "pdf-to-text"
  | "pdf-to-image"
  | "word-to-pdf"
  | "excel-to-pdf"
  | "powerpoint-to-pdf"
  | "jpg-to-pdf"
  | "png-to-pdf"
  | "image-to-pdf"
  | "heic-to-pdf"
  // Organization (9)
  | "merge-pdf"
  | "split-pdf"
  | "extract-pdf-pages"
  | "delete-pdf-pages"
  | "reorder-pdf-pages"
  | "rotate-pdf"
  | "organize-pdf"
  | "duplicate-pdf-pages"
  | "crop-pdf"
  // Optimization (2)
  | "compress-pdf"
  | "batch-compress-pdf"
  // Editing (9)
  | "edit-pdf"
  | "add-text-to-pdf"
  | "add-images-to-pdf"
  | "add-page-numbers"
  | "add-watermark"
  | "annotate-pdf"
  | "highlight-pdf"
  | "draw-on-pdf"
  | "fill-pdf-forms"
  // Security (4)
  | "unlock-pdf"
  | "protect-pdf"
  | "sign-pdf"
  | "redact-pdf"
  // AI Intelligence (8)
  | "ai-pdf-summarizer"
  | "chat-with-pdf"
  | "pdf-translator"
  | "pdf-to-notes"
  | "extract-tables-from-pdf"
  | "ocr-pdf"
  | "image-to-text"
  | "pdf-document-analysis";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolSeoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export type ProcessingMode = "browser-only" | "hybrid-ai";

export interface ToolDefinition {
  slug: ToolSlug;
  category: ToolCategoryId;
  name: string;
  shortName: string;
  h1: string;
  tagline: string;
  description: string;
  fromLabel: string;
  toLabel: string;
  accept: string;
  acceptLabel: string;
  multiple: boolean;
  minFiles: number;
  iconBg: string;
  iconColor: string;
  badgeText: string;
  popular?: boolean;
  featured?: boolean;
  processingMode: ProcessingMode;
  privacyNote: string;
  searchAliases: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sampleIds: string[];
  relatedSlugs: ToolSlug[];
  steps: { title: string; detail: string }[];
  seoSections: ToolSeoSection[];
  faqs: ToolFAQ[];
}
