export interface TranslatedToolContent {
  name: string;
  shortName: string;
  h1: string;
  tagline: string;
  badgeText: string;
  acceptLabel: string;
  privacyNote: string;
  steps: [
    { title: string; detail: string },
    { title: string; detail: string },
    { title: string; detail: string }
  ];
  seoHeading: string;
  seoParagraphs: [string, string];
  seoBullets: [string, string, string];
  faqs: [
    { question: string; answer: string },
    { question: string; answer: string }
  ];
}

export type TopTranslatedToolSlug =
  | "pdf-to-word"
  | "word-to-pdf"
  | "merge-pdf"
  | "compress-pdf"
  | "split-pdf"
  | "jpg-to-pdf"
  | "pdf-to-jpg"
  | "pdf-to-excel";

export const enMessages = {
  nav: {
    skipToContent: "Skip to content",
    pdfTools: "PDF Tools",
    guides: "Guides",
    pricing: "Free Access",
    about: "About",
    more: "More",
    browseAllTools: "Browse All {count} Tools",
    viewCategory: "View category",
    popularGuidesHeader: "Popular SEO Tutorials & How-To Guides",
    exploreBlogHub: "Explore Blog Hub",
    searchPlaceholder: "Find PDF tool...",
    mobileSearchPlaceholder: "Search all {count} PDF tools...",
    proPlan: "100% Free",
    freeLeft: "{remaining}/{limit} AI",
    proUnlimitedActive: "100% Free — All 46 Tools Unlocked",
    freeLeftToday: "All {limit} daily slots unlocked free ({remaining} shown)",
    signIn: "Sign In",
    signOut: "Sign Out",
    admin: "Admin",
    lightMode: "Switch to light mode",
    darkMode: "Switch to dark mode",
    languageLabel: "Language",
    searchLanguages: "Search language...",
    toolsCount: "{count} tools",
    faq: "FAQ",
    contact: "Contact Support",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    cookiePolicy: "Cookie Policy",
    dataDeletion: "Data Deletion",
    disclaimer: "Disclaimer",
    htmlSitemap: "HTML Sitemap",
    userDashboard: "User Dashboard",
    adminConsole: "Admin Console",
    translationScopeNote: "UI, homepage & top 8 tools are translated; specialized tools stay in English.",
  },
  categories: {
    conversion: "PDF Conversion",
    organization: "PDF Organization",
    optimization: "PDF Optimization",
    editing: "PDF Editing",
    security: "PDF Security",
    ai: "AI PDF Intelligence",
  },
  footer: {
    tagline:
      "Privacy-first PDF conversion, editing, signing, OCR, and document analysis running in your browser. Core tools execute locally in device memory without uploading sensitive files to external storage.",
    ramBadge: "Client-Side RAM Processing",
    httpsBadge: "HTTPS & Security Headers",
    supportLabel: "Support:",
    popularTitle: "Popular PDF Tools",
    categoriesTitle: "Tool Categories",
    allToolsLink: "All {count} PDF Tools",
    guidesTitle: "Educational Guides",
    blogHubLink: "Blog Hub (51 Guides)",
    companyTitle: "Company & Legal",
    copyright: "All rights reserved. Built with privacy-first document engineering.",
  },
  dropzone: {
    title: "Drop any PDF, Office file, or Image here",
    subtitlePrefix: "Supports",
    selectFiles: "Select Files From Device",
    trySample: "Try Sample Business PDF",
    privacyNotice: "Core workflows process locally inside your browser—zero automatic cloud storage",
    filesStaged: "{count} file(s) staged ({size})",
    chooseDifferent: "Choose different files",
    recommendedForFile: "Recommended PDF-Converter7 Tools:",
    emptyError: "The selected file is empty (0 bytes). Please choose a valid document.",
    sampleError: "Could not load sample file right now.",
    samplesTitle: "Test Real Conversions Immediately With Built-In Sample Documents",
    samplesSubtitle: "No file handy? Pick any sample below to load it into a live tool.",
  },
  home: {
    heroPill: "46 Working PDF Tools · Privacy-First Browser Execution · Zero Watermarks",
    heroTitleLead: "Free Online PDF Converter —",
    heroTitleHighlight: "Fast & Private",
    heroSubtitle:
      "Convert PDF to Word, Excel, PowerPoint, JPG, or PNG; merge, split, compress, edit, sign, redact, protect, and run OCR locally right inside your browser tab.",
    trust1Label: "46 Tools",
    trust1Sub: "100% functional workflows",
    trust2Label: "Local RAM",
    trust2Sub: "Core files never leave browser",
    trust3Label: "0 Watermarks",
    trust3Sub: "Clean professional outputs",
    trust4Label: "Cross-Device",
    trust4Sub: "Desktop, Chromebook & mobile",
    popularEyebrow: "Most Requested Workflows",
    popularTitle: "Popular PDF Tools",
    jumpAllTools: "Jump to All {count} Tools",
    allToolsTitle: "All 46 Free PDF Tools",
    allToolsSubtitle:
      "Search by format, workflow, or task—or filter across Conversion, Organization, Optimization, Editing, Security, and AI tools.",
    searchToolsPlaceholder: "Search tools: PDF to Word, OCR, Merge, Compress...",
    allTab: "All Tools ({count})",
    badgeLocal: "Local",
    badgeHybridAi: "Hybrid AI",
    openAction: "Open",
    noToolsMatched: "No PDF tools matched your search.",
    noToolsHint: "Try searching terms like Word, Excel, JPG, PNG, Split, Sign, Redact, OCR, or Translate.",
    resetFilters: "Reset Filters",
    featuredEyebrow: "Advanced Capabilities",
    featuredTitle: "Featured Interactive & AI PDF Tools",
    featuredSubtitle:
      "Visual multi-page studio editing, Tesseract OCR, signature drawing pads, and citation-backed document intelligence.",
    launchWorkspace: "Launch Workspace",
    howTitle: "How PDF-Converter7 Works",
    howSubtitle:
      "Three clean steps from raw document to ready-to-share file without installs or account friction.",
    howStep1Title: "Select or Drop Your Document",
    howStep1Text:
      "Drag PDFs, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), or images into any tool or the homepage smart dropzone.",
    howStep2Title: "Process Directly in Browser RAM",
    howStep2Text:
      "Real engines—pdf-lib, PDF.js, Tesseract OCR, QPDF WebAssembly, ExcelJS, and PptxGenJS—transform your pages locally with live progress.",
    howStep3Title: "Preview & Download Watermark-Free",
    howStep3Text:
      "Verify text previews, page counts, or file savings honestly, then save your clean document or ZIP bundle immediately.",
    whyTitle: "Why Choose PDF-Converter7?",
    whySubtitle: "Engineered to respect document privacy, output quality, and your time.",
    why1Title: "No Forced File Uploads",
    why1Desc:
      "Contracts, IDs, and financial statements stay on your device for all local tools—no waiting in remote upload queues.",
    why2Title: "Honest Byte & Format Accuracy",
    why2Desc:
      "Smart Size Guard checks output byte sizes during compression, and Excel extraction writes authentic numeric cells rather than plain strings.",
    why3Title: "46 Genuine Specialized Utilities",
    why3Desc:
      "Dedicated interfaces for interactive AcroForm filling, page thumbnails, canvas drawing, and irreversible raster redaction.",
    why4Title: "Authorized Encryption & QPDF",
    why4Desc:
      "Password protect PDFs in-browser or decrypt files losslessly with QPDF WebAssembly when you supply the valid authorized password.",
    why5Title: "Transparent AI Architecture",
    why5Desc:
      "Local BM25 Q&A, TF-IDF summarization, and OCR work offline; optional Gemini/OpenAI or Chrome on-device translation stays opt-in.",
    why6Title: "Deep Educational Guides",
    why6Desc:
      "Step-by-step tutorials explain DPI selection, scanned OCR workflows, and formatting safeguards alongside every tool.",
    blogEyebrow: "Learn Document Workflows",
    blogTitle: "Latest Educational Articles",
    readAllArticles: "Read All Articles",
    toolPrefix: "Tool:",
    readGuide: "Read Guide",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Clear answers about client-side privacy, OCR, file caps, and formats.",
    viewAllFaqs: "View All Frequently Asked Questions",
    faqs: [
      {
        question: "Are my PDFs uploaded to external servers on PDF-Converter7?",
        answer:
          "Core conversion, organization, editing, compression, OCR, password protection, signing, and redaction execute locally inside your browser memory (RAM) via WebAssembly and JavaScript.",
      },
      {
        question: "Is PDF-Converter7 completely free without watermarks?",
        answer:
          "Yes. Every one of our 46 tools—including 300 DPI Print HD export, custom and target-size compression, batch ZIP downloads, OCR, and QPDF encryption—is 100% free with zero paid tiers, zero upgrades, and zero forced watermarks.",
      },
      {
        question: "How does PDF to Word keep headings and spacing editable?",
        answer:
          "Our browser engine inspects X/Y text coordinates, detects paragraphs, bullet markers, and heading font sizes, and constructs genuine OpenXML .docx files.",
      },
      {
        question: "Can I edit text or extract tables from scanned image PDFs?",
        answer:
          "Yes. First run flat scanned documents through OCR PDF (powered by Tesseract WebAssembly) to embed selectable text before exporting.",
      },
      {
        question: "Can Unlock PDF bypass forgotten passwords?",
        answer:
          "No. Unlock PDF only decrypts files when you confirm legal authorization and supply the valid open or owner password.",
      },
      {
        question: "Does PDF-Converter7 work on mobile and desktop browsers?",
        answer:
          "Yes. Tools run cleanly across Chrome, Safari, Firefox, and Edge on Windows, Mac, Linux, Chromebook, iPhone, and Android.",
      },
    ],
    privacyPill: "Privacy & Data Protection Architecture",
    privacyHeading: "Your Sensitive Documents Stay Under Your Control",
    privacyBody:
      "Every core tool—including PDF to Word, Merge, Split, Compress, Sign, Protect, Unlock, Redact, and OCR—processes buffers directly in your browser tab without permanent file archives.",
    readPrivacyPolicy: "Read Privacy Policy",
    dataDeletionInfo: "Data Deletion & Retention Info",
    planCardTitle: "100% Free Forever — Zero Paid Tiers",
    planBullet1: "All 46 PDF tools, 300 DPI Print HD & batch ZIP exports included free",
    planBullet2: "No Pro tier, no checkout, no signup wall & no daily lockout",
    planBullet3: "Zero Ads-Inside-Output & Zero PDF Watermarks",
    comparePlans: "Free Access Details",
    openDashboard: "Open Dashboard",
  },
  workspace: {
    hybridAiBadge: "Local + Optional AI",
    browserPrivateBadge: "100% Browser Private",
    proActiveBar: "100% Free — All tools, HD (300 DPI) & batch options unlocked (up to 150 MB RAM)",
    freeBarLead: "100% Free Forever:",
    freeBarTail: "all features unlocked (up to 150 MB browser RAM)",
    of: "of",
    upgradeToPro: "Free Forever",
    signIn: "Sign In",
    dropMultiple: "Drag & drop your files here",
    dropSingle: "Drag & drop your file here",
    acceptedFormat: "Accepted format:",
    selectFiles: "Select Files",
    selectFile: "Select File",
    loadSampleTwo: "Load 2 Sample PDFs",
    loadSampleOne: "Load Sample File",
    selectedFilesHeading: "Selected Files",
    selectedFileHeading: "Selected File",
    addMoreFiles: "Add More Files",
    clearAll: "Clear All",
    processing: "Processing...",
    readyToDownload: "Ready to Download!",
    downloadBtn: "Download {filename}",
    copyText: "Copy Text",
    copied: "Copied!",
    processAnother: "Process Another",
    generatedOutputs: "Generated Outputs ({count})",
    downloadSingle: "Download",
    outputPreview: "Output Preview",
    runAction: "{name} Now",
    privacyDetails: "Privacy Details",
    enableProDemo: "All Tools Free Forever",
    resetQuota: "Reset Free Daily Counter",
    compressionLevelLabel: "Compression Level",
    levelLossless: "Lossless",
    levelRecommended: "Recommended",
    levelMaximum: "Maximum",
    splitModeLabel: "Split Mode",
    splitExtract: "Extract Ranges",
    splitBurst: "Burst Every Page (ZIP)",
    splitChunks: "Equal Chunks",
    pageSizeLabel: "Page Size",
    marginsLabel: "Margins",
    dpiResolutionLabel: "Render Quality (DPI)",
  },
  toolPage: {
    home: "Home",
    allTools: "All PDF Tools",
    howItWorks: "How {name} Works",
    privacyHeading: "Privacy & Security Architecture",
    reviewOur: "Review our",
    privacyPolicy: "Privacy Policy",
    and: "and",
    dataDeletion: "Data Deletion Practices",
    faqsHeading: "{name} — Frequently Asked Questions",
    guidesHeading: "Helpful {name} Guides",
    viewAllGuides: "View all guides",
    relatedTitle: "Related PDF Tools",
    relatedSubtitle: "Continue your workflow or browse",
    allToolsCount: "All {count} Tools",
    partialToolNotice: "This specialized tool's detailed documentation is currently shown in English while navigation and core controls follow your selected language.",
  },
  tools: {
    "pdf-to-word": {
      name: "PDF to Word",
      shortName: "PDF to Word",
      h1: "Free Online PDF to Word Converter",
      tagline: "Convert PDF documents into editable Microsoft Word (.docx) files in seconds",
      badgeText: "Most Popular",
      acceptLabel: "PDF files (.pdf)",
      privacyNote: "Processed 100% locally inside your browser memory—no file upload required.",
      steps: [
        { title: "Upload your PDF file", detail: "Drag and drop any PDF document or load our sample report." },
        { title: "Reconstruct layout locally", detail: "Extracts headings, styled text runs, lists, and tables in device RAM." },
        { title: "Download editable Word (.docx)", detail: "Save your Microsoft Word file cleanly with zero watermarks." },
      ],
      seoHeading: "Why Use PDF-Converter7 to Convert PDF to Word?",
      seoParagraphs: [
        "PDF files preserve fixed visual layouts, making them awkward to revise directly. PDF-Converter7 transforms digital PDFs into clean, editable OpenXML (.docx) documents ready for Microsoft Word, Google Docs, and LibreOffice Writer.",
        "All parsing runs inside your browser with Mozilla PDF.js so private resumes, invoices, and agreements stay strictly on your device. This free online PDF to Word converter costs $0, just like every other document tool across PDF-Converter7.",
      ],
      seoBullets: [
        "Preserves headings, paragraphs, bold/italic styles, and bullet lists",
        "Detects tables and preserves clean page transitions",
        "Zero watermarks, zero mandatory registration, works on mobile",
      ],
      faqs: [
        {
          question: "How do I convert a PDF to Word for free?",
          answer: "Drop your PDF above, click PDF to Word Now, and download your editable .docx file immediately.",
        },
        {
          question: "Are my PDF files uploaded to a remote server?",
          answer: "No. Parsing and .docx assembly execute locally inside your browser tab.",
        },
      ],
    },
    "word-to-pdf": {
      name: "Word to PDF",
      shortName: "Word to PDF",
      h1: "Free Online Word to PDF Converter",
      tagline: "Turn Microsoft Word (.docx) and .txt documents into crisp print-ready PDFs",
      badgeText: "Clean Layout",
      acceptLabel: "Word (.docx) or Text (.txt)",
      privacyNote: "Word archives parse locally in browser memory—zero files leave your device.",
      steps: [
        { title: "Upload Word or text file", detail: "Select a .docx document or plain .txt file from your computer or phone." },
        { title: "Lay out clean PDF pages", detail: "Headings, bold/italic formatting, lists, and tables render neatly on A4 pages." },
        { title: "Download your PDF", detail: "Save your universal PDF immediately with zero watermarks." },
      ],
      seoHeading: "Convert Word (.docx) Files Into Shareable A4 PDFs",
      seoParagraphs: [
        "Sharing raw .docx files can shift fonts and margins across different computers and mobile viewers. Converting Word to PDF locks layout consistently for recruiters, clients, and printers.",
        "PDF-Converter7 reads .docx structure locally inside your browser without needing Microsoft Office installed. Turning DOCX into PDF is completely free here, with zero paid tiers anywhere on PDF-Converter7.",
      ],
      seoBullets: [
        "Supports modern .docx and plain UTF-8 .txt documents",
        "Preserves H1–H3 headings, inline bold/italic runs, and bullet lists",
        "Instant watermark-free download with full browser privacy",
      ],
      faqs: [
        {
          question: "Do I need Microsoft Word installed to convert DOCX to PDF?",
          answer: "No. Everything runs natively inside your browser without Office software.",
        },
        {
          question: "Can I convert plain .txt notes to PDF too?",
          answer: "Yes. Drop any .txt file to paginate clean paragraphs onto a PDF automatically.",
        },
      ],
    },
    "merge-pdf": {
      name: "Merge PDF",
      shortName: "Merge PDF",
      h1: "Free Online Merge PDF Tool",
      tagline: "Combine multiple PDF documents into one clean, ordered PDF file",
      badgeText: "Lossless Join",
      acceptLabel: "2+ PDF files (.pdf)",
      privacyNote: "Multiple PDFs combine losslessly inside browser RAM—zero server upload.",
      steps: [
        { title: "Select 2 or more PDFs", detail: "Drop multiple PDF documents or load 2 sample PDFs to test immediately." },
        { title: "Arrange document order", detail: "Reorder queued files seamlessly in the exact sequence needed." },
        { title: "Merge and download", detail: "Combine every page losslessly into a single PDF in seconds." },
      ],
      seoHeading: "Combine Contracts, Resumes, and Reports Without Quality Loss",
      seoParagraphs: [
        "Sending multiple separate PDF attachments risks missing files or out-of-order pages. Merge PDF copies native vector page objects via pdf-lib without rasterizing text.",
        "Combine contracts, scanned IDs, resumes, and cover letters securely without uploading personal packets online. Our Merge PDF tool is 100% free with unlimited lossless combining across the entire free PDF-Converter7 website.",
      ],
      seoBullets: [
        "True lossless page combining with intact vector fonts and links",
        "Reorder queued documents cleanly before generating the final PDF",
        "Zero watermarks and zero file size inflation",
      ],
      faqs: [
        {
          question: "Does merging PDFs reduce text quality?",
          answer: "No. Pages copy losslessly without re-rendering text into blurry images.",
        },
        {
          question: "How many PDFs can I merge at once?",
          answer: "You can bundle multiple PDF files locally inside browser memory in seconds.",
        },
      ],
    },
    "compress-pdf": {
      name: "Compress PDF",
      shortName: "Compress PDF",
      h1: "Free Online Compress PDF Tool",
      tagline: "Reduce PDF file size cleanly while preserving sharp readability",
      badgeText: "Smart Size Guard",
      acceptLabel: "One or more PDF files (.pdf)",
      privacyNote: "Compression and size verification run purely inside browser RAM.",
      steps: [
        { title: "Upload one or multiple PDFs", detail: "Drop a bulky PDF or batch of files into the compressor." },
        { title: "Pick compression level", detail: "Choose Lossless, Recommended, or Maximum file reduction." },
        { title: "Download smaller PDF", detail: "Review exact byte savings and download your optimized file immediately." },
      ],
      seoHeading: "How Smart PDF Compression Protects Readability",
      seoParagraphs: [
        "Email attachments and application portals frequently reject large PDFs. PDF-Converter7 combines lossless object compaction with smart image scaling while verifying byte size.",
        "Smart Size Guard ensures tiny vector PDFs never grow larger after optimization. Shrink files freely with no Pro locks—Compress PDF and all companion tools on PDF-Converter7 cost nothing.",
      ],
      seoBullets: [
        "Three calibrated presets: Lossless, Recommended, and Maximum",
        "Supports single files as well as multi-PDF ZIP batch compression",
        "Zero server uploads: contracts and CVs stay private on your device",
      ],
      faqs: [
        {
          question: "Will compressing a PDF make text blurry?",
          answer: "Lossless mode keeps vector text untouched; Recommended balances crisp readability with compact file weight.",
        },
        {
          question: "Can I compress several PDFs together?",
          answer: "Yes. Drop multiple PDFs at once to optimize and download them together cleanly.",
        },
      ],
    },
    "split-pdf": {
      name: "Split PDF",
      shortName: "Split PDF",
      h1: "Free Online Split PDF Tool",
      tagline: "Separate PDF pages by visual thumbnails, ranges, or equal chunks",
      badgeText: "Visual Picker",
      acceptLabel: "PDF files (.pdf)",
      privacyNote: "Visual thumbnails and lossless splitting run 100% locally in your browser.",
      steps: [
        { title: "Upload your PDF", detail: "Drop any multi-page PDF to preview clickable page thumbnails." },
        { title: "Choose split mode", detail: "Extract custom ranges, burst every page, or split into equal N-page chunks." },
        { title: "Download PDF or ZIP", detail: "Save one extracted PDF or download every split page inside a ZIP." },
      ],
      seoHeading: "Three Flexible Ways to Split Any PDF Document",
      seoParagraphs: [
        "Isolate signature pages, separate bundled invoice scans, or break large manuals into small chapters without using blurry Print-to-PDF workarounds.",
        "All page extraction executes losslessly inside browser memory with live thumbnail previews. Extract pages with this free Split PDF utility; every option across PDF-Converter7 stays open without subscriptions.",
      ],
      seoBullets: [
        "Visual clickable page thumbnails plus range syntax like 1-3, 5",
        "Burst every page into individual PDFs packaged as one ZIP",
        "Lossless vector extraction with zero watermarks",
      ],
      faqs: [
        {
          question: "Can I preview pages before splitting?",
          answer: "Yes. Visual page thumbnails load automatically so you always select the right pages.",
        },
        {
          question: "How do I separate every page into its own PDF?",
          answer: "Select Burst Every Page (ZIP) and download the bundled archive.",
        },
      ],
    },
    "jpg-to-pdf": {
      name: "JPG to PDF",
      shortName: "JPG to PDF",
      h1: "Free Online JPG to PDF Converter",
      tagline: "Combine one or multiple JPG photos into a single formatted PDF",
      badgeText: "Multi-Image",
      acceptLabel: "JPG / JPEG images (.jpg, .jpeg)",
      privacyNote: "Photos stay on your device—HTML5 Canvas & pdf-lib run strictly offline.",
      steps: [
        { title: "Add JPG images", detail: "Select one or more camera photos or scanned JPEGs and arrange order." },
        { title: "Pick page size & margins", detail: "Select A4, US Letter, or Fit-to-Image plus clean page margins." },
        { title: "Download combined PDF", detail: "Save your organized multi-page photo PDF with zero watermarks." },
      ],
      seoHeading: "Combine JPG Photos Into Submission-Ready PDFs",
      seoParagraphs: [
        "Portals, visa forms, and receipt archives prefer single formatted PDFs over loose photo attachments. PDF-Converter7 auto-matches landscape and portrait dimensions cleanly.",
        "Your personal photos, receipts, and IDs remain strictly inside local browser RAM. Convert photos with this free JPG to PDF tool, part of PDF-Converter7's completely zero-cost online toolkit.",
      ],
      seoBullets: [
        "Custom image sequencing with Up/Down ordering controls",
        "Supports A4, US Letter, Fit-to-Image, and 2-Up / 4-Up grid layouts",
        "Zero server uploads or compression watermarks",
      ],
      faqs: [
        {
          question: "Can I combine multiple JPG images into one PDF?",
          answer: "Yes. Queue as many JPG photos as needed, set order, and export one PDF.",
        },
        {
          question: "Which page size works best for printing?",
          answer: "Pick A4 or US Letter for standard printer paper, or Fit-to-Image for full-bleed digital viewing.",
        },
      ],
    },
    "pdf-to-jpg": {
      name: "PDF to JPG",
      shortName: "PDF to JPG",
      h1: "Free Online PDF to JPG Converter",
      tagline: "Render PDF pages into sharp 72, 144, or 216 DPI JPG images",
      badgeText: "High DPI",
      acceptLabel: "PDF files (.pdf)",
      privacyNote: "Every page renders locally onto clean white HTML5 Canvas—zero uploads.",
      steps: [
        { title: "Upload your PDF file", detail: "Drop any single or multi-page PDF document from your device." },
        { title: "Choose DPI resolution", detail: "Pick 72 DPI for lightweight sharing, 144 DPI balanced, or 216 DPI sharp text." },
        { title: "Save JPGs or ZIP", detail: "Download individual JPEG pages or grab every page inside one ZIP archive." },
      ],
      seoHeading: "Convert PDF Pages Into Crisp White-Background JPEG Images",
      seoParagraphs: [
        "Screenshots crop pages awkwardly and degrade text at monitor resolution. PDF-Converter7 renders vector pages onto bright white canvases at calibrated DPI scales.",
        "Preview every generated page immediately and download files individually or bundled as ZIP. High-DPI Print HD exports are free in PDF to JPG, reflecting free access to every tool on PDF-Converter7.",
      ],
      seoBullets: [
        "Selectable 72, 144, and 216 DPI output presets",
        "Automatic white backdrop eliminates dark transparent PDF glitches",
        "Private local Canvas rendering with ZIP download support",
      ],
      faqs: [
        {
          question: "What DPI resolution should I pick?",
          answer: "Use 144 DPI for sharp web and chat sharing, or 216 DPI for dense legal text and slides.",
        },
        {
          question: "Can I download all converted JPG pages at once?",
          answer: "Yes. Multi-page PDFs generate a convenient .zip bundle alongside single-page downloads.",
        },
      ],
    },
    "pdf-to-excel": {
      name: "PDF to Excel",
      shortName: "PDF to Excel",
      h1: "Free Online PDF to Excel Converter",
      tagline: "Extract PDF tables and structured columns into native .xlsx spreadsheets",
      badgeText: "Tables & CSV",
      acceptLabel: "PDF files (.pdf)",
      privacyNote: "Financial tables parse locally in browser RAM—no server data handling.",
      steps: [
        { title: "Upload PDF with tables", detail: "Drop any PDF invoice, bank statement, or financial report." },
        { title: "Cluster rows & columns", detail: "Spatial X/Y parsing aligns tabular columns and preserves numeric cells." },
        { title: "Download .xlsx & .csv", detail: "Open native spreadsheets in Microsoft Excel, Google Sheets, or LibreOffice." },
      ],
      seoHeading: "Extract Structured PDF Tables Into Formula-Ready Excel Sheets",
      seoParagraphs: [
        "Copy-pasting PDF tables scrambles every column into one line. PDF-Converter7 reconstructs Y baselines and X column anchors cleanly into OpenXML .xlsx workbooks.",
        "Numeric figures become real spreadsheet numbers ready for SUM, formulas, and sorting while financial files never leave your browser. Recover numeric tables via our free PDF to Excel converter—no feature on PDF-Converter7 requires payment.",
      ],
      seoBullets: [
        "Writes native OpenXML .xlsx workbooks plus UTF-8 .csv files",
        "Preserves authentic numbers for Excel formulas instead of dead strings",
        "Private offline execution ideal for statements and payroll sheets",
      ],
      faqs: [
        {
          question: "Does PDF to Excel create real .xlsx spreadsheets?",
          answer: "Yes. Outputs are standard .xlsx workbooks plus clean UTF-8 .csv exports.",
        },
        {
          question: "Will SUM formulas work on extracted numbers?",
          answer: "Yes. Clean numbers convert into true numeric Excel cell values automatically.",
        },
      ],
    },
  } satisfies Record<TopTranslatedToolSlug, TranslatedToolContent>,
};

export type AppMessages = typeof enMessages;
