export type ToolSlug =
  | "pdf-to-word"
  | "word-to-pdf"
  | "pdf-to-jpg"
  | "jpg-to-pdf"
  | "merge-pdf"
  | "split-pdf"
  | "compress-pdf"
  | "pdf-to-text";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: ToolSlug;
  name: string;
  shortName: string;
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
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sampleIds: string[];
  steps: { title: string; detail: string }[];
  faqs: ToolFAQ[];
}

export const TOOLS: ToolDefinition[] = [
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    shortName: "PDF to Word",
    tagline: "Convert PDF documents into editable Word (.docx) files",
    description:
      "Extract headings, paragraphs, lists, and multi-page structure from any PDF directly into a clean Microsoft Word document inside your browser.",
    fromLabel: "PDF",
    toLabel: "DOCX",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    badgeText: "Most Popular",
    seoTitle: "PDF to Word Converter — Free & Fast in Browser | PDFMaster",
    seoDescription:
      "Convert PDF to editable Microsoft Word (.docx) files in seconds directly in your browser. 100% private, zero uploads, no signup required.",
    keywords: [
      "pdf to word",
      "convert pdf to docx",
      "free pdf to word converter",
      "browser pdf to word",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Upload your PDF",
        detail: "Drag and drop a PDF file or pick one of our sample PDFs.",
      },
      {
        title: "Analyze layout locally",
        detail: "PDFMaster reads headings, lines, and paragraphs right in your browser.",
      },
      {
        title: "Download DOCX",
        detail: "Save your clean, editable Word document in one click.",
      },
    ],
    faqs: [
      {
        question: "Are my PDF files uploaded to a server?",
        answer:
          "No. PDFMaster parses your PDF and builds the .docx file entirely inside your browser using pdfjs-dist and docx. Your files never leave your device.",
      },
      {
        question: "Can I open the converted file in Microsoft Word and Google Docs?",
        answer:
          "Yes. PDFMaster outputs a standard OpenXML .docx file compatible with Microsoft Word, Google Docs, LibreOffice, and Apple Pages.",
      },
    ],
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    shortName: "Word to PDF",
    tagline: "Turn Word (.docx) documents into crisp, share-ready PDFs",
    description:
      "Transform Word documents with headings, paragraphs, bold/italic styles, and bullet lists into formatted PDF pages instantly.",
    fromLabel: "DOCX",
    toLabel: "PDF",
    accept:
      ".docx,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain",
    acceptLabel: "Word (.docx) or Text (.txt)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-sky-50",
    iconColor: "text-sky-600",
    badgeText: "Clean Layout",
    seoTitle: "Word to PDF Converter — Convert DOCX to PDF Online | PDFMaster",
    seoDescription:
      "Convert Microsoft Word (.docx) documents into clean, print-ready PDF files in your browser. Fast, accurate, and completely private.",
    keywords: [
      "word to pdf",
      "docx to pdf",
      "convert word to pdf free",
      "client-side docx to pdf",
    ],
    sampleIds: ["proposal-docx"],
    steps: [
      {
        title: "Select your Word file",
        detail: "Drop a .docx document (or test with our Project Proposal sample).",
      },
      {
        title: "Render clean typography",
        detail: "Headings, lists, bold text, and margins are laid out on A4 pages.",
      },
      {
        title: "Download PDF",
        detail: "Get a universal PDF ready to print, sign, or share.",
      },
    ],
    faqs: [
      {
        question: "Which Word formats work best?",
        answer:
          "Modern .docx files are natively parsed in the browser for maximum fidelity. Plain .txt files are also supported.",
      },
      {
        question: "Does it add watermarks?",
        answer: "Never. Every generated PDF is clean and watermark-free.",
      },
    ],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    shortName: "PDF to JPG",
    tagline: "Render every PDF page as a high-resolution JPG image",
    description:
      "Convert multi-page PDFs into crisp JPEG images with adjustable DPI quality. Download individual pages or all pages bundled in a ZIP.",
    fromLabel: "PDF",
    toLabel: "JPG",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    badgeText: "HD Render",
    seoTitle: "PDF to JPG Converter — High Resolution Page Images | PDFMaster",
    seoDescription:
      "Convert PDF pages into crisp JPG images directly in your browser. Preview every page and download individually or as a ZIP archive.",
    keywords: [
      "pdf to jpg",
      "pdf to image",
      "convert pdf pages to jpeg",
      "free pdf to jpg",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Drop a PDF file",
        detail: "Choose any single or multi-page PDF document.",
      },
      {
        title: "Pick image resolution",
        detail: "Select Compact, Standard (144 DPI), or High Resolution (216 DPI).",
      },
      {
        title: "Save JPGs or ZIP",
        detail: "Download any single page image or bundle all pages into a ZIP.",
      },
    ],
    faqs: [
      {
        question: "How are multi-page PDFs downloaded?",
        answer:
          "Each page gets its own JPG thumbnail and download button, plus a one-click Download All as ZIP button.",
      },
      {
        question: "Do transparent PDF backgrounds turn black?",
        answer:
          "No. PDFMaster composites every page onto a clean white canvas before exporting JPEG.",
      },
    ],
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    shortName: "JPG to PDF",
    tagline: "Combine JPG, PNG, and WebP photos into a single PDF",
    description:
      "Drag in one or multiple images, reorder pages, choose A4, Letter, or Fit-to-Image sizing, and export a polished PDF document.",
    fromLabel: "JPG",
    toLabel: "PDF",
    accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
    acceptLabel: "Images (.jpg, .jpeg, .png, .webp)",
    multiple: true,
    minFiles: 1,
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-600",
    badgeText: "Multi-Image",
    seoTitle: "JPG to PDF Converter — Images to PDF in Seconds | PDFMaster",
    seoDescription:
      "Convert JPG, PNG, and WebP images into a single clean PDF document. Reorder pages, customize margins and page size right in your browser.",
    keywords: [
      "jpg to pdf",
      "image to pdf",
      "combine photos into pdf",
      "png to pdf",
    ],
    sampleIds: ["product-jpg"],
    steps: [
      {
        title: "Add one or more images",
        detail: "Upload JPG, PNG, or WebP images and arrange their page order.",
      },
      {
        title: "Choose page layout",
        detail: "Pick Fit to Image, A4, or US Letter along with clean margins.",
      },
      {
        title: "Export PDF",
        detail: "Download your combined PDF document immediately.",
      },
    ],
    faqs: [
      {
        question: "Can I mix JPG and PNG images together?",
        answer:
          "Yes. You can combine JPG, JPEG, PNG, and WebP files in any order into one PDF.",
      },
      {
        question: "Will my image proportions get stretched?",
        answer:
          "Never. Images are automatically scaled proportionally and centered on each page.",
      },
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    shortName: "Merge PDF",
    tagline: "Join 2 or more PDF files into one unified document",
    description:
      "Combine contracts, invoices, reports, and appendices in any order without losing fonts, vector clarity, or links.",
    fromLabel: "2+ PDFs",
    toLabel: "1 PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "2 or more PDF files (.pdf)",
    multiple: true,
    minFiles: 2,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-700",
    badgeText: "Lossless",
    seoTitle: "Merge PDF Files — Combine Multiple PDFs Free | PDFMaster",
    seoDescription:
      "Merge two or more PDF files into one organized PDF directly in your browser. Reorder files, see page counts, and download instantly.",
    keywords: [
      "merge pdf",
      "combine pdf",
      "join pdf files",
      "free pdf merger",
    ],
    sampleIds: ["quarterly-report", "appendix-pdf"],
    steps: [
      {
        title: "Add 2 or more PDFs",
        detail: "Drop multiple PDFs or click Add More Files to build your queue.",
      },
      {
        title: "Set page order",
        detail: "Move PDFs up or down until the document sequence is exact.",
      },
      {
        title: "Merge & download",
        detail: "Join all pages losslessly with pdf-lib and save your merged PDF.",
      },
    ],
    faqs: [
      {
        question: "Does merging reduce text sharpness or vector graphics?",
        answer:
          "No. PDFMaster copies original PDF pages directly using pdf-lib so text, vector charts, and resolution remain 100% lossless.",
      },
      {
        question: "How many PDFs can I combine?",
        answer:
          "You can combine 2 or more PDFs seamlessly, limited only by your device memory.",
      },
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    shortName: "Split PDF",
    tagline: "Extract specific pages or burst a PDF into individual files",
    description:
      "Preview every page thumbnail, click pages to extract, type custom ranges like 1-3, 5, or split into single-page PDFs bundled in a ZIP.",
    fromLabel: "PDF",
    toLabel: "Pages / ZIP",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    badgeText: "Visual Picker",
    seoTitle: "Split PDF Online — Extract PDF Pages Visually | PDFMaster",
    seoDescription:
      "Split a PDF into individual pages, extract custom page ranges, or split every N pages right in your browser with instant visual page previews.",
    keywords: [
      "split pdf",
      "extract pdf pages",
      "pdf page extractor",
      "separate pdf pages",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Open your PDF",
        detail: "PDFMaster automatically renders clickable thumbnails for every page.",
      },
      {
        title: "Select pages or mode",
        detail: "Click pages, enter ranges (e.g. 1-2, 4), or burst every page.",
      },
      {
        title: "Download PDF or ZIP",
        detail: "Save extracted pages as a single PDF or download all parts as ZIP.",
      },
    ],
    faqs: [
      {
        question: "Can I visually choose which pages to keep?",
        answer:
          "Yes! Split PDF generates thumbnails of your PDF pages so you can toggle pages directly with a click or tap.",
      },
      {
        question: "Can I extract non-consecutive pages like 1, 3-5?",
        answer:
          "Yes, enter comma-separated pages and ranges like `1, 3-5` and PDFMaster builds an exact clean PDF.",
      },
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortName: "Compress PDF",
    tagline: "Reduce PDF file size while keeping pages crisp and readable",
    description:
      "Shrink bulky PDF files for faster email attachments and uploads. Automatically compares lossless and smart image compression to keep the smallest result.",
    fromLabel: "Large PDF",
    toLabel: "Small PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    badgeText: "Size Saver",
    seoTitle: "Compress PDF — Reduce PDF File Size in Browser | PDFMaster",
    seoDescription:
      "Compress PDF files locally in your browser without uploading sensitive files. Choose Recommended, Maximum, or Lossless compression.",
    keywords: [
      "compress pdf",
      "reduce pdf size",
      "shrink pdf online",
      "optimize pdf",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Upload your PDF",
        detail: "Drop any oversized PDF report, scan, or slide deck.",
      },
      {
        title: "Choose compression level",
        detail: "Pick Recommended, Maximum Compression, or Lossless object packing.",
      },
      {
        title: "See savings & download",
        detail: "Compare original vs compressed size and save the smaller PDF.",
      },
    ],
    faqs: [
      {
        question: "What if my PDF is already tiny or pure vector text?",
        answer:
          "PDFMaster checks both lossless object compaction and optimized rendering and never bloats your file—it always picks the smallest valid output.",
      },
      {
        question: "Is my confidential PDF sent over the network?",
        answer:
          "Never. All compression executes locally in browser memory.",
      },
    ],
  },
  {
    slug: "pdf-to-text",
    name: "PDF to Text",
    shortName: "PDF to Text",
    tagline: "Extract clean, readable plain text from any PDF document",
    description:
      "Pull well-formatted text out of PDF reports, articles, and forms with smart line ordering, live preview, one-click Copy, and .txt export.",
    fromLabel: "PDF",
    toLabel: "TXT",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    badgeText: "Instant Copy",
    seoTitle: "PDF to Text Converter — Extract Plain Text Free | PDFMaster",
    seoDescription:
      "Extract clean plain text (.txt) from any PDF right in your browser. Preview extracted content, copy to clipboard, or download as a .txt file.",
    keywords: [
      "pdf to text",
      "extract text from pdf",
      "pdf to txt",
      "copy text from pdf",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Load a PDF",
        detail: "Drop any text-based PDF file or load our sample report.",
      },
      {
        title: "Extract ordered text",
        detail: "PDFMaster reconstructs lines, spaces, and paragraphs cleanly.",
      },
      {
        title: "Copy or download .txt",
        detail: "Copy straight to clipboard or download the UTF-8 .txt file.",
      },
    ],
    faqs: [
      {
        question: "Does it preserve reading order across lines and paragraphs?",
        answer:
          "Yes. Text spans are sorted by vertical and horizontal coordinates to reconstruct readable lines and paragraphs.",
      },
      {
        question: "Can I copy the text without downloading?",
        answer:
          "Yes, a full preview and one-click Copy Text button appear as soon as extraction finishes.",
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
