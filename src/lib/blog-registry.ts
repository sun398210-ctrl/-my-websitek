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
 * Central blog asset, keyword, and internal-linking registry covering all 51 English articles.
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
  "excel-to-pdf-convert-spreadsheets-guide": {
    sourceSlug: "excel-to-pdf-convert-spreadsheets-guide",
    primaryKeyword: "Excel to PDF",
    relatedToolSlug: "excel-to-pdf",
    relatedBlogSlugs: [
      "pdf-to-excel-extract-tables-guide",
      "extract-tables-from-pdf-csv-json-guide",
      "word-to-pdf-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/excel-to-pdf-workflow.webp",
      width: 1200,
      height: 675,
      alt: "Excel to PDF workflow turning XLSX and CSV spreadsheets into paginated PDF reports with live interface preview",
      caption:
        "Choose Portrait for narrow lists or Landscape for 6+ columns so multi-sheet .xlsx workbooks and .csv tables paginate cleanly in browser RAM.",
      afterSectionIndex: 1,
    },
  },
  "powerpoint-to-pdf-convert-slides-guide": {
    sourceSlug: "powerpoint-to-pdf-convert-slides-guide",
    primaryKeyword: "PowerPoint to PDF",
    relatedToolSlug: "powerpoint-to-pdf",
    relatedBlogSlugs: [
      "pdf-to-ppt-powerpoint-guide",
      "word-to-pdf-complete-guide",
      "how-to-compress-pdf-file",
    ],
    visualGuide: {
      src: "/images/blog/guides/powerpoint-to-pdf-workflow.webp",
      width: 1200,
      height: 675,
      alt: "PowerPoint to PDF guide locking PPTX slides into universal PDF decks paired with live browser interface",
      caption:
        "Convert modern .pptx presentations into locked widescreen PDF handouts locally—ideal for pitch decks, lectures, and email review.",
      afterSectionIndex: 1,
    },
  },
  "png-to-pdf-convert-screenshots-guide": {
    sourceSlug: "png-to-pdf-convert-screenshots-guide",
    primaryKeyword: "PNG to PDF",
    relatedToolSlug: "png-to-pdf",
    relatedBlogSlugs: [
      "pdf-to-png-guide",
      "how-to-convert-image-to-pdf",
      "jpg-to-pdf-complete-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/png-to-pdf-lossless-guide.webp",
      width: 1200,
      height: 675,
      alt: "Lossless PNG to PDF screenshot guide comparing Fit-to-Image and A4 layouts with white or transparent backdrops",
      caption:
        "Embed screenshots, charts, and transparent logos losslessly so crisp UI labels never suffer blocky JPEG compression halos.",
      afterSectionIndex: 1,
    },
  },
  "extract-pdf-pages-save-selected-guide": {
    sourceSlug: "extract-pdf-pages-save-selected-guide",
    primaryKeyword: "Extract PDF Pages",
    relatedToolSlug: "extract-pdf-pages",
    relatedBlogSlugs: [
      "how-to-split-pdf-pages",
      "reorder-pdf-pages-arrange-sequence-guide",
      "organize-delete-number-pdf-pages-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/extract-pdf-pages-selector.webp",
      width: 1200,
      height: 675,
      alt: "Extract PDF Pages thumbnail selector guide showing custom ranges like 1, 4, 9 and 4-7 vs Split and Delete tools",
      caption:
        "Copy original PDF page dictionaries losslessly for non-consecutive ranges instead of re-encoding through Print-to-PDF.",
      afterSectionIndex: 1,
    },
  },
  "rotate-pdf-pages-permanently-guide": {
    sourceSlug: "rotate-pdf-pages-permanently-guide",
    primaryKeyword: "Rotate PDF",
    relatedToolSlug: "rotate-pdf",
    relatedBlogSlugs: [
      "ocr-pdf-make-scanned-documents-searchable",
      "reorder-pdf-pages-arrange-sequence-guide",
      "organize-delete-number-pdf-pages-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/rotate-pdf-permanent-fix.webp",
      width: 1200,
      height: 675,
      alt: "Permanent Rotate PDF guide explaining 90, 180, and 270 degree /Rotate metadata updates vs temporary viewer rotation",
      caption:
        "Save permanent upright page rotation metadata locally so sideways scans open cleanly across viewers, printers, and OCR engines.",
      afterSectionIndex: 1,
    },
  },
  "reorder-pdf-pages-arrange-sequence-guide": {
    sourceSlug: "reorder-pdf-pages-arrange-sequence-guide",
    primaryKeyword: "Reorder PDF Pages",
    relatedToolSlug: "reorder-pdf-pages",
    relatedBlogSlugs: [
      "extract-pdf-pages-save-selected-guide",
      "rotate-pdf-pages-permanently-guide",
      "how-to-merge-pdf-online-free",
    ],
    visualGuide: {
      src: "/images/blog/guides/reorder-pdf-pages-sequence.webp",
      width: 1200,
      height: 675,
      alt: "Reorder PDF Pages visual grid guide showing thumbnail sorting and one-click Reverse Order workflow",
      caption:
        "Fix backwards stack scans or move cover letters to page 1 losslessly by sorting internal page-tree order inside browser RAM.",
      afterSectionIndex: 1,
    },
  },
  "duplicate-pdf-pages-clone-template-guide": {
    sourceSlug: "duplicate-pdf-pages-clone-template-guide",
    primaryKeyword: "Duplicate PDF Pages",
    relatedToolSlug: "duplicate-pdf-pages",
    relatedBlogSlugs: [
      "reorder-pdf-pages-arrange-sequence-guide",
      "extract-pdf-pages-save-selected-guide",
      "fill-pdf-forms-acroform-flat-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/duplicate-pdf-pages-templates.webp",
      width: 1200,
      height: 675,
      alt: "Duplicate PDF Pages workflow showing in-place cloning for blank notes templates and print runs",
      caption:
        "Insert lossless clones right next to selected thumbnails without tedious split, rename, and re-merge detours.",
      afterSectionIndex: 1,
    },
  },
  "batch-compress-pdf-multiple-files-guide": {
    sourceSlug: "batch-compress-pdf-multiple-files-guide",
    primaryKeyword: "Batch Compress PDF",
    relatedToolSlug: "batch-compress-pdf",
    relatedBlogSlugs: [
      "how-to-compress-pdf-file",
      "how-to-merge-pdf-online-free",
      "pdf-document-analysis-metadata-fonts-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/batch-compress-pdf-zip-flow.webp",
      width: 1200,
      height: 675,
      alt: "Batch Compress PDF workflow comparing Lossless, Recommended, and Maximum profiles with deduplicated ZIP output",
      caption:
        "Queue multiple PDFs locally with per-file Smart Size Guard checks and save every optimized document in one clean ZIP archive.",
      afterSectionIndex: 1,
    },
  },
  "add-watermark-to-pdf-text-logo-guide": {
    sourceSlug: "add-watermark-to-pdf-text-logo-guide",
    primaryKeyword: "Add Watermark to PDF",
    relatedToolSlug: "add-watermark",
    relatedBlogSlugs: [
      "protect-pdf-password-security-guide",
      "redact-pdf-permanently-black-out-guide",
      "sign-pdf-online-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/add-watermark-opacity-guide.webp",
      width: 1200,
      height: 675,
      alt: "Add Watermarks guide showing 12-25% opacity best practices, diagonal vs tiled layouts, and security boundaries",
      caption:
        "Stamp subtle DRAFT, CONFIDENTIAL, or transparent PNG logo marks cleanly across pages—while pairing Protect or Redact PDF for real security.",
      afterSectionIndex: 1,
    },
  },
  "annotate-pdf-comments-markups-guide": {
    sourceSlug: "annotate-pdf-comments-markups-guide",
    primaryKeyword: "Annotate PDF Online",
    relatedToolSlug: "annotate-pdf",
    relatedBlogSlugs: [
      "highlight-pdf-online-study-review-guide",
      "draw-on-pdf-freehand-stylus-guide",
      "how-to-edit-pdf-online",
    ],
    visualGuide: {
      src: "/images/blog/guides/annotate-pdf-markup-studio.webp",
      width: 1200,
      height: 675,
      alt: "Annotate PDF markup studio guide with team color legend for highlights, sticky notes, shapes, and ink",
      caption:
        "Combine translucent highlights, comment callouts, shapes, and freehand pens inside one private browser review workspace.",
      afterSectionIndex: 1,
    },
  },
  "highlight-pdf-online-study-review-guide": {
    sourceSlug: "highlight-pdf-online-study-review-guide",
    primaryKeyword: "Highlight PDF Online",
    relatedToolSlug: "highlight-pdf",
    relatedBlogSlugs: [
      "annotate-pdf-comments-markups-guide",
      "pdf-to-notes-study-outlines-guide",
      "ocr-pdf-make-scanned-documents-searchable",
    ],
    visualGuide: {
      src: "/images/blog/guides/highlight-pdf-color-system.webp",
      width: 1200,
      height: 675,
      alt: "Highlight PDF four-color revision system showing translucent band highlighting over digital and scanned PDFs",
      caption:
        "Smooth translucent highlight bands work on both vector text and flat scanned pages without hiding underlying dark ink.",
      afterSectionIndex: 1,
    },
  },
  "draw-on-pdf-freehand-stylus-guide": {
    sourceSlug: "draw-on-pdf-freehand-stylus-guide",
    primaryKeyword: "Draw on PDF Online",
    relatedToolSlug: "draw-on-pdf",
    relatedBlogSlugs: [
      "annotate-pdf-comments-markups-guide",
      "sign-pdf-online-guide",
      "highlight-pdf-online-study-review-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/draw-on-pdf-vector-ink.webp",
      width: 1200,
      height: 675,
      alt: "Draw on PDF freehand vector ink workflow supporting mouse, touch, and stylus input with crisp export",
      caption:
        "Sketch arrows, circles, checks, and handwritten feedback with vector path export so original PDF typography remains razor sharp.",
      afterSectionIndex: 1,
    },
  },
  "fill-pdf-forms-acroform-flat-guide": {
    sourceSlug: "fill-pdf-forms-acroform-flat-guide",
    primaryKeyword: "Fill PDF Forms Online",
    relatedToolSlug: "fill-pdf-forms",
    relatedBlogSlugs: [
      "sign-pdf-online-guide",
      "how-to-edit-pdf-online",
      "protect-pdf-password-security-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/fill-pdf-forms-workflow.webp",
      width: 1200,
      height: 675,
      alt: "Fill PDF Forms guide comparing interactive AcroForm widgets, flat click-to-type mode, and optional flattening",
      caption:
        "Complete fillable text inputs, checkboxes, radio groups, and dropdowns—or type directly on flat forms—all inside browser RAM.",
      afterSectionIndex: 1,
    },
  },
  "redact-pdf-permanently-black-out-guide": {
    sourceSlug: "redact-pdf-permanently-black-out-guide",
    primaryKeyword: "Redact PDF Permanently",
    relatedToolSlug: "redact-pdf",
    relatedBlogSlugs: [
      "protect-pdf-password-security-guide",
      "pdf-document-analysis-metadata-fonts-guide",
      "add-watermark-to-pdf-text-logo-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/redact-pdf-burn-in-vs-whiteout.webp",
      width: 1200,
      height: 675,
      alt: "Security comparison between unsafe visual whiteout rectangles and irreversible raster burn-in PDF redaction",
      caption:
        "True burn-in redaction flattens masked pages locally so hidden SSNs, bank numbers, and addresses cannot be copied or found via Ctrl+F.",
      afterSectionIndex: 1,
    },
  },
  "ai-pdf-summarizer-local-cloud-guide": {
    sourceSlug: "ai-pdf-summarizer-local-cloud-guide",
    primaryKeyword: "AI PDF Summarizer",
    relatedToolSlug: "ai-pdf-summarizer",
    relatedBlogSlugs: [
      "chat-with-pdf-page-citations-guide",
      "pdf-to-notes-study-outlines-guide",
      "ocr-pdf-make-scanned-documents-searchable",
    ],
    visualGuide: {
      src: "/images/blog/guides/ai-pdf-summarizer-modes.webp",
      width: 1200,
      height: 675,
      alt: "AI PDF Summarizer guide comparing 100% local extractive NLP against explicit consent-based cloud AI synthesis",
      caption:
        "Pick zero-upload extractive NLP for confidential briefs or explicit opt-in cloud synthesis—exported cleanly as Markdown, Word, or TXT.",
      afterSectionIndex: 1,
    },
  },
  "chat-with-pdf-page-citations-guide": {
    sourceSlug: "chat-with-pdf-page-citations-guide",
    primaryKeyword: "Chat With PDF",
    relatedToolSlug: "chat-with-pdf",
    relatedBlogSlugs: [
      "ai-pdf-summarizer-local-cloud-guide",
      "pdf-to-notes-study-outlines-guide",
      "pdf-document-analysis-metadata-fonts-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/chat-with-pdf-citations-flow.webp",
      width: 1200,
      height: 675,
      alt: "Chat With PDF grounded BM25 local retrieval diagram delivering page-cited answers without hallucination",
      caption:
        "Local page-level indexing answers natural questions with verifiable source citations and honestly reports when information is absent.",
      afterSectionIndex: 1,
    },
  },
  "pdf-to-notes-study-outlines-guide": {
    sourceSlug: "pdf-to-notes-study-outlines-guide",
    primaryKeyword: "PDF to Notes",
    relatedToolSlug: "pdf-to-notes",
    relatedBlogSlugs: [
      "highlight-pdf-online-study-review-guide",
      "ai-pdf-summarizer-local-cloud-guide",
      "chat-with-pdf-page-citations-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-to-notes-cornell-flow.webp",
      width: 1200,
      height: 675,
      alt: "PDF to Notes Cornell-style study outline guide exporting glossary definitions and bullets to Markdown or Word",
      caption:
        "Convert dense lectures and articles into scannable headings, glossary terms, and active-recall notes for Notion, Obsidian, or Word.",
      afterSectionIndex: 1,
    },
  },
  "extract-tables-from-pdf-csv-json-guide": {
    sourceSlug: "extract-tables-from-pdf-csv-json-guide",
    primaryKeyword: "Extract Tables From PDF",
    relatedToolSlug: "extract-tables-from-pdf",
    relatedBlogSlugs: [
      "pdf-to-excel-extract-tables-guide",
      "excel-to-pdf-convert-spreadsheets-guide",
      "pdf-document-analysis-metadata-fonts-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/extract-tables-multi-format.webp",
      width: 1200,
      height: 675,
      alt: "Extract Tables From PDF multi-format guide exporting previewed grids to XLSX, CSV, JSON, and Markdown",
      caption:
        "Inspect detected PDF rows visually inside browser RAM before exporting structured data to XLSX, CSV, JSON, or Markdown.",
      afterSectionIndex: 1,
    },
  },
  "image-to-text-ocr-photos-screenshots-guide": {
    sourceSlug: "image-to-text-ocr-photos-screenshots-guide",
    primaryKeyword: "Image to Text OCR",
    relatedToolSlug: "image-to-text",
    relatedBlogSlugs: [
      "ocr-pdf-make-scanned-documents-searchable",
      "png-to-pdf-convert-screenshots-guide",
      "pdf-to-text-extract-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/image-to-text-tesseract-ocr.webp",
      width: 1200,
      height: 675,
      alt: "Image to Text Tesseract WebAssembly OCR pipeline reading JPG, PNG, WebP, and BMP images locally",
      caption:
        "Extract editable printed text from screenshots, receipts, and book photos inside browser RAM—copy instantly or save UTF-8 .txt.",
      afterSectionIndex: 1,
    },
  },
  "pdf-document-analysis-metadata-fonts-guide": {
    sourceSlug: "pdf-document-analysis-metadata-fonts-guide",
    primaryKeyword: "PDF Document Analysis",
    relatedToolSlug: "pdf-document-analysis",
    relatedBlogSlugs: [
      "redact-pdf-permanently-black-out-guide",
      "ocr-pdf-make-scanned-documents-searchable",
      "batch-compress-pdf-multiple-files-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/pdf-document-analysis-audit.webp",
      width: 1200,
      height: 675,
      alt: "PDF Document Analysis forensic audit guide covering metadata, embedded fonts, page sizes, and word counts",
      caption:
        "Inspect PDF metadata, font inventories, mixed A4/Letter dimensions, forms, and word counts locally—exported as JSON or Markdown.",
      afterSectionIndex: 1,
    },
  },
  "delete-pdf-pages-remove-unwanted-guide": {
    sourceSlug: "delete-pdf-pages-remove-unwanted-guide",
    primaryKeyword: "Delete PDF Pages",
    relatedToolSlug: "delete-pdf-pages",
    relatedBlogSlugs: [
      "organize-delete-number-pdf-pages-guide",
      "extract-pdf-pages-save-selected-guide",
      "how-to-split-pdf-pages",
    ],
    visualGuide: {
      src: "/images/blog/guides/delete-pdf-pages-workflow.webp",
      width: 1200,
      height: 675,
      alt: "Three-step Delete PDF Pages workflow showing thumbnail flagging, zero-page safety guard, and lossless output",
      caption:
        "Remove blank duplex scans, stray separator sheets, and outdated pages visually inside browser RAM without re-printing.",
      afterSectionIndex: 1,
    },
  },
  "crop-pdf-margins-print-kindle-guide": {
    sourceSlug: "crop-pdf-margins-print-kindle-guide",
    primaryKeyword: "Crop PDF Margins",
    relatedToolSlug: "crop-pdf",
    relatedBlogSlugs: [
      "rotate-pdf-pages-permanently-guide",
      "delete-pdf-pages-remove-unwanted-guide",
      "redact-pdf-permanently-black-out-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/crop-pdf-cropbox-before-after.webp",
      width: 1200,
      height: 675,
      alt: "Before and after Crop PDF comparison showing wasted scanner borders trimmed via vector CropBox coordinates",
      caption:
        "Trim oversized whitespace and dark copier shadows using vector CropBox percentages—keeping fonts crisp on phones, Kindles, and print.",
      afterSectionIndex: 1,
    },
  },
  "add-text-to-pdf-type-on-forms-guide": {
    sourceSlug: "add-text-to-pdf-type-on-forms-guide",
    primaryKeyword: "Add Text to PDF",
    relatedToolSlug: "add-text-to-pdf",
    relatedBlogSlugs: [
      "fill-pdf-forms-acroform-flat-guide",
      "how-to-edit-pdf-online",
      "sign-pdf-online-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/add-text-to-pdf-form-placement.webp",
      width: 1200,
      height: 675,
      alt: "Add Text to PDF placement checklist comparing Add Text, Fill PDF Forms, and Edit PDF Online",
      caption:
        "Align crisp Helvetica vector text cleanly above flat form baselines—and pick the right tool for AcroForms vs. full page edits.",
      afterSectionIndex: 1,
    },
  },
  "add-images-to-pdf-logos-photos-guide": {
    sourceSlug: "add-images-to-pdf-logos-photos-guide",
    primaryKeyword: "Add Images to PDF",
    relatedToolSlug: "add-images-to-pdf",
    relatedBlogSlugs: [
      "add-watermark-to-pdf-text-logo-guide",
      "sign-pdf-online-guide",
      "pdf-to-image-extract-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/add-images-to-pdf-logo-ratio.webp",
      width: 1200,
      height: 675,
      alt: "Add Images to PDF guide covering transparent PNG logos, locked aspect scaling, and common invoice/ID uses",
      caption:
        "Embed transparent PNG logos, passport portraits, and payment QR codes locally while keeping proportions and vector text sharp.",
      afterSectionIndex: 1,
    },
  },
  "add-page-numbers-to-pdf-guide": {
    sourceSlug: "add-page-numbers-to-pdf-guide",
    primaryKeyword: "Add Page Numbers to PDF",
    relatedToolSlug: "add-page-numbers",
    relatedBlogSlugs: [
      "how-to-merge-pdf-online-free",
      "organize-delete-number-pdf-pages-guide",
      "add-watermark-to-pdf-text-logo-guide",
    ],
    visualGuide: {
      src: "/images/blog/guides/add-page-numbers-positions-guide.webp",
      width: 1200,
      height: 675,
      alt: "Add Page Numbers 6-zone placement map showing header/footer anchors, Skip Cover Page, and Page X of Y formats",
      caption:
        "Stamp crisp vector page numbers in any of 6 margin-safe header/footer positions with Skip Cover Page and custom starting numbers.",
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
