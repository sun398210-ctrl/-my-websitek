export type ToolSlug =
  | "pdf-to-word"
  | "word-to-pdf"
  | "jpg-to-pdf"
  | "pdf-to-jpg"
  | "compress-pdf"
  | "merge-pdf"
  | "split-pdf"
  | "pdf-to-excel"
  | "pdf-to-text";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolSeoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ToolDefinition {
  slug: ToolSlug;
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
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sampleIds: string[];
  steps: { title: string; detail: string }[];
  seoSections: ToolSeoSection[];
  faqs: ToolFAQ[];
}

export const TOOLS: ToolDefinition[] = [
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    shortName: "PDF to Word",
    h1: "Free Online PDF to Word Converter",
    tagline: "Convert PDF documents into editable Microsoft Word (.docx) files in seconds",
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
    seoTitle: "PDF to Word Converter Free Online — Convert PDF to DOCX",
    seoDescription:
      "Convert PDF to editable Word (.docx) online free in seconds. No signup, no watermarks, and 100% browser-based privacy with zero server uploads.",
    keywords: [
      "PDF to Word",
      "PDF to Word converter free",
      "convert PDF to DOCX",
      "online PDF to Word",
      "free PDF converter",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Upload your PDF file",
        detail: "Drag and drop any PDF document or load our sample Q4 report.",
      },
      {
        title: "Analyze layout locally",
        detail: "PDFMaster extracts headings, lines, and paragraphs right inside your browser.",
      },
      {
        title: "Download editable Word (.docx)",
        detail: "Save your clean Microsoft Word file in one click with zero watermarks.",
      },
    ],
    seoSections: [
      {
        heading: "Why Use Our Free PDF to Word Converter?",
        paragraphs: [
          "PDF files are ideal for sharing finished paperwork, but editing text inside a PDF is frustrating when you do not own expensive desktop software. Our free online PDF to Word converter transforms static PDF documents into fully editable Microsoft Word (.docx) files in seconds so you can update resumes, fix contract clauses, edit class handouts, or reuse report sections effortlessly.",
          "Unlike traditional cloud converters that upload your private documents to remote servers, PDFMaster runs 100% locally inside your web browser. Using Mozilla PDF.js and client-side OpenXML generation, your PDF is parsed in device memory and exported directly as a clean .docx document without ever leaving your computer or phone.",
        ],
        bullets: [
          "Preserves headings, paragraphs, bold and italic styles, and bullet lists cleanly.",
          "Works directly in Chrome, Safari, Edge, and Firefox on desktop and mobile.",
          "Produces standard OpenXML .docx files compatible with Microsoft Word, Google Docs, and LibreOffice.",
          "Zero watermarks, zero email registration, and instant downloads.",
        ],
      },
      {
        heading: "Best Practices for Clean PDF to DOCX Conversion",
        paragraphs: [
          "Digital PDFs exported from Word, Google Docs, or web apps contain real text characters and convert with the highest accuracy. Once you download your converted .docx file, you can immediately adjust fonts, edit paragraphs, or run spell-check. Need to turn the edited document back into a PDF? Switch straight to our Word to PDF tool, or extract raw tabular data with PDF to Excel.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert a PDF to Word for free?",
        answer:
          "Drop your PDF into the upload box above, click Convert, and download your editable .docx file immediately—no signup or software installation needed.",
      },
      {
        question: "Are my PDF files uploaded to a server?",
        answer:
          "No. PDFMaster parses your PDF and builds the .docx file entirely inside your browser using pdfjs-dist and docx. Your files never leave your device.",
      },
      {
        question: "Can I open the converted Word file in Google Docs or Microsoft Word?",
        answer:
          "Yes. PDFMaster generates a standard OpenXML .docx file compatible with Microsoft Word, Google Docs, LibreOffice Writer, and Apple Pages.",
      },
      {
        question: "Does the PDF to Word converter add any watermarks?",
        answer:
          "Never. Every converted Word document is completely clean and free of branding or watermarks.",
      },
      {
        question: "Can I convert a PDF to Word on Android or iPhone?",
        answer:
          "Yes. Our browser-based converter is fully responsive and works smoothly on iOS Safari and Android Chrome without downloading any mobile app.",
      },
    ],
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    shortName: "Word to PDF",
    h1: "Free Online Word to PDF Converter",
    tagline: "Turn Microsoft Word (.docx) documents into crisp, print-ready PDFs",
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
    seoTitle: "Word to PDF Converter Free Online — DOCX to PDF Instant",
    seoDescription:
      "Convert Microsoft Word (.docx) and .txt files into clean, print-ready PDF documents online free. Fast, private, browser-based with zero watermarks.",
    keywords: [
      "Word to PDF",
      "DOCX to PDF",
      "convert Word to PDF free",
      "online Word to PDF converter",
      "PDF converter",
    ],
    sampleIds: ["proposal-docx"],
    steps: [
      {
        title: "Select your Word document",
        detail: "Drop a .docx or .txt file, or test with our Project Proposal sample.",
      },
      {
        title: "Format clean A4 pages",
        detail: "Headings, lists, bold text, and page margins are rendered accurately.",
      },
      {
        title: "Download universal PDF",
        detail: "Save your print-ready PDF immediately to share, sign, or upload.",
      },
    ],
    seoSections: [
      {
        heading: "Convert Word to PDF Without Losing Formatting",
        paragraphs: [
          "Sending a raw .docx file for a job application, client proposal, or university submission often causes layout shifts when the recipient opens it on a different device or font setup. Converting Word to PDF locks in your headings, margins, spacing, and typography so your document looks identical on Windows, macOS, iOS, and Android.",
          "PDFMaster processes your .docx or .txt document directly inside your browser using Mammoth and pdf-lib. Because nothing is uploaded to external servers, confidential resumes, cover letters, contracts, and business proposals remain 100% private on your device.",
        ],
        bullets: [
          "Supports modern .docx Word files as well as plain .txt documents.",
          "Automatically formats clean A4 pages with readable line spacing and hierarchy.",
          "Ideal for CVs, cover letters, invoices, academic papers, and client agreements.",
          "Combine the output with other documents using Merge PDF or shrink it with Compress PDF.",
        ],
      },
      {
        heading: "Fast Client-Side DOCX to PDF Workflow",
        paragraphs: [
          "Whether you are working from a laptop or editing a document in Google Docs or Word Mobile on your phone, our Word to PDF tool delivers a crisp PDF in just seconds. Need to make edits later? Use PDF to Word to switch back anytime, or export pages as images with PDF to JPG.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which Word file formats are supported?",
        answer:
          "Modern .docx files are natively parsed in your browser for maximum layout accuracy. Plain .txt text files are also supported.",
      },
      {
        question: "Does Word to PDF add watermarks or branding?",
        answer:
          "Never. Every PDF created by PDFMaster is clean, professional, and completely watermark-free.",
      },
      {
        question: "Is it safe to convert my resume or contract here?",
        answer:
          "Yes. All conversion happens locally inside your web browser—your Word files are never uploaded or stored on any server.",
      },
      {
        question: "Can I merge my converted PDF with other PDFs afterward?",
        answer:
          "Yes! After downloading your PDF, open our Merge PDF tool to combine it with cover letters, certificates, or appendices.",
      },
      {
        question: "Does it work on mobile phones without installing an app?",
        answer:
          "Yes, you can convert .docx files to PDF directly in Chrome or Safari on Android and iPhone.",
      },
    ],
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    shortName: "JPG to PDF",
    h1: "Free Online JPG to PDF Converter",
    tagline: "Combine JPG, PNG, and WebP photos into a single clean PDF document",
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
    seoTitle: "JPG to PDF Converter Free Online — Images to PDF Fast",
    seoDescription:
      "Convert JPG, JPEG, PNG, and WebP images to PDF online free. Combine multiple photos, reorder pages, set A4 or Letter size, and download instantly.",
    keywords: [
      "JPG to PDF",
      "image to PDF",
      "convert JPG to PDF free",
      "PNG to PDF",
      "photos to PDF online",
    ],
    sampleIds: ["product-jpg"],
    steps: [
      {
        title: "Add one or multiple images",
        detail: "Upload JPG, PNG, or WebP files and arrange them in exact page order.",
      },
      {
        title: "Pick page size & margins",
        detail: "Choose A4, US Letter, or Fit-to-Image sizing with clean borders.",
      },
      {
        title: "Export and download PDF",
        detail: "Create one unified PDF document right inside your browser.",
      },
    ],
    seoSections: [
      {
        heading: "Turn Photos & Screenshots Into One Organized PDF",
        paragraphs: [
          "Job portals, university admissions, government forms, and expense systems nearly always require PDF uploads rather than loose JPG or PNG images. Our free online JPG to PDF converter lets you package receipts, ID cards, handwritten class notes, and camera scans into a single multi-page PDF document in seconds.",
          "You can mix JPG, JPEG, PNG, and WebP files in the same queue, reorder them with one click, and pick between A4, US Letter, or Fit-to-Image page dimensions. Everything is assembled locally inside your browser without uploading private photos to any server.",
        ],
        bullets: [
          "Supports batch multi-image conversion into a single unified PDF.",
          "Preserves original aspect ratio—images are never stretched or cropped.",
          "Choose A4, US Letter, or Fit-to-Image with customizable page margins.",
          "Pair with Compress PDF if you need a smaller file size for strict upload limits.",
        ],
      },
      {
        heading: "Built for Both Desktop and Mobile Camera Photos",
        paragraphs: [
          "Whether you snapped notes on an Android phone or saved design screenshots on a laptop, PDFMaster makes converting JPG to PDF effortless. After creating your PDF, you can combine it with other files using Merge PDF or extract pages later with Split PDF.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I combine multiple JPG and PNG photos into one PDF?",
        answer:
          "Yes. You can add as many JPG, JPEG, PNG, and WebP files as needed, reorder them, and export them into one multi-page PDF.",
      },
      {
        question: "Will converting JPG to PDF stretch or distort my photos?",
        answer:
          "Never. Every image is scaled proportionally and centered neatly inside your selected page dimensions.",
      },
      {
        question: "What page sizes can I choose from?",
        answer:
          "You can select standard A4, US Letter, or Fit-to-Image sizing, plus choose between None, Small, or Medium margins.",
      },
      {
        question: "Are my personal ID or receipt photos uploaded online?",
        answer:
          "No. All image-to-PDF assembly runs locally inside your browser tab so sensitive photos stay strictly on your device.",
      },
      {
        question: "How can I make my image PDF smaller for email?",
        answer:
          "Once you download your PDF, pass it through our Compress PDF tool to reduce file size while keeping text and photos sharp.",
      },
    ],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    shortName: "PDF to JPG",
    h1: "Free Online PDF to JPG Converter",
    tagline: "Render every PDF page as a crisp, high-resolution JPG image",
    description:
      "Convert multi-page PDFs into sharp JPEG images with adjustable DPI quality. Preview every page and download individually or as a ZIP.",
    fromLabel: "PDF",
    toLabel: "JPG",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    badgeText: "HD Render",
    seoTitle: "PDF to JPG Converter Free Online — High Quality PDF to Image",
    seoDescription:
      "Convert PDF to high-resolution JPG images online free. Choose 72, 144, or 216 DPI, preview every page, and download single JPGs or a ZIP archive.",
    keywords: [
      "PDF to JPG",
      "convert PDF to JPG high quality",
      "PDF to image free",
      "PDF to JPEG online",
      "save PDF as JPG",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Drop your PDF document",
        detail: "Upload any single-page or multi-page PDF right from your device.",
      },
      {
        title: "Choose image DPI quality",
        detail: "Pick Compact (72 DPI), Standard (144 DPI), or High Resolution (216 DPI).",
      },
      {
        title: "Download JPGs or ZIP",
        detail: "Preview thumbnails and save individual page images or all pages in a ZIP.",
      },
    ],
    seoSections: [
      {
        heading: "Convert PDF Pages to High-Quality JPG Images",
        paragraphs: [
          "Social networks, messaging apps like WhatsApp, and presentation tools display images effortlessly, whereas PDFs often require an external viewer. Converting PDF to JPG turns flyers, certificates, restaurant menus, charts, and slide decks into crisp JPEG images ready to post or embed anywhere.",
          "Instead of taking blurry screenshots that crop edges or show scrollbars, PDFMaster uses Mozilla PDF.js to render every PDF page directly onto a high-DPI HTML5 canvas with clean white backgrounds—never black transparent layers.",
        ],
        bullets: [
          "Three resolution presets: Compact (72 DPI), Standard (144 DPI), and High Res (216 DPI).",
          "Instant visual preview grid for every rendered page.",
          "Download one specific page or bundle all pages in a single ZIP archive.",
          "100% browser-based rendering with zero server uploads or watermarks.",
        ],
      },
      {
        heading: "When to Use Standard vs High Resolution DPI",
        paragraphs: [
          "Standard 144 DPI delivers sharp text and compact file sizes ideal for web sharing and WhatsApp. Choose High Resolution 216 DPI when exporting detailed infographics, certificates, or small-print reports for printing or zooming. Want to convert images back into a document? Use JPG to PDF anytime.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert a multi-page PDF to JPG?",
        answer:
          "Upload your PDF, pick your desired DPI resolution, and click Convert. Every page appears with its own JPG download button plus a one-click Download All as ZIP option.",
      },
      {
        question: "Will transparent PDF pages get a black background?",
        answer:
          "No. PDFMaster automatically composites every page onto a clean white background before exporting JPEG images.",
      },
      {
        question: "Which DPI option gives the sharpest text quality?",
        answer:
          "Select High Res (216 DPI) for maximum sharpness on small text, charts, and print-quality graphics, or Standard (144 DPI) for balanced web sharing.",
      },
      {
        question: "Can I extract just one page as a JPG image?",
        answer:
          "Yes! Every page renders as an individual preview card so you can download only the exact page image you need.",
      },
      {
        question: "Is there any limit or watermark on exported JPGs?",
        answer:
          "Zero watermarks are added. Free users get daily conversions with no signup, and Pro unlocks unlimited daily conversions.",
      },
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortName: "Compress PDF",
    h1: "Free Online Compress PDF Tool",
    tagline: "Reduce PDF file size while keeping text and pages crisp and readable",
    description:
      "Shrink bulky PDF files for faster email attachments and portal uploads. Compares lossless and smart optimization to keep the smallest result.",
    fromLabel: "Large PDF",
    toLabel: "Small PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    badgeText: "Size Saver",
    seoTitle: "Compress PDF Online Free — Reduce PDF Size Without Losing Quality",
    seoDescription:
      "Compress PDF files online free without losing readability. Shrink large PDFs for email and portals locally in your browser with Recommended, Maximum, or Lossless modes.",
    keywords: [
      "Compress PDF",
      "reduce PDF file size",
      "compress PDF without losing quality",
      "shrink PDF online free",
      "PDF optimizer",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Upload your oversized PDF",
        detail: "Drop any heavy PDF report, scan, resume, or portfolio.",
      },
      {
        title: "Pick compression strength",
        detail: "Choose Recommended, Maximum, or Lossless object repacking.",
      },
      {
        title: "Download smaller PDF",
        detail: "Review exact KB/MB savings and download your optimized file.",
      },
    ],
    seoSections: [
      {
        heading: "Shrink Large PDFs Without Blurry Text",
        paragraphs: [
          "Job portals, visa websites, scholarship applications, and email providers frequently reject PDF attachments larger than 2 MB or 5 MB. Our free online Compress PDF tool shrinks bulky PDFs right inside your browser so your documents upload smoothly without sacrificing readability.",
          "PDFMaster offers three tailored compression modes and automatically compares lossless object compaction against optimized page rendering—ensuring your output file never grows larger than the original.",
        ],
        bullets: [
          "Recommended Mode: Balances crisp text clarity with noticeable file size reduction.",
          "Maximum Mode: Targets the smallest possible file size for strict 1 MB–2 MB portal limits.",
          "Lossless Mode: Repacks internal PDF object streams without altering image pixels.",
          "100% client-side compression—sensitive bank statements and IDs stay on your device.",
        ],
      },
      {
        heading: "More Ways to Trim Oversized PDF Documents",
        paragraphs: [
          "If your document includes unnecessary blank sheets or extra appendices, remove them first using Split PDF before running Compress PDF. And if you combined multiple scans with JPG to PDF or Merge PDF, running compression afterward creates a compact, share-ready file.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I compress a PDF without losing quality?",
        answer:
          "Use Lossless mode for text-based PDFs or Recommended mode for balanced optimization that keeps text and charts crisp while shrinking embedded graphics.",
      },
      {
        question: "What if my PDF is already small or pure vector text?",
        answer:
          "PDFMaster compares lossless repacking and optimized rendering automatically and always picks the smallest valid result so your file is never bloated.",
      },
      {
        question: "Is it safe to compress confidential financial or medical PDFs?",
        answer:
          "Yes. Compression executes 100% locally in your browser memory—no files are uploaded to any server.",
      },
      {
        question: "Can I see how much file size was saved?",
        answer:
          "Yes! Right after compression completes, PDFMaster displays the original size, compressed size, and percentage saved.",
      },
      {
        question: "Does Compress PDF work on mobile phones?",
        answer:
          "Yes. You can shrink large PDFs directly in Chrome or Safari on Android and iPhone without installing any app.",
      },
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    shortName: "Merge PDF",
    h1: "Free Online Merge PDF Tool",
    tagline: "Combine 2 or more PDF files into one unified document in seconds",
    description:
      "Join contracts, invoices, resumes, and reports in any order without losing fonts, vector clarity, or clickable links.",
    fromLabel: "2+ PDFs",
    toLabel: "1 PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "2 or more PDF files (.pdf)",
    multiple: true,
    minFiles: 2,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-700",
    badgeText: "Lossless",
    seoTitle: "Merge PDF Files Online Free — Combine PDFs Without Watermarks",
    seoDescription:
      "Merge two or more PDF files into one organized PDF online free. Reorder documents, check page counts, and combine PDFs losslessly in your browser.",
    keywords: [
      "Merge PDF",
      "combine PDF files online free",
      "join PDF files",
      "PDF merger",
      "merge multiple PDFs",
    ],
    sampleIds: ["quarterly-report", "appendix-pdf"],
    steps: [
      {
        title: "Add 2 or more PDF files",
        detail: "Drop multiple PDFs or click Add More Files to build your merge list.",
      },
      {
        title: "Arrange document order",
        detail: "Move files up or down until your page sequence is exact.",
      },
      {
        title: "Merge & download 1 PDF",
        detail: "Join all pages losslessly with pdf-lib and save your combined PDF.",
      },
    ],
    seoSections: [
      {
        heading: "Combine Multiple PDF Files Losslessly in One Click",
        paragraphs: [
          "Sending five separate PDF attachments looks messy and makes it easy for recruiters, teachers, or clients to miss an important page. Our free online Merge PDF tool joins two or more PDFs into one clean, sequential document right inside your web browser.",
          "Using pdf-lib binary page copying, PDFMaster preserves 100% of your original text sharpness, vector diagrams, fonts, and page dimensions—with zero server uploads and zero watermarks.",
        ],
        bullets: [
          "Displays exact page count for every PDF in your merge queue.",
          "Reorder files effortlessly with Move Up and Move Down controls.",
          "100% lossless—never rasterizes or blurs sharp vector text.",
          "Perfect for combining resumes with cover letters, monthly invoices, or study packets.",
        ],
      },
      {
        heading: "Pro Tips After Merging Your PDFs",
        paragraphs: [
          "Need to remove an unwanted cover page before joining? Run that file through Split PDF first. Need to shrink your newly merged packet so it fits under an email size limit? Open Compress PDF right after downloading.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do I merge PDF files online for free?",
        answer:
          "Upload 2 or more PDF files into Merge PDF, arrange them in the order you want, and click Merge. Your combined PDF downloads in seconds.",
      },
      {
        question: "Does merging PDFs reduce text or image quality?",
        answer:
          "No. PDFMaster copies original PDF pages directly using pdf-lib, keeping all text, fonts, and vector graphics 100% lossless.",
      },
      {
        question: "Can I reorder files before merging?",
        answer:
          "Yes. Use the Up and Down buttons next to each queued PDF to set the exact sequence before combining.",
      },
      {
        question: "Are my merged documents stored on a server?",
        answer:
          "Never. All PDF merging runs locally in your own browser tab and clears when you close the page.",
      },
      {
        question: "Can I merge JPG images with a PDF?",
        answer:
          "First convert your photos to PDF using our JPG to PDF tool, then combine them with your other documents in Merge PDF.",
      },
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    shortName: "Split PDF",
    h1: "Free Online Split PDF Tool",
    tagline: "Extract specific PDF pages or split a document into individual files",
    description:
      "Preview every page thumbnail, click pages to extract, enter custom ranges like 1-3, 5, or split into single-page PDFs bundled in a ZIP.",
    fromLabel: "PDF",
    toLabel: "Pages / ZIP",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    badgeText: "Visual Picker",
    seoTitle: "Split PDF Online Free — Extract PDF Pages Visually",
    seoDescription:
      "Split PDF files and extract exact pages online free. Visual page thumbnails, custom page ranges (1-3, 5), or burst every page to ZIP inside your browser.",
    keywords: [
      "Split PDF",
      "extract PDF pages free",
      "separate PDF pages online",
      "PDF splitter",
      "cut PDF pages",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Open your multi-page PDF",
        detail: "PDFMaster automatically renders clickable thumbnails for every page.",
      },
      {
        title: "Select pages or range mode",
        detail: "Click visual thumbnails, type ranges (e.g. 1-2, 4), or burst every page.",
      },
      {
        title: "Download PDF or ZIP",
        detail: "Save selected pages as one clean PDF or all split parts in a ZIP.",
      },
    ],
    seoSections: [
      {
        heading: "Extract Exact PDF Pages With Visual Previews",
        paragraphs: [
          "Sharing a 60-page manual or bank statement when someone only asked for two pages wastes time and exposes extra information. Our free online Split PDF tool lets you see clickable thumbnails of every page so you can visually pick what to keep or burst every page into individual PDFs.",
          "Like every PDFMaster utility, page splitting runs inside your browser with pdf-lib and PDF.js—preserving sharp selectable text, clickable links, and full resolution without uploading confidential files anywhere.",
        ],
        bullets: [
          "Visual Thumbnail Picker: Click or tap page previews to include or exclude pages.",
          "Custom Page Ranges: Type ranges like 1-3, 5, 8-10 for instant precision.",
          "Burst Every Page: Split every page into its own PDF inside one convenient ZIP.",
          "Split Every N Pages: Break long books or reports into equal-sized PDF chapters.",
        ],
      },
      {
        heading: "Combine Splitting With Other PDF Tools",
        paragraphs: [
          "Once you extract the exact pages you need, you can convert them into an editable document with PDF to Word, export tables with PDF to Excel, convert pages into images via PDF to JPG, or join them with another document in Merge PDF.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I visually preview pages before splitting a PDF?",
        answer:
          "Yes! Split PDF automatically renders page thumbnails so you can click the exact pages you want to extract.",
      },
      {
        question: "Can I extract non-consecutive pages like 1, 3-5, 8?",
        answer:
          "Yes. Enter comma-separated page numbers and ranges like 1, 3-5, 8 to generate a clean PDF containing only those pages.",
      },
      {
        question: "How do I separate every page of a PDF into individual files?",
        answer:
          "Choose Burst Every Page (ZIP) mode and click Split. PDFMaster creates one PDF per page and bundles them into a single ZIP download.",
      },
      {
        question: "Does splitting a PDF lower text or image quality?",
        answer:
          "No. Pages are copied losslessly from the original PDF structure, keeping fonts, links, and vector graphics sharp.",
      },
      {
        question: "Are my PDF pages kept private?",
        answer:
          "Yes, 100%. Thumbnail rendering and page extraction execute locally inside your browser tab.",
      },
    ],
  },
  {
    slug: "pdf-to-excel",
    name: "PDF to Excel",
    shortName: "PDF to Excel",
    h1: "Free Online PDF to Excel Converter",
    tagline: "Extract PDF tables and structured rows into editable Excel (.xlsx) & CSV files",
    description:
      "Convert PDF invoices, financial tables, price lists, and reports into clean Microsoft Excel (.xlsx) spreadsheets and CSV files locally in your browser.",
    fromLabel: "PDF",
    toLabel: "XLSX",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-teal-50",
    iconColor: "text-teal-700",
    badgeText: "XLSX + CSV",
    seoTitle: "PDF to Excel Converter Free Online — Convert PDF to XLSX",
    seoDescription:
      "Convert PDF tables to editable Excel (.xlsx) and CSV spreadsheets online free. Runs 100% privately in your browser with zero uploads and instant downloads.",
    keywords: [
      "PDF to Excel",
      "convert PDF to Excel free",
      "PDF to XLSX",
      "PDF table to Excel",
      "PDF to CSV online",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Upload your PDF file",
        detail: "Drop any PDF containing tables, invoices, statements, or structured lists.",
      },
      {
        title: "Detect rows & columns locally",
        detail: "PDFMaster maps X/Y text coordinates into structured spreadsheet rows and cells.",
      },
      {
        title: "Download Excel (.xlsx) or CSV",
        detail: "Preview extracted rows and download a native .xlsx workbook or .csv file.",
      },
    ],
    seoSections: [
      {
        heading: "Convert PDF Tables to Editable Excel Spreadsheets",
        paragraphs: [
          "Copying numbers row by row from a PDF invoice, financial report, or bank statement into Microsoft Excel wastes hours and causes manual typing mistakes. Our free online PDF to Excel converter analyzes text coordinates inside your PDF to reconstruct rows, columns, and numeric values directly into a native .xlsx workbook.",
          "Every PDF page is exported onto its own clean worksheet tab inside the .xlsx file—plus you receive a bonus .csv download and live preview. Numeric cells are stored as true Excel numbers so you can immediately run SUM, AVERAGE, and pivot tables.",
        ],
        bullets: [
          "Exports genuine OpenXML .xlsx spreadsheets compatible with Microsoft Excel and Google Sheets.",
          "Includes a bonus UTF-8 .csv file and live table preview right in the workspace.",
          "Recognizes numeric values automatically so formulas work out of the box.",
          "100% client-side privacy—ideal for sensitive invoices, budgets, and bank statements.",
        ],
      },
      {
        heading: "Tips for Best PDF to Excel Results",
        paragraphs: [
          "Native digital PDFs with selectable text yield the cleanest column alignment. If your PDF has 50 pages and you only need pages 4 to 6 converted to Excel, use Split PDF first to extract those pages, or use PDF to Word if you prefer editing narrative text instead of spreadsheet cells.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert a PDF to Excel for free?",
        answer:
          "Upload your PDF above, click Convert, and download your .xlsx Excel workbook (plus an optional .csv copy) immediately—no registration required.",
      },
      {
        question: "Does PDF to Excel export a real .xlsx file?",
        answer:
          "Yes! PDFMaster builds a standard OpenXML .xlsx spreadsheet that opens cleanly in Microsoft Excel, Google Sheets, Apple Numbers, and LibreOffice Calc.",
      },
      {
        question: "Are numbers exported as real numeric cells in Excel?",
        answer:
          "Yes. Pure numbers and formatted decimals are written as numeric Excel cells so SUM and math formulas work right away.",
      },
      {
        question: "Is it safe to convert bank statements or financial PDFs?",
        answer:
          "Yes. All parsing and .xlsx generation run locally inside your browser memory—no financial documents are ever uploaded to any server.",
      },
      {
        question: "Can I also get a CSV version of the extracted table?",
        answer:
          "Yes. Alongside the primary .xlsx workbook, PDFMaster automatically generates a UTF-8 .csv file and shows a live preview.",
      },
    ],
  },
  {
    slug: "pdf-to-text",
    name: "PDF to Text",
    shortName: "PDF to Text",
    h1: "Free Online PDF to Text Converter",
    tagline: "Extract clean, readable plain text (.txt) from any PDF document",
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
    seoTitle: "PDF to Text Converter Free Online — Extract Plain Text",
    seoDescription:
      "Extract clean plain text (.txt) from any PDF online free. Preview extracted text, copy to clipboard in one click, or download UTF-8 .txt privately.",
    keywords: [
      "PDF to Text",
      "extract text from PDF",
      "PDF to TXT free",
      "copy text from PDF",
    ],
    sampleIds: ["quarterly-report"],
    steps: [
      {
        title: "Load a PDF document",
        detail: "Drop any text-based PDF file or load our sample business report.",
      },
      {
        title: "Extract ordered lines & paragraphs",
        detail: "PDFMaster reconstructs reading order cleanly inside your browser.",
      },
      {
        title: "Copy text or download .txt",
        detail: "Copy straight to clipboard in one click or save the UTF-8 .txt file.",
      },
    ],
    seoSections: [
      {
        heading: "Extract Clean Plain Text From PDFs in Seconds",
        paragraphs: [
          "Sometimes you do not need heavy Word formatting—you simply want clean, unformatted text you can paste into an email, code editor, AI prompt, or study note. PDF to Text reads PDF text spans in logical reading order and removes messy layout artifacts.",
          "With a live text preview and a one-click Copy button right inside your browser, you can grab quotes or export a full UTF-8 .txt file without uploading private files.",
        ],
        bullets: [
          "Reconstructs top-to-bottom, left-to-right reading order accurately.",
          "Optional page header separators so you always know which page text came from.",
          "One-click Copy to Clipboard plus downloadable .txt export.",
          "Prefer formatted Word docs or spreadsheets? Try PDF to Word or PDF to Excel.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does PDF to Text preserve reading order?",
        answer:
          "Yes. Text spans are sorted by vertical and horizontal coordinates to reconstruct readable lines and paragraphs.",
      },
      {
        question: "Can I copy the extracted text without downloading a file?",
        answer:
          "Yes, a full live preview and one-click Copy Text button appear as soon as extraction finishes.",
      },
      {
        question: "Are my PDF files sent to a server?",
        answer:
          "Never. All text extraction runs locally inside your browser tab.",
      },
    ],
  },
];

export const PRIMARY_TOOL_SLUGS: ToolSlug[] = [
  "pdf-to-word",
  "word-to-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "pdf-to-excel",
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
