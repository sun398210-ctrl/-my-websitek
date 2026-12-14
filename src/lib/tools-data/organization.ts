import type { ToolDefinition } from "../tools-types";
import { defineTool } from "./helpers";

export const ORGANIZATION_TOOLS: ToolDefinition[] = [
  defineTool({
    slug: "merge-pdf",
    category: "organization",
    name: "Merge PDF",
    shortName: "Merge PDF",
    h1: "Free Online Merge PDF Tool",
    tagline: "Combine multiple PDF documents into one clean, ordered PDF file",
    description:
      "Join two or more PDF files in any custom order losslessly inside your browser—preserving original text, links, and formatting.",
    fromLabel: "PDFs",
    toLabel: "1 PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "2+ PDF files (.pdf)",
    multiple: true,
    minFiles: 2,
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeText: "Lossless Join",
    popular: true,
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["combine pdf", "join pdf files", "merge multiple pdfs"],
    seoTitle: "Merge PDF Files Online Free — Combine PDFs Losslessly",
    seoDescription:
      "Merge multiple PDF files into one document online free. Reorder files, keep lossless text and layout, and download with zero watermarks.",
    keywords: ["Merge PDF", "combine PDF files", "join PDF online", "merge PDF free"],
    sampleIds: ["quarterly-report", "appendix-pdf"],
    relatedSlugs: ["split-pdf", "organize-pdf", "compress-pdf", "add-page-numbers"],
    steps: [
      { title: "Select 2 or more PDFs", detail: "Drop multiple PDF files or click Load 2 Sample PDFs to test immediately." },
      { title: "Arrange document order", detail: "Use Up/Down controls to set the exact sequence of documents." },
      { title: "Merge and download", detail: "Combine every page losslessly into a single PDF in seconds." },
    ],
    seoSections: [
      {
        heading: "Combine Contracts, Resumes, and Reports Without Quality Loss",
        paragraphs: [
          "Sending five separate PDF attachments looks messy and risks recipients overlooking key pages. PDF-Converter7 copies vector page objects directly using pdf-lib so fonts, hyperlinks, and crisp vector diagrams stay identical to the originals.",
        ],
        bullets: [
          "True lossless binary page merging with zero rasterization.",
          "Arrange document order freely before exporting.",
          "Ideal for pairing resumes with certificates, invoices, or appendices.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does merging PDFs reduce text quality?",
        answer: "No. Pages are copied losslessly via pdf-lib without re-rendering text as images.",
      },
      {
        question: "How many PDFs can I merge at once?",
        answer: "You can combine dozens of PDF files directly in browser memory; Pro removes daily task limits.",
      },
    ],
  }),

  defineTool({
    slug: "split-pdf",
    category: "organization",
    name: "Split PDF",
    shortName: "Split PDF",
    h1: "Free Online Split PDF Tool",
    tagline: "Separate PDF pages by visual thumbnails, ranges, or equal chunks",
    description:
      "Preview page thumbnails visually, extract page ranges like 1-3, 5, burst every page into individual PDFs, or split into equal multi-page chunks.",
    fromLabel: "PDF",
    toLabel: "SPLIT",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-orange-50 dark:bg-orange-950/60",
    iconColor: "text-orange-600 dark:text-orange-400",
    badgeText: "Visual Picker",
    popular: true,
    processingMode: "browser-only",
    searchAliases: ["separate pdf pages", "divide pdf", "split pdf by range"],
    seoTitle: "Split PDF Online Free — Separate & Extract PDF Pages",
    seoDescription:
      "Split PDF files online free by custom page ranges, individual pages, or fixed chunks with clickable page thumbnail previews.",
    keywords: ["Split PDF", "separate PDF pages", "split PDF by range", "cut PDF online"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["extract-pdf-pages", "delete-pdf-pages", "merge-pdf", "organize-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Drop any multi-page PDF to render instant clickable page thumbnails." },
      { title: "Choose split mode", detail: "Extract specific ranges, burst every page, or split into N-page chunks." },
      { title: "Download PDF or ZIP", detail: "Get a clean single PDF or a ZIP bundle containing all split parts." },
    ],
    seoSections: [
      {
        heading: "Three Flexible Ways to Split Any PDF Document",
        paragraphs: [
          "Whether you need to pull chapter 2 out of a 100-page report, break a multi-invoice scan into individual files, or divide a packet every 5 pages, our visual Split PDF workspace handles every case cleanly without uploading private files.",
        ],
        bullets: [
          "Visual clickable page thumbnails plus range notation (e.g. 1-3, 5, 8).",
          "Burst-every-page mode exports all individual PDFs inside one ZIP.",
          "Fixed chunk mode splits documents evenly by page count.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I preview pages before splitting?",
        answer: "Yes! Thumbnail previews render automatically inside your browser when you upload a PDF.",
      },
      {
        question: "How do I split every single page into its own PDF?",
        answer: "Select the Every Page Separate mode and download the generated ZIP archive containing one PDF per page.",
      },
    ],
  }),

  defineTool({
    slug: "extract-pdf-pages",
    category: "organization",
    name: "Extract PDF Pages",
    shortName: "Extract Pages",
    h1: "Free Online Extract PDF Pages Tool",
    tagline: "Select and export only the exact PDF pages you need",
    description:
      "Click visual thumbnails or type ranges like 2, 4-7 to pull specific pages out of a larger PDF into one clean PDF or individual files.",
    fromLabel: "PDF",
    toLabel: "PAGES",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-yellow-50 dark:bg-yellow-950/60",
    iconColor: "text-yellow-700 dark:text-yellow-400",
    badgeText: "Page Selector",
    processingMode: "browser-only",
    searchAliases: ["pull pages from pdf", "save specific pages from pdf"],
    seoTitle: "Extract PDF Pages Free Online — Export Selected Pages",
    seoDescription:
      "Extract specific pages from a PDF document online free using visual page previews and range selection with lossless quality.",
    keywords: ["Extract PDF pages", "save selected PDF pages", "pull pages from PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["split-pdf", "delete-pdf-pages", "organize-pdf", "merge-pdf"],
    steps: [
      { title: "Load your PDF", detail: "Upload a PDF to display thumbnail previews of its pages." },
      { title: "Select pages to keep", detail: "Click page cards or enter ranges like 1, 3-5." },
      { title: "Export selected pages", detail: "Download a new lossless PDF containing only your chosen pages." },
    ],
    seoSections: [
      {
        heading: "Keep Only the Pages That Matter",
        paragraphs: [
          "Avoid sharing bloated 40-page packets when someone only asked for the signed signature page or summary table. Extract PDF Pages builds a brand-new lossless PDF containing only the selected pages without modifying your original file.",
        ],
        bullets: [
          "Non-destructive: your original PDF stays untouched on disk.",
          "Supports both visual thumbnail clicks and range syntax.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does extracting pages alter my original PDF file?",
        answer: "No. It creates a new download file containing only your chosen pages.",
      },
    ],
  }),

  defineTool({
    slug: "delete-pdf-pages",
    category: "organization",
    name: "Delete PDF Pages",
    shortName: "Delete Pages",
    h1: "Free Online Delete PDF Pages Tool",
    tagline: "Remove blank, unwanted, or outdated pages from any PDF cleanly",
    description:
      "Click unwanted page thumbnails or enter page numbers to remove them and download a clean trimmed PDF losslessly.",
    fromLabel: "PDF",
    toLabel: "TRIMMED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-red-50 dark:bg-red-950/60",
    iconColor: "text-red-600 dark:text-red-400",
    badgeText: "Remove Pages",
    processingMode: "browser-only",
    searchAliases: ["remove pages from pdf", "trim pdf pages"],
    seoTitle: "Delete PDF Pages Free Online — Remove Unwanted Pages",
    seoDescription:
      "Remove unwanted or blank pages from any PDF online free. Visually mark pages for deletion and download a clean PDF locally.",
    keywords: ["Delete PDF pages", "remove pages from PDF", "trim PDF pages online"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["extract-pdf-pages", "organize-pdf", "split-pdf", "compress-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Open your PDF to see visual thumbnails of every page." },
      { title: "Mark pages to delete", detail: "Click pages or specify ranges like 2, 4-5 to exclude them." },
      { title: "Save clean PDF", detail: "Download your trimmed PDF with unwanted pages removed." },
    ],
    seoSections: [
      {
        heading: "Clean Up Blank or Confidential Pages Before Sharing",
        paragraphs: [
          "Scanners and word processors often leave trailing blank pages or internal cover sheets at the start or end of a PDF. Delete PDF Pages lets you inspect every page visually, mark the ones to drop, and export a clean final document in seconds.",
        ],
        bullets: [
          "Safety check ensures you always keep at least one valid page.",
          "Instant lossless rebuilding in your browser.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I undo marking a page before downloading?",
        answer: "Yes. Simply click the marked thumbnail again to unmark it before clicking Delete Pages.",
      },
    ],
  }),

  defineTool({
    slug: "reorder-pdf-pages",
    category: "organization",
    name: "Reorder PDF Pages",
    shortName: "Reorder Pages",
    h1: "Free Online Reorder PDF Pages Tool",
    tagline: "Rearrange, move, or reverse the sequence of pages in any PDF",
    description:
      "Visually inspect PDF thumbnails, move pages earlier or later, reverse page order in one click, and save the resequenced PDF.",
    fromLabel: "PDF",
    toLabel: "SORTED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeText: "Sort Pages",
    processingMode: "browser-only",
    searchAliases: ["rearrange pdf pages", "reverse pdf order", "sort pdf pages"],
    seoTitle: "Reorder PDF Pages Free Online — Rearrange & Reverse Pages",
    seoDescription:
      "Reorder and rearrange PDF pages visually online free. Move pages forward/backward or reverse scan order cleanly in your browser.",
    keywords: ["Reorder PDF pages", "rearrange PDF pages", "reverse PDF page order"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["organize-pdf", "rotate-pdf", "duplicate-pdf-pages", "merge-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Load a PDF to render ordered page thumbnails." },
      { title: "Arrange page sequence", detail: "Move individual pages left/right or reverse the entire document order." },
      { title: "Export sorted PDF", detail: "Download your reordered PDF with lossless vector quality." },
    ],
    seoSections: [
      {
        heading: "Fix Backwards Scanners and Misplaced Report Sections",
        paragraphs: [
          "Document feeders occasionally scan stacks upside-down or back-to-front. Our visual Reorder PDF Pages workspace lets you reverse page sequences in one click or shift individual pages to their proper positions.",
        ],
        bullets: [
          "1-click Reverse Order button for backwards document scans.",
          "Visual drag-and-button page positioning with live page numbers.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does reordering PDF pages affect hyperlinks or text sharpness?",
        answer: "No. Pages are reassembled losslessly via pdf-lib without degrading resolution.",
      },
    ],
  }),

  defineTool({
    slug: "rotate-pdf",
    category: "organization",
    name: "Rotate PDF",
    shortName: "Rotate PDF",
    h1: "Free Online Rotate PDF Pages Tool",
    tagline: "Fix sideways or upside-down PDF pages permanently (90°, 180°, 270°)",
    description:
      "Rotate all pages together or rotate individual PDF pages 90° clockwise, counter-clockwise, or 180° with live visual thumbnails.",
    fromLabel: "PDF",
    toLabel: "ROTATED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-sky-50 dark:bg-sky-950/60",
    iconColor: "text-sky-600 dark:text-sky-400",
    badgeText: "90° / 180° / 270°",
    processingMode: "browser-only",
    searchAliases: ["turn pdf sideways", "fix upside down pdf", "rotate single pdf page"],
    seoTitle: "Rotate PDF Free Online — Permanently Fix PDF Orientation",
    seoDescription:
      "Rotate all or individual PDF pages 90°, 180°, or 270° online free. Permanently save corrected orientation locally in your browser.",
    keywords: ["Rotate PDF", "rotate PDF pages permanently", "fix upside down PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["organize-pdf", "reorder-pdf-pages", "merge-pdf", "compress-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Select a PDF with sideways or upside-down pages." },
      { title: "Rotate all or individual pages", detail: "Click Rotate 90° on specific page thumbnails or apply a global rotation." },
      { title: "Save permanently rotated PDF", detail: "Download the corrected PDF so orientation sticks in every viewer." },
    ],
    seoSections: [
      {
        heading: "Save Permanent PDF Orientation—Not Just a Temporary Viewer Spin",
        paragraphs: [
          "Rotating a page inside a browser viewer only turns it temporarily on your screen. Rotate PDF updates the native PDF page rotation metadata permanently using pdf-lib so recipients see every page upright on phones, laptops, and printers.",
        ],
        bullets: [
          "Supports rotating individual landscape tables inside portrait reports.",
          "Zero quality loss because only page rotation flags are updated.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I rotate just page 2 without rotating the rest of the PDF?",
        answer: "Yes. Click the rotation button directly on page 2's thumbnail preview, or use quick Rotate All buttons.",
      },
    ],
  }),

  defineTool({
    slug: "organize-pdf",
    category: "organization",
    name: "Organize PDF",
    shortName: "Organize PDF",
    h1: "Free Online Organize PDF Pages Workbench",
    tagline: "Reorder, rotate, duplicate, delete, and insert pages in one visual studio",
    description:
      "Complete page-level PDF organizer: combine multiple PDFs, reorder pages, rotate sideways sheets, duplicate pages, insert blank pages, and remove extras.",
    fromLabel: "PDF",
    toLabel: "ORGANIZED",
    accept: ".pdf,application/pdf",
    acceptLabel: "One or more PDF files (.pdf)",
    multiple: true,
    minFiles: 1,
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeText: "All-in-One Studio",
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["pdf page organizer", "insert blank page pdf", "manage pdf pages"],
    seoTitle: "Organize PDF Pages Free — Sort, Rotate & Trim",
    seoDescription:
      "Visual PDF page organizer: rearrange, rotate, duplicate, delete, and combine pages from multiple PDFs locally in your browser.",
    keywords: ["Organize PDF", "PDF page manager", "rearrange and rotate PDF pages"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["merge-pdf", "split-pdf", "rotate-pdf", "delete-pdf-pages"],
    steps: [
      { title: "Upload one or more PDFs", detail: "Every page appears as an interactive thumbnail card." },
      { title: "Organize visually", detail: "Move pages, rotate 90°, duplicate copies, insert blank dividers, or delete pages." },
      { title: "Export organized PDF", detail: "Save your clean custom-structured PDF losslessly." },
    ],
    seoSections: [
      {
        heading: "Complete Control Over Every Page of Your Document",
        paragraphs: [
          "When preparing complex project packets or legal binders, you often need to merge appendices, rotate one landscape chart, duplicate a form page, and delete a blank sheet all in one pass. Organize PDF puts every page manipulation action into one responsive thumbnail grid.",
        ],
        bullets: [
          "Supports combining multiple PDFs directly inside the page grid.",
          "Per-page rotate, duplicate, move, and delete controls plus Add Blank Page.",
          "Lossless vector assembly via pdf-lib in browser memory.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I upload a second PDF and mix its pages with the first?",
        answer: "Yes. Use Add More Files to append another PDF into the grid, then rearrange pages in any order.",
      },
    ],
  }),

  defineTool({
    slug: "duplicate-pdf-pages",
    category: "organization",
    name: "Duplicate PDF Pages",
    shortName: "Duplicate Pages",
    h1: "Free Online Duplicate PDF Pages Tool",
    tagline: "Clone or repeat specific PDF pages cleanly in place",
    description:
      "Click any PDF page thumbnail to insert duplicate copies right next to it or repeat a template page multiple times cleanly.",
    fromLabel: "PDF",
    toLabel: "CLONED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeText: "Clone Pages",
    processingMode: "browser-only",
    searchAliases: ["copy pdf page", "repeat pdf page", "clone page in pdf"],
    seoTitle: "Duplicate PDF Pages Free Online — Repeat & Clone Pages",
    seoDescription:
      "Duplicate or repeat selected pages inside any PDF document online free. Visual thumbnail cloning with lossless pdf-lib assembly.",
    keywords: ["Duplicate PDF pages", "clone PDF page", "repeat page in PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["organize-pdf", "reorder-pdf-pages", "merge-pdf", "extract-pdf-pages"],
    steps: [
      { title: "Upload your PDF", detail: "Preview thumbnails of every page in your document." },
      { title: "Click pages to duplicate", detail: "Clone specific worksheet, label, or form pages as many times as needed." },
      { title: "Download updated PDF", detail: "Export a clean PDF containing all duplicated pages." },
    ],
    seoSections: [
      {
        heading: "Repeat Worksheets, Labels, and Template Pages Effortlessly",
        paragraphs: [
          "Teachers duplicating blank answer sheets, warehouse teams printing multiple shipping label copies, or designers repeating divider pages can clone pages visually without manually duplicating files and merging them.",
        ],
        bullets: [
          "Instant visual clone counter per page.",
          "Zero quality loss or file bloat thanks to shared PDF page structures.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does duplicating pages make the PDF file huge?",
        answer: "Using pdf-lib object copying and object streams keeps file sizes compact while maintaining sharp quality.",
      },
    ],
  }),
  defineTool({
    slug: "crop-pdf",
    category: "organization",
    name: "Crop PDF",
    shortName: "Crop PDF",
    h1: "Crop PDF Pages Online Free",
    tagline: "Trim whitespace borders, scanner edges, or headers from PDF pages losslessly",
    description:
      "Crop white margins, dark scanner borders, or repeating headers across all or selected PDF pages cleanly without rasterizing vector text.",
    fromLabel: "PDF",
    toLabel: "Cropped PDF",
    accept: ".pdf",
    acceptLabel: "PDF Documents (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeText: "Vector Box Crop",
    processingMode: "browser-only",
    searchAliases: ["trim pdf margins", "cut pdf borders", "crop pdf margins online"],
    seoTitle: "Crop PDF Margins Online Free — Lossless Vector Trim",
    seoDescription:
      "Crop whitespace margins and scanner borders from PDF pages online free. Lossless vector CropBox adjustment with custom top, bottom, left, and right trim.",
    keywords: ["Crop PDF", "trim PDF margins", "crop PDF online free", "remove PDF borders"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["delete-pdf-pages", "split-pdf", "organize-pdf", "compress-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Load any multi-page or scanned PDF document inside your browser." },
      { title: "Choose crop margins or preset", detail: "Trim outer margins uniformly, strip headers/footers, or customize top/right/bottom/left percentages." },
      { title: "Download cropped PDF", detail: "Save your clean trimmed PDF with selectable text and links preserved." },
    ],
    seoSections: [
      {
        heading: "Trim Scanner Borders & Excess Margins Without Losing Sharpness",
        paragraphs: [
          "Wide empty borders make mobile reading awkward and waste ink when printing. Crop PDF adjusts the native PDF CropBox and MediaBox vector coordinates so fonts stay crisp, links keep working, and unneeded whitespace vanishes cleanly.",
        ],
        bullets: [
          "Preserves vector fonts, searchable text, and hyperlinks without blurring.",
          "Quick presets for uniform whitespace trimming or header/footer margin removal.",
          "Apply margins globally or target specific page ranges such as 1-3, 5.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does cropping PDF pages reduce text quality?",
        answer: "No. Cropping updates page boundary boxes directly inside the PDF structure without rasterizing text to images.",
      },
      {
        question: "Can I crop only specific pages instead of the whole file?",
        answer: "Yes. Enter an optional page range such as 2-4 to leave cover or title pages untouched.",
      },
    ],
  }),
];
