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
    searchAliases: ["summarize pdf", "tldr pdf", "executive summary pdf", "offline pdf summarizer", "summarize long pdf free", "pdf tldr generator"],
    seoTitle: "AI PDF Summarizer Free — Local Offline or Cloud AI",
    seoDescription:
      "Summarize long PDF reports online free with no login. Run 100% local extractive NLP offline or consent-based Cloud AI—export Markdown, DOCX, or TXT.",
    keywords: ["AI PDF Summarizer", "AI PDF summarizer free no login", "offline PDF summarizer", "summarize long PDF locally", "PDF TLDR summary generator", "executive summary from PDF"],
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
      {
        heading: "When to Use Extractive Mode vs. Generative AI Summaries",
        paragraphs: [
          "Legal briefs, medical chart exports, and pre-earnings board decks frequently prohibit routing text through third-party cloud APIs. Running the built-in TF-IDF and structural sentence scorer keeps every token strictly inside your browser tab while spotlighting thesis claims, numeric findings, and executive recommendations straight from the source wording.",
          "For public whitepapers, academic preprints, or multi-chapter policy drafts where paraphrased plain-English synthesis helps faster comprehension, enabling your own API key or the configured AI route transforms verbose sections into crisp action lists and executive recaps ready to paste into briefs or emails.",
          "PDF-Converter7 provides its entire catalog without subscriptions, so extractive summaries, Markdown downloads, and every utility across the site stay open at zero cost.",
        ],
        bullets: [
          "Preserves factual exactness in extractive mode because sentences are ranked directly from original prose.",
          "Handles multi-page PDFs cleanly by processing page text streams progressively without timing out.",
          "Supports instant Markdown export with section subheadings ready for Notion, Google Docs, or Word.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does AI PDF Summarizer work without uploading my file?",
        answer: "Yes! Local Extractive NLP mode summarizes the document entirely inside your browser without sending any text over the internet.",
      },
      {
        question: "Can it summarize scanned image-only PDFs?",
        answer: "Image-only scans lack a selectable text stream. Process your scan through OCR PDF first to add searchable text, then summarize the recognized document here.",
      },
      {
        question: "Which summary export format preserves formatting best?",
        answer: "Exporting as Word (.docx) keeps clean native paragraph spacing and bullet points, while Markdown (.md) suits developer wikis and note apps.",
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
    searchAliases: ["ask questions about pdf", "pdf chatbot", "query pdf", "chatpdf free alternative", "ask pdf questions free", "private chatpdf alternative", "pdf qa no daily limit"],
    seoTitle: "Chat With PDF Free — Page-Cited Q&A, No Account",
    seoDescription:
      "Ask questions about any PDF and get grounded, page-cited answers free. Local BM25 passage search works offline with optional consent-based LLM mode.",
    keywords: ["Chat With PDF", "chat with PDF free no signup", "PDF Q&A page citations", "local ChatPDF alternative", "ask questions to PDF free", "private PDF chatbot offline"],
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
      {
        heading: "Practical Prompts for Research Papers, Contracts, and Manuals",
        paragraphs: [
          "Exact-phrase Ctrl+F fails whenever a document phrases concepts using synonyms or spreads obligations across appendix schedules. Because BM25 passage retrieval scores term combinations at the paragraph level, asking natural questions such as 'What notice period applies to early lease termination?' or 'List every safety warning for battery maintenance' surfaces relevant clauses even when words appear in different sentence order.",
          "Inspect each numbered page badge beside the returned snippet to verify facts directly against the original clause before signing agreements or quoting regulatory guidance in memos.",
          "No membership gate blocks document Q&A here—citation-backed BM25 chat and all companion tools throughout PDF-Converter7 remain freely available to everyone.",
        ],
        bullets: [
          "Compare payment terms, warranty exclusions, or compliance deadlines inside dense procurement RFPs within seconds.",
          "Pull exact metric definitions and sample sizes from multi-section clinical or engineering papers.",
          "Save your verified Q&A transcript locally as clean text or study reference notes.",
        ],
      },
    ],
    faqs: [
      {
        question: "How accurate are the page citations?",
        answer: "Passages are indexed per PDF page directly from extracted PDF text, ensuring citations match exact source pages.",
      },
      {
        question: "Does Chat With PDF invent facts if a topic is missing from my file?",
        answer: "Local BM25 retrieval returns strictly verbatim passages matched from your PDF, making it immediately obvious when a topic is absent from the uploaded document.",
      },
      {
        question: "Can I query multi-column academic PDFs cleanly?",
        answer: "Yes. Text extraction normalizes column reading order per page before indexing paragraphs so passages remain coherent.",
      },
      {
        question: "How is this different from cloud-only PDF chatbots?",
        answer: "Unlike cloud tools that require account login or cap daily questions, our built-in BM25 passage index runs offline inside browser memory with exact page citations—and never sends files to an external LLM unless you explicitly opt in.",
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
    searchAliases: ["translate pdf", "ai pdf translator", "convert pdf language", "translate pdf english to urdu", "translate pdf arabic rtl", "translate pdf preserving paragraphs"],
    seoTitle: "PDF Translator Free — Spanish, Arabic, Urdu & RTL",
    seoDescription:
      "Translate PDF documents while preserving paragraphs—incl. Urdu & Arabic RTL—using on-device Chrome Translator or consent-based AI. Export DOCX or TXT.",
    keywords: ["PDF Translator", "translate PDF free keep layout", "PDF translator English to Urdu Arabic", "RTL PDF translator", "translate PDF preserving paragraphs", "document translator Chrome API"],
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
      {
        heading: "Handling Right-to-Left Scripts, Technical Manuals, and Clean DOCX Export",
        paragraphs: [
          "Machine translation often breaks badly when raw PDF line breaks chop sentences halfway across narrow columns or right-to-left scripts like Arabic and Urdu mix with embedded English acronyms. PDF-Converter7 reconstructs continuous paragraphs from PDF spatial coordinates prior to translation so clauses, bullet lists, and headings translate as complete grammatical thoughts.",
          "Exporting finished translations as editable Word (.docx) makes post-editing effortless for bilingual reviewers, immigration attorneys, and international students submitting foreign academic transcripts or instruction manuals.",
          "The whole PDF-Converter7 platform carries no license fee, letting you run on-device translation workflows and every adjacent conversion utility freely without checkout screens.",
        ],
        bullets: [
          "Supports European, South Asian, East Asian, and RTL languages including Arabic, Urdu, Hindi, Chinese, and Spanish.",
          "Review side-by-side paragraph alignment before downloading editable files for human proofreading.",
          "Use on-device Chrome Translator models where supported to avoid sending private immigration or medical records over the network.",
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
      {
        question: "Will numbers, tables, or proper nouns remain intact after translation?",
        answer: "Numeric figures and dates stay anchored to their paragraphs, though we recommend exporting .docx to double-check legal figures and formal names manually.",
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
    searchAliases: ["pdf to study notes", "lecture pdf to notes", "cornell notes from pdf", "pdf to markdown notes"],
    seoTitle: "PDF to Notes Free — Study Outlines & Key Definitions",
    seoDescription:
      "Turn lecture PDFs and textbooks into structured study notes, key terms, and review questions free. Export clean Markdown (.md) or Word (.docx) locally.",
    keywords: ["PDF to Notes", "PDF to study notes generator free", "lecture PDF to outline", "Cornell notes from PDF"],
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
      {
        heading: "How Cornell-Style Structured Notes Improve Retention",
        paragraphs: [
          "Passive reading or painting half a textbook yellow feels productive while producing low recall during timed exams. Turning raw lecture handouts into structured study outlines separates high-level section themes from core vocabulary terms, worked mechanisms, and active self-test prompts.",
          "Whether preparing for medical boards, law school case briefs, or engineering midterms, generating Markdown or Word notes directly in the browser lets you reorganize bullet hierarchies inside Notion or Obsidian within minutes instead of retyping chapter headers by hand.",
          "Study outlines, structured bullet notes, and every single page utility on PDF-Converter7 operate completely free of charge with zero Pro tiers anywhere.",
        ],
        bullets: [
          "Groups glossary concepts and bolded terms cleanly underneath each detected chapter or slide heading.",
          "Generates self-check review questions at the bottom of your study outline for active spaced repetition.",
          "Zero server document retention—proprietary company training guides and unpublished thesis drafts remain local.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I import the notes into Notion or Obsidian?",
        answer: "Yes! Download the generated .md Markdown file or copy it directly into Notion, Obsidian, or any Markdown editor.",
      },
      {
        question: "Does PDF to Notes work on university lecture slide decks exported as PDF?",
        answer: "Yes. Slide decks with clear slide headings and concise bullet text parse exceptionally cleanly into topic-by-topic study outlines.",
      },
      {
        question: "Can I customize the notes after exporting?",
        answer: "Both Markdown and Word (.docx) exports are fully editable so you can annotate instructor examples or add flashcard cloze deletions afterward.",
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
    searchAliases: ["pdf table extractor", "pdf to csv", "pdf to json table", "pdf to markdown table", "bank statement table extractor", "pdf to csv converter free"],
    seoTitle: "Extract PDF Tables Free — CSV, XLSX, JSON & Markdown",
    seoDescription:
      "Detect and preview PDF table rows locally, then export clean CSV, Excel (.xlsx), JSON, or Markdown files free. Zero uploads for financial records.",
    keywords: ["Extract tables from PDF", "extract PDF tables to CSV JSON", "PDF to Markdown table", "PDF table extractor no upload", "bank statement table extractor", "PDF to CSV converter free"],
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
      {
        heading: "How Spatial Column Clustering Recovers Multi-Page Financial Tables",
        paragraphs: [
          "Standard copy-paste from PDFs collapses column boundaries into single spaces, turning clean monthly ledgers into scrambled lines that break spreadsheet formulas. Our extraction engine inspects exact X and Y glyph coordinates across every page, grouping horizontal rows by baseline alignment and clustering vertical column gutters automatically.",
          "Inspect detected rows right in the visual preview pane before picking your target developer or accounting format. JSON arrays feed cleanly into Python pandas or TypeScript pipelines, CSV handles universal UTF-8 spreadsheets cleanly, and XLSX writes separate worksheet tabs automatically.",
        ],
        bullets: [
          "Recovers multi-column bank reconciliations, SaaS price catalogs, and census datasets without manual cell splitting.",
          "Handles thousands of numeric rows in-memory with zero risk of leaking confidential quarterly P&L numbers.",
          "Keeps UTF-8 currency symbols and international decimal punctuation intact across exports.",
        ],
      },
      {
        heading: "Checking Extracted Numbers Before Downstream Analysis",
        paragraphs: [
          "Always verify column counts, negative figures displayed in parentheses, and bottom summary rows directly in the preview table before loading exported CSV or XLSX files into spreadsheets or BI dashboards. Keeping the original PDF archived beside the extracted dataset makes financial auditing straightforward and repeatable.",
          "Table extraction to CSV, Excel, and JSON comes with no paywall, reflecting how PDF-Converter7 keeps its full toolkit open without charging visitors.",
        ],
      },
    ],
    faqs: [
      {
        question: "What formats can I export extracted tables to?",
        answer: "You get .xlsx, .csv, .json, and Markdown table formats in one pass.",
      },
      {
        question: "What should I do if my table sits inside a scanned invoice image?",
        answer: "Coordinate clustering reads vector PDF text streams. For scanned receipts or paper tables, run OCR PDF first so recognizable text bounds exist.",
      },
      {
        question: "Does each page table merge or stay easy to inspect?",
        answer: "The interactive table preview lets you inspect every detected row right in the browser before downloading clean structured files.",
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
    searchAliases: ["searchable pdf", "scanned pdf to text", "optical character recognition pdf", "urdu ocr pdf", "hindi ocr pdf", "arabic ocr pdf", "make scanned pdf searchable", "convert image pdf to searchable pdf"],
    seoTitle: "OCR PDF Free — Searchable PDF (EN, UR, AR, HI & More)",
    seoDescription:
      "Make scanned PDFs searchable free using local Tesseract WASM OCR—English, Urdu, Arabic, Hindi, Spanish, French, German & Chinese. Zero uploads.",
    keywords: ["OCR PDF", "OCR PDF free searchable PDF", "Urdu Arabic Hindi OCR PDF", "Tesseract OCR browser no upload", "make scanned PDF searchable free", "convert image PDF to searchable PDF"],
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
      {
        heading: "How to Achieve Maximum OCR Accuracy on Paper Scans",
        paragraphs: [
          "Optical character recognition accuracy depends heavily on scan clarity, page orientation, and choosing the matching language traineddata pack before processing. Skewed smartphone photos snapped under yellow desk lamps or compressed below 150 DPI confuse thin serifs such as lowercase 'l', '1', and uppercase 'I'.",
          "Before running heavy batches of archival deeds, historical contracts, or textbook chapters, rotate sideways pages upright using Rotate PDF and confirm the source script (Latin, Arabic, Devanagari, or CJK). Tesseract processes high-contrast monochrome text cleanly inside your browser tab without uploading passports, birth certificates, or legal evidence abroad.",
          "Unlike sites that lock scanned-text recognition behind monthly plans, Tesseract OCR and the entire PDF-Converter7 suite cost nothing to use.",
        ],
        bullets: [
          "Select the exact document language (including Urdu, Arabic, Hindi, or Chinese) before starting recognition.",
          "Embeds an aligned invisible Unicode text stream so Ctrl+F keyword highlighting works in Chrome and Adobe Reader.",
          "Export clean extracted .txt or send the output directly to PDF Translator or AI PDF Summarizer.",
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
      {
        question: "Can OCR PDF read handwritten notes cleanly?",
        answer: "Tesseract excels on printed typefaces and laser-printed forms; messy cursive handwriting yields lower accuracy than machine-set fonts.",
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
    searchAliases: ["photo to text", "screenshot to text", "ocr image online", "hindi image ocr", "urdu image to text"],
    seoTitle: "Image to Text OCR Free — JPG, PNG, WebP & Multilingual",
    seoDescription:
      "Extract editable text from JPG, PNG, WebP, and BMP images free via local Tesseract OCR. Supports English, Urdu, Arabic, Hindi & more—no uploads.",
    keywords: ["Image to Text", "image to text OCR free online", "Urdu Arabic Hindi photo OCR", "screenshot to text no upload"],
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
      {
        heading: "Supported Image Formats, Confidence Scores, and Multilingual Tips",
        paragraphs: [
          "Modern workflows capture information as quick pixels: error codes in screenshots, nutrition labels, business card phone numbers, classroom whiteboards, and courier waybills. Image to Text handles crisp PNG screen captures alongside camera JPEGs, WebP downloads, and uncompressed BMP scans locally.",
          "After recognition finishes, inspect the confidence indicator beside your decoded text block. Scores above 85% usually mean dark sharp fonts on bright backgrounds ready for immediate copying into spreadsheets or docs, whereas harsh camera shadows or tilted angles benefit from cropping cleanly around the paragraph first.",
          "Multilingual photo OCR carries zero per-page billing—every scanning, editing, and conversion workflow on PDF-Converter7 is permanently free for all readers.",
        ],
        bullets: [
          "Avoids cloud image storage of expense receipts, software license keys, and personal letters.",
          "Works smoothly for code snippets, serial numbers, magazine quotes, and printed tables.",
          "Pairs seamlessly with Image to PDF if you also want an archival document backup.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I improve OCR accuracy on photos?",
        answer: "Use well-lit, unblurred, upright photos with clear dark text against a light background.",
      },
      {
        question: "Does Image to Text support multiple languages besides English?",
        answer: "Yes. Switch the language selector to match Spanish, French, German, Arabic, Hindi, Urdu, or CJK text before running extraction.",
      },
      {
        question: "Is there an image pixel resolution limit?",
        answer: "Standard HD screenshots and 12-megapixel camera photos process cleanly in browser memory; excessively giant panoramas can be cropped to the text area for faster results.",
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
    searchAliases: ["inspect pdf metadata", "check pdf fonts", "pdf word count", "analyze pdf", "pdf properties viewer"],
    seoTitle: "PDF Metadata & Font Analyzer Free — Inspect Any PDF",
    seoDescription:
      "Inspect PDF metadata, embedded fonts, page sizes, encryption flags, forms, and word counts locally free. Export audit reports in JSON or Markdown.",
    keywords: ["PDF document analysis", "PDF metadata viewer analyzer free", "check PDF embedded fonts", "PDF word count checker"],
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
      {
        heading: "Why Forensic Metadata & Font Audits Matter Before Sending Documents",
        paragraphs: [
          "Desktop word processors automatically write subtle fingerprints into exported PDF trailers—embedding employee usernames, internal folder paths, software versions, and edit timestamps. Checking those hidden headers beforehand stops accidental attribution leaks when submitting blind academic peer reviews, legal oppositions, or anonymous tender bids.",
          "Beyond metadata privacy, print production teams rely on structural diagnostics to spot mixed US Letter and A4 sheet dimensions, missing font subsets, or unexpectedly high word density before committing large offset print budgets.",
          "Inspecting fonts, metadata, and structural diagnostics requires no trial upgrade because PDF-Converter7 offers every utility across its website entirely without fees.",
        ],
        bullets: [
          "Verify exact MediaBox and CropBox sheet dimensions in points, inches, or millimeters across every page.",
          "Detect interactive AcroForm fields, embedded annotations, or security encryption flags in seconds.",
          "Download structured JSON inspection logs for automated publishing QA checklists.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I strip private Author or Creator metadata found during analysis?",
        answer: "Run your file through Compress PDF (Lossless mode) or Redact PDF to clear document metadata fields cleanly.",
      },
      {
        question: "Can I check exact PDF word count and estimated reading time?",
        answer: "Yes. The inspection dashboard computes total words, unique vocabulary tokens, and estimated reading minutes automatically from extracted text.",
      },
      {
        question: "Does PDF Document Analysis flag whether a PDF is image-only vs. searchable?",
        answer: "Yes. Documents reporting zero extracted text tokens reveal scan-only content ready for OCR PDF processing.",
      },
    ],
  }),
];
