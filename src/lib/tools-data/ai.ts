import type { ToolDefinition } from "../tools-types";
import { defineTool } from "./helpers";

export const AI_TOOLS: ToolDefinition[] = [
  defineTool({
    slug: "ai-pdf-summarizer",
    category: "ai",
    name: "AI PDF Summarizer",
    shortName: "AI Summarizer",
    h1: "Free Online AI PDF Summarizer",
    tagline: "Generate structured summaries, key takeaways, and bullet highlights from any PDF",
    description:
      "Analyze multi-page PDF reports with our 100% local extractive NLP engine or optional cloud LLM synthesis—export clean summaries as Markdown, Word, or TXT.",
    fromLabel: "PDF",
    toLabel: "SUMMARY",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-cyan-50 dark:bg-cyan-950/60",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeText: "Local + Cloud AI",
    popular: true,
    featured: true,
    processingMode: "hybrid-ai",
    searchAliases: ["summarize pdf", "tldr pdf", "executive summary pdf"],
    seoTitle: "AI PDF Summarizer Free Online — Instant Key Takeaways & Executive Briefs",
    seoDescription:
      "Summarize long PDF documents into executive briefs and bullet points online free. Works locally via extractive NLP or via configured AI models.",
    keywords: ["AI PDF Summarizer", "summarize PDF online", "PDF summary generator"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["chat-with-pdf", "pdf-to-notes", "pdf-translator", "pdf-to-text"],
    steps: [
      { title: "Upload your PDF report", detail: "Drop any research paper, financial report, or manual." },
      { title: "Select summary depth", detail: "Choose Concise Brief, Detailed Key Takeaways, or Bullet Outline—locally or via AI engine." },
      { title: "Copy or export summary", detail: "Download your structured summary as Markdown (.md), Word (.docx), or Text (.txt)." },
    ],
    seoSections: [
      {
        heading: "Privacy-Respecting PDF Summarization: Local NLP + Optional Cloud AI",
        paragraphs: [
          "Extracting key points from a 40-page document should not force you to surrender confidential data. By default, our Local Extractive NLP Engine ranks sentences across headings, TF-IDF term frequency, and positional cues right inside your browser—with zero network calls. When our secure AI endpoint (or your own API key) is enabled, you can also run deep abstractive LLM synthesis.",
        ],
        bullets: [
          "Instant Local Extractive NLP mode works 100% offline with zero data sharing.",
          "Optional abstractive AI synthesis when server or session API keys are configured.",
          "Exports clean Markdown, DOCX, or plain text summaries.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does AI PDF Summarizer work without uploading my file?",
        answer: "Yes! Local Extractive NLP mode summarizes the document entirely inside your browser without sending any text over the internet.",
      },
    ],
  }),

  defineTool({
    slug: "chat-with-pdf",
    category: "ai",
    name: "Chat With PDF",
    shortName: "Chat With PDF",
    h1: "Free Online Chat With PDF & Ask Questions",
    tagline: "Ask natural questions about any PDF and get page-cited answers",
    description:
      "Interactive PDF Q&A workspace: indexes document pages locally for instant page-cited retrieval and connects to LLM synthesis when configured.",
    fromLabel: "PDF",
    toLabel: "Q&A",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-sky-50 dark:bg-sky-950/60",
    iconColor: "text-sky-600 dark:text-sky-400",
    badgeText: "Page Citations",
    featured: true,
    processingMode: "hybrid-ai",
    searchAliases: ["ask questions about pdf", "pdf chatbot", "query pdf"],
    seoTitle: "Chat With PDF Free Online — Ask Questions With Page Citations",
    seoDescription:
      "Ask questions about any PDF document and get grounded, page-cited answers. Runs local passage search in browser plus optional LLM Q&A.",
    keywords: ["Chat With PDF", "Ask Questions About PDF", "PDF Q&A tool"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["ai-pdf-summarizer", "pdf-to-notes", "pdf-document-analysis", "pdf-to-text"],
    steps: [
      { title: "Load your PDF", detail: "All pages are indexed cleanly into searchable sections inside your browser." },
      { title: "Ask any question", detail: "Type questions like 'What were the Q4 KPI highlights?' or click suggested prompts." },
      { title: "Review cited answers", detail: "Inspect grounded answers with exact page references and export chat notes." },
    ],
    seoSections: [
      {
        heading: "Query Long Documents With Grounded Page References",
        paragraphs: [
          "Reading an entire 80-page handbook just to verify one clause or deadline wastes valuable time. Chat With PDF builds an in-memory BM25 semantic index over every PDF page right inside your browser, retrieves the highest-scoring passages with exact page citations, and optionally synthesizes natural conversational answers when an AI key is configured.",
        ],
        bullets: [
          "Every answer cites exact page numbers and matching document excerpts.",
          "Works offline via local BM25 passage retrieval or online via configured LLM.",
        ],
      },
    ],
    faqs: [
      {
        question: "How accurate are the page citations?",
        answer: "Passages are indexed per PDF page directly from extracted PDF text, ensuring citations match exact source pages.",
      },
    ],
  }),

  defineTool({
    slug: "pdf-translator",
    category: "ai",
    name: "PDF Translator",
    shortName: "PDF Translator",
    h1: "Free Online PDF Translator",
    tagline: "Translate PDF text into Spanish, French, German, Arabic, Urdu, Hindi, Chinese & more",
    description:
      "Extract structured PDF content and translate cleanly using on-device browser Translator APIs (when supported), configured AI translation, or your own API key.",
    fromLabel: "PDF",
    toLabel: "TRANSLATED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-teal-50 dark:bg-teal-950/60",
    iconColor: "text-teal-600 dark:text-teal-400",
    badgeText: "20+ Languages",
    popular: true,
    processingMode: "hybrid-ai",
    searchAliases: ["translate pdf", "ai pdf translator", "convert pdf language"],
    seoTitle: "PDF Translator Online Free — Translate PDF Documents Cleanly",
    seoDescription:
      "Translate PDF documents into multiple languages and export clean DOCX, TXT, or PDF files. Supports on-device Chrome Translator & AI translation.",
    keywords: ["PDF Translator", "translate PDF document", "AI PDF translator"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["pdf-to-word", "ocr-pdf", "ai-pdf-summarizer", "pdf-to-text"],
    steps: [
      { title: "Upload your PDF", detail: "Extract structured paragraphs and headings locally." },
      { title: "Select target language", detail: "Pick from Spanish, French, German, Arabic, Urdu, Hindi, Portuguese, Chinese, Japanese, and more." },
      { title: "Translate & export", detail: "Download the translated text as .txt or editable Word (.docx)." },
    ],
    seoSections: [
      {
        heading: "Honest, Structure-Preserving Multilingual PDF Translation",
        paragraphs: [
          "PDF-Converter7 extracts your PDF paragraphs cleanly before translating so sentences aren't broken mid-line. Translation runs via your browser's built-in on-device Translator API when available, our secure server translation endpoint when configured, or your own optional session API key—and honestly reports configuration requirements instead of ever faking untranslated text.",
        ],
        bullets: [
          "Preserves paragraph and heading structure for clean .docx and .txt exports.",
          "Supports browser on-device Translator API, server AI keys, or private BYOK keys.",
        ],
      },
    ],
    faqs: [
      {
        question: "What if my PDF is scanned in another language?",
        answer: "Run the scanned PDF through OCR PDF first (selecting the document's source language) to extract selectable text, then translate it here.",
      },
      {
        question: "Why might translation prompt for an API key or supported browser?",
        answer: "Real neural translation requires either a browser supporting the experimental on-device Translator API or an active server/session AI translation key. We never fake translations.",
      },
    ],
  }),

  defineTool({
    slug: "pdf-to-notes",
    category: "ai",
    name: "PDF to Notes",
    shortName: "PDF to Notes",
    h1: "Free Online PDF to Study Notes Converter",
    tagline: "Turn dense textbooks and PDFs into structured study outlines and key terms",
    description:
      "Convert long PDF lectures and articles into clean Cornell-style notes, topic headings, glossary definitions, and study bullet points in Markdown or Word.",
    fromLabel: "PDF",
    toLabel: "NOTES",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-cyan-50 dark:bg-cyan-950/60",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeText: "Study Outlines",
    processingMode: "hybrid-ai",
    searchAliases: ["pdf to study notes", "lecture pdf to notes", "cornell notes from pdf"],
    seoTitle: "PDF to Notes Free Online — Turn Textbooks & Slides Into Study Outlines",
    seoDescription:
      "Transform long PDFs and lecture handouts into structured study notes, key definitions, and Markdown/Word outlines online free.",
    keywords: ["PDF to Notes", "PDF to study notes", "generate notes from PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["ai-pdf-summarizer", "chat-with-pdf", "pdf-to-word", "highlight-pdf"],
    steps: [
      { title: "Upload lecture or article PDF", detail: "Select any textbook chapter, slide handout, or research article." },
      { title: "Structure study notes", detail: "Automatically organizes headings, top takeaways, key terms, and review questions." },
      { title: "Download Markdown or Word", detail: "Save clean study notes ready for Notion, Obsidian, Google Docs, or Word." },
    ],
    seoSections: [
      {
        heading: "Convert Dense Handouts Into Exam-Ready Study Guides",
        paragraphs: [
          "Highlighting every line in a 60-page PDF leaves you rereading the whole file before exams. PDF to Notes distills section headings, key concepts, definitions, and review prompts into clean Markdown (`.md`) and Word (`.docx`) notes.",
        ],
        bullets: [
          "Formats headings, key takeaways, vocabulary terms, and study questions.",
          "Markdown output pastes directly into Notion, Obsidian, and Bear.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I import the notes into Notion or Obsidian?",
        answer: "Yes! Download the generated .md Markdown file or copy it directly into Notion, Obsidian, or any Markdown editor.",
      },
    ],
  }),

  defineTool({
    slug: "extract-tables-from-pdf",
    category: "ai",
    name: "Extract Tables From PDF",
    shortName: "Extract Tables",
    h1: "Free Online Extract Tables From PDF Tool",
    tagline: "Detect and inspect PDF table grids with CSV, Excel, JSON, and Markdown export",
    description:
      "Automatically detect columnar tables inside PDF invoices and reports, preview rows visually, and download as Excel (.xlsx), CSV, JSON, or Markdown.",
    fromLabel: "PDF",
    toLabel: "TABLES",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeText: "XLSX / CSV / JSON",
    processingMode: "browser-only",
    searchAliases: ["pdf table extractor", "pdf to csv", "pdf to json table"],
    seoTitle: "Extract Tables From PDF Free Online — Export to CSV, XLSX, JSON & Markdown",
    seoDescription:
      "Detect and extract structured tables from PDF documents online free. Preview detected rows and export to Excel, CSV, JSON, or Markdown.",
    keywords: ["Extract tables from PDF", "PDF table extractor", "PDF to JSON table"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["pdf-to-excel", "excel-to-pdf", "pdf-document-analysis", "pdf-to-text"],
    steps: [
      { title: "Upload PDF containing tables", detail: "Drop financial statements, price lists, or invoices." },
      { title: "Inspect detected grid", detail: "Coordinate clustering groups multi-column rows and previews the table." },
      { title: "Export in your format", detail: "Download clean .csv, .xlsx, .json, or Markdown tables." },
    ],
    seoSections: [
      {
        heading: "Structured Table Extraction for Analysts, Developers, and Accountants",
        paragraphs: [
          "Whether you need JSON records for an API, Markdown tables for technical docs, or clean CSV/XLSX spreadsheets for accounting, Extract Tables From PDF recovers tabular coordinates locally without exposing financial records.",
        ],
        bullets: [
          "Exports JSON arrays, Markdown tables, UTF-8 CSV, and Excel .xlsx.",
          "100% browser-side table clustering.",
        ],
      },
    ],
    faqs: [
      {
        question: "What formats can I export extracted tables to?",
        answer: "You get .xlsx, .csv, .json, and Markdown table formats in one pass.",
      },
    ],
  }),

  defineTool({
    slug: "ocr-pdf",
    category: "ai",
    name: "OCR PDF",
    shortName: "OCR PDF",
    h1: "Free Online OCR PDF Tool — Make Scans Searchable",
    tagline: "Recognize text inside scanned PDFs using WebAssembly Tesseract OCR",
    description:
      "Run real Tesseract OCR directly inside your browser to convert flat scanned PDFs into searchable PDFs (with selectable invisible text layer) and editable .txt/.docx.",
    fromLabel: "SCAN",
    toLabel: "SEARCHABLE",
    accept: ".pdf,application/pdf",
    acceptLabel: "Scanned PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-cyan-50 dark:bg-cyan-950/60",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeText: "Tesseract WASM",
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["searchable pdf", "scanned pdf to text", "optical character recognition pdf"],
    seoTitle: "OCR PDF Online Free — Convert Scanned PDF to Searchable Text",
    seoDescription:
      "Run optical character recognition (OCR) on scanned PDFs online free inside your browser. Export searchable PDFs, TXT, and DOCX via Tesseract.",
    keywords: ["OCR PDF", "make scanned PDF searchable", "OCR PDF online free"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["image-to-text", "pdf-to-word", "pdf-to-text", "pdf-translator"],
    steps: [
      { title: "Upload your scanned PDF", detail: "Select a camera-scanned PDF or image-based document." },
      { title: "Select OCR language", detail: "Choose English, Spanish, French, German, Arabic, Urdu, Hindi, or Chinese." },
      { title: "Download searchable PDF & text", detail: "Get a searchable PDF with an embedded text layer plus downloadable .txt." },
    ],
    seoSections: [
      {
        heading: "Turn Flat PDF Scans Into Searchable, Copyable Documents Locally",
        paragraphs: [
          "Camera scans and flatbed scanner PDFs store pages as flat pixel images—meaning Ctrl+F search finds zero matches and PDF to Word cannot read words. Our OCR PDF tool runs Tesseract WebAssembly inside your browser to recognize words and bounding boxes on every page, then embeds an aligned invisible selectable text layer back onto the PDF.",
        ],
        bullets: [
          "True Tesseract OCR engine running client-side in WebAssembly.",
          "Outputs both a Searchable PDF and extracted plain text (.txt).",
          "Supports major world languages for international scans.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why does the first OCR run take a few extra seconds?",
        answer: "Your browser downloads and caches the compressed Tesseract language traineddata model once so OCR runs accurately locally.",
      },
      {
        question: "Does OCR PDF keep the original scanned page appearance?",
        answer: "Yes. The original page scan stays visually identical while an invisible selectable text layer is placed at each recognized word's coordinates.",
      },
    ],
  }),

  defineTool({
    slug: "image-to-text",
    category: "ai",
    name: "Image to Text",
    shortName: "Image to Text",
    h1: "Free Online Image to Text (OCR) Converter",
    tagline: "Extract editable text from JPG, PNG, WebP, and BMP photos with Tesseract OCR",
    description:
      "Recognize printed text from receipts, screenshots, book pages, and camera photos inside your browser—copy instantly or export as .txt.",
    fromLabel: "IMG",
    toLabel: "TEXT",
    accept: ".jpg,.jpeg,.png,.webp,.bmp,image/*",
    acceptLabel: "Images (.jpg, .png, .webp, .bmp)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-cyan-50 dark:bg-cyan-950/60",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeText: "OCR Engine",
    processingMode: "browser-only",
    searchAliases: ["photo to text", "screenshot to text", "ocr image online"],
    seoTitle: "Image to Text (OCR) Converter Free Online — JPG & PNG to Text",
    seoDescription:
      "Extract editable text from JPG, PNG, WebP, and screenshot images online free using browser-based Tesseract OCR with instant clipboard copy.",
    keywords: ["Image to Text", "OCR image online", "extract text from image free"],
    sampleIds: ["product-jpg"],
    relatedSlugs: ["ocr-pdf", "jpg-to-pdf", "image-to-pdf", "pdf-to-text"],
    steps: [
      { title: "Drop an image or screenshot", detail: "Upload a JPG, PNG, WebP, or BMP picture containing printed text." },
      { title: "Select language & run OCR", detail: "Tesseract WebAssembly recognizes words and reports confidence score." },
      { title: "Copy or download text", detail: "Copy text straight to clipboard or save as a UTF-8 .txt file." },
    ],
    seoSections: [
      {
        heading: "Grab Editable Text From Screenshots, Receipts, and Book Pages",
        paragraphs: [
          "Retyping tracking numbers, lecture slides, or printed receipts by hand leads to typos. Image to Text runs real Tesseract optical character recognition in your browser so receipts and screenshots never leave your phone or laptop.",
        ],
        bullets: [
          "Displays recognition confidence percentage alongside recognized text.",
          "One-click Copy Text plus .txt download.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I improve OCR accuracy on photos?",
        answer: "Use well-lit, unblurred, upright photos with clear dark text against a light background.",
      },
    ],
  }),

  defineTool({
    slug: "pdf-document-analysis",
    category: "ai",
    name: "PDF Document Analysis",
    shortName: "PDF Analysis",
    h1: "Free Online PDF Document Analysis & Inspector",
    tagline: "Inspect PDF fonts, metadata, word counts, page sizes, security flags, and keywords",
    description:
      "Deep technical & content audit for any PDF: view PDF metadata, fonts inventory, page dimensions, embedded forms/images, reading time, and top terms.",
    fromLabel: "PDF",
    toLabel: "AUDIT",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-800 dark:text-slate-200",
    badgeText: "Forensic Audit",
    processingMode: "browser-only",
    searchAliases: ["inspect pdf metadata", "check pdf fonts", "pdf word count", "analyze pdf"],
    seoTitle: "PDF Document Analysis Free Online — Inspect Fonts, Metadata & Stats",
    seoDescription:
      "Analyze PDF metadata, embedded fonts, page dimensions, word counts, form fields, and top keywords online free inside your browser.",
    keywords: ["PDF document analysis", "PDF metadata viewer", "PDF word counter", "check PDF fonts"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["pdf-to-text", "ai-pdf-summarizer", "redact-pdf", "compress-pdf"],
    steps: [
      { title: "Upload any PDF file", detail: "Drop a report, eBook, or form to audit." },
      { title: "Inspect full document report", detail: "View page sizes, fonts, metadata, encryption, reading time, and top terms." },
      { title: "Export JSON or Markdown report", detail: "Download the complete structural analysis report for documentation." },
    ],
    seoSections: [
      {
        heading: "Complete Structural & Content Visibility Before Publishing or Printing",
        paragraphs: [
          "Publishers, compliance teams, and students often need to check exact word counts, verify whether private author metadata is still attached, confirm page sizes (A4 vs Letter), or inspect embedded fonts before sending files to print. PDF Document Analysis surfaces everything locally in one clean audit report.",
        ],
        bullets: [
          "Extracts Title, Author, Subject, Creator, Producer, Creation/Modification dates.",
          "Lists page dimensions, fonts used, AcroForm count, reading time, and top terms.",
          "Exports clean JSON and Markdown audit summaries.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I strip private Author or Creator metadata found during analysis?",
        answer: "Run your file through Compress PDF (Lossless mode) or Redact PDF to clear document metadata fields cleanly.",
      },
    ],
  }),
];
