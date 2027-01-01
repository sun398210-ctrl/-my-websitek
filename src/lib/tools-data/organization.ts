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
    searchAliases: ["combine pdf", "join pdf files", "merge multiple pdfs", "merge pdf no upload", "combine pdf files into one", "merge pdf without adobe acrobat", "merge pdf no daily limit"],
    seoTitle: "Merge PDF Online Free — No Upload, No Daily Limits",
    seoDescription:
      "Combine multiple PDF files losslessly online free with no signup or watermark. Reorder documents freely and merge privately inside your browser.",
    keywords: ["Merge PDF", "merge PDF online free no upload", "combine PDF files losslessly", "join PDF no watermark", "combine PDF files into one", "merge PDF without Adobe Acrobat"],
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
      {
        heading: "Avoiding Bloated Print-to-PDF Workarounds When Combining Files",
        paragraphs: [
          "Opening each attachment in a print dialog and re-printing via Microsoft Print to PDF or macOS Save as PDF frequently flattens bookmarks, expands file weight several times over, and strips embedded form clarity. Direct binary page merging copies underlying content streams cleanly so a crisp 200 KB vector resume paired with a 150 KB certificate stays roughly 350 KB total.",
          "Whenever one source attachment requires an open password, unlock your authorized document with Unlock PDF beforehand so browser assembly runs cleanly without interrupted streams. Finish long multi-vendor binders by running Add Page Numbers across the unified packet.",
          "Combining unlimited packets losslessly carries no upgrade screen, because PDF-Converter7 makes its full catalog of document tools free for everyone.",
        ],
        bullets: [
          "Reassemble monthly expense invoices, airline boarding passes, and hotel folios for finance reimbursement.",
          "Reorder uploaded files freely using Up/Down buttons prior to final packet assembly.",
          "Keeps confidential tax returns, medical insurance claims, and HR portfolios strictly in browser RAM.",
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
        answer: "You can combine dozens of PDF files directly in browser memory completely free with zero daily limits and no Pro upgrade required.",
      },
      {
        question: "Can I merge a password-protected PDF?",
        answer: "Encrypted files cannot be merged while locked. Unlock authorized PDFs first with Unlock PDF, then append them seamlessly.",
      },
      {
        question: "Do I hit a daily or hourly limit when combining PDFs?",
        answer: "No. Standard browser-based merges run locally in device memory with no forced account signup, no hourly task lockout, and no promotional watermark stamps.",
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
    searchAliases: ["separate pdf pages", "divide pdf", "split pdf by range", "burst pdf zip", "split pdf into individual pages", "extract chapters from pdf", "split pdf without adobe acrobat"],
    seoTitle: "Split PDF Online Free — Ranges, Chunks & Single ZIP",
    seoDescription:
      "Split PDF pages online free by visual thumbnails, custom ranges (1-3, 5), equal chunks, or every page as a ZIP—losslessly inside your browser.",
    keywords: ["Split PDF", "split PDF online free by page range", "separate PDF pages ZIP", "split large PDF into chunks", "split PDF into individual pages", "extract chapters from PDF"],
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
      {
        heading: "Practical Range, Chunk, and Single-Page Splitting Scenarios",
        paragraphs: [
          "Office copiers routinely feed a thick stack of client receipts, payroll stubs, or signed delivery dockets into a single giant scan. Bursting every page into individual downloads wrapped inside one ZIP file immediately creates separate file handouts ready for client filing folders without opening and saving pages fifty times manually.",
          "Fixed N-page splitting shines equally well when university learning portals, tax upload boxes, or email gateways reject large textbook PDFs by megabyte or page limits—dividing a 60-page PDF cleanly into tidy 10-page parts without altering embedded fonts or illustrations.",
          "Range slicing, chunk splitting, and burst-to-ZIP archives never demand payment on PDF-Converter7, where the whole website operates free of charge.",
        ],
        bullets: [
          "Type intuitive range notations such as 1-3, 7, 12-15 to bundle disconnected chapters cleanly.",
          "Preserve original visual layout, bookmarks compatibility bounds, and selectable text streams on every split piece.",
          "Verify exact page selections visually using rendered page thumbnails before downloading.",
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
      {
        question: "Will splitting a PDF remove text selection or shrink quality?",
        answer: "No. Vector characters, hyperlinked annotations, and embedded images transfer losslessly into each split output.",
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
    searchAliases: ["pull pages from pdf", "save specific pages from pdf", "extract pdf pages free"],
    seoTitle: "Extract PDF Pages Free — Save Selected Pages Locally",
    seoDescription:
      "Pull only the exact PDF pages you need online free using clickable thumbnails or ranges like 2, 4-7. Export losslessly with zero uploads or watermarks.",
    keywords: ["Extract PDF pages", "extract pages from PDF online free", "save selected PDF pages", "pull pages from PDF"],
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
      {
        heading: "Pulling Signature Sheets, Tables, and Exhibits Without Editing Source Files",
        paragraphs: [
          "Legal countersignatures, single-page lab certificates inside multi-test clinical reports, and one summary pricing sheet inside a 50-page RFP seldom need the surrounding boilerplate pages attached alongside them. Clicking just those target thumbnails outputs a tight standalone file that loads faster on phones and leaves irrelevant proprietary schedules out of email threads.",
          "Using client-side pdf-lib object copying ensures every pulled page preserves exact dimensions, crisp serif/sans fonts, and clean transparent diagrams—unlike taking screenshots or cropping printouts back into new files.",
        ],
        bullets: [
          "Click individual thumbnails or type numeric page ranges cleanly without counting index offsets.",
          "Pull pages in sequential reading order for fast executive briefings or vendor approvals.",
          "Protect confidential multi-page source packets inside local browser memory with zero remote cloud storage.",
        ],
      },
      {
        heading: "Selecting Exact Page Ranges Cleanly for Approvals",
        paragraphs: [
          "Comma-separated ranges like 1, 4-6, 12 let legal assistants and project managers pull executive summaries, itemized fee schedules, and executed signature sheets in one pass. Previewing each page thumbnail beforehand prevents accidentally omitting an attachment page or exporting a blank scanner back sheet to external clients.",
          "Saving selected pages into clean standalone PDFs avoids subscription gates completely across PDF-Converter7's all-free browser workspace.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does extracting pages alter my original PDF file?",
        answer: "No. It creates a new download file containing only your chosen pages.",
      },
      {
        question: "Can I extract non-consecutive pages like page 2, page 5, and pages 9 through 11?",
        answer: "Yes! Click individual thumbnails directly in the preview grid or enter mixed comma-separated ranges like 2, 5, 9-11.",
      },
      {
        question: "Does extracted output stay searchable for Ctrl+F?",
        answer: "Yes. Underlying Unicode text streams copy losslessly alongside vector borders and embedded graphics.",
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
    searchAliases: ["remove pages from pdf", "trim pdf pages", "delete blank page pdf", "delete pages from pdf without acrobat", "remove blank duplex pages pdf"],
    seoTitle: "Delete PDF Pages Free — Remove Blank & Extra Pages",
    seoDescription:
      "Remove blank, outdated, or unwanted pages from any PDF online free. Mark thumbnails visually and download a clean trimmed PDF—100% browser private.",
    keywords: ["Delete PDF pages", "delete pages from PDF online free", "remove blank pages from PDF", "trim PDF pages no upload", "delete PDF pages without Acrobat", "remove blank duplex pages"],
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
      {
        heading: "Cleaning Duplex Scanner Artifacts and Outdated Cover Sheets",
        paragraphs: [
          "Automatic duplex document feeders routinely capture empty reverse sheets whenever you scan one-sided printouts alongside double-sided contracts—padding multi-page bank statements and tax packets with distracting blank white pages. Reviewing live thumbnails visually spots empty sheets or cover fax routing slips at a glance so you drop them before sending files onward.",
          "Cutting extraneous appendix sheets can also shrink document weight dramatically before running Compress PDF, leaving fewer bitmaps to bundle and letting reviewers read strictly relevant clauses without scrolling past dead pages.",
          "Trimming blank or outdated sheets works freely without license checks, since PDF-Converter7 keeps every page-management utility open at zero cost.",
        ],
        bullets: [
          "Flag sparse separator pages, internal sticky dividers, and outdated cover sheets cleanly.",
          "Original file remains safely untouched on your hard drive while downloading the newly trimmed PDF.",
          "Executes inside local browser tabs so medical receipts and HR dossiers stay off third-party clouds.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I undo marking a page before downloading?",
        answer: "Yes. Simply click the marked thumbnail again to unmark it before clicking Delete Pages.",
      },
      {
        question: "Does deleting internal pages automatically re-save valid PDF structure?",
        answer: "Yes. pdf-lib rebuilds a clean cross-reference table and object tree omitting dropped pages without leaving orphan bloat.",
      },
      {
        question: "What happens if I accidentally mark every single page for removal?",
        answer: "Built-in validation blocks zero-page exports so you can always keep at least one valid page inside the finished PDF.",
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
    searchAliases: ["rearrange pdf pages", "reverse pdf order", "sort pdf pages", "swap pdf pages"],
    seoTitle: "Reorder PDF Pages Free — Rearrange & Reverse Scans",
    seoDescription:
      "Rearrange PDF page order visually online free or reverse backwards scanner stacks in one click. Lossless sequence sorting inside your browser.",
    keywords: ["Reorder PDF pages", "rearrange PDF pages online free", "reverse PDF page order", "sort PDF thumbnails"],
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
      {
        heading: "Sorting Out-of-Order Portfolios, Lesson Packets, and Hopper Scans",
        paragraphs: [
          "Tray-fed scanners and hurried hand scans frequently leave final documents scrambled—with cover letters landing at the back, two-page figures placed sequentially backwards, or scanned book spreads reversed from end to beginning. Inspecting small thumbnail previews simultaneously helps spot misordered sheets immediately.",
          "Use one-click Reverse Order to flip reversed stacks cleanly, then move misplaced annexes or signature exhibits forward step by step until table-of-contents sections read seamlessly from page one onward.",
        ],
        bullets: [
          "Ideal for sorting scholarship portfolios, scanned multi-page leases, and architectural handout sets.",
          "Updates live sequence numbering cards so you verify final reading progression prior to export.",
          "Preserves vector sharpness, embedded hyperlinks, and existing AcroForm layout geometry losslessly.",
        ],
      },
      {
        heading: "Practical Checklist Before Exporting Reordered PDFs",
        paragraphs: [
          "Verify whether the document contains printed page numbers in corners before moving chapters around so readers are not confused by mismatched footers. For scanned handouts lacking printed numbers, pair Reorder PDF Pages with Add Page Numbers afterward to stamp fresh sequential numbering across cover pages, worksheets, and appendices.",
          "Visual drag-and-drop resequencing involves no paid membership—every editing, conversion, and security tool on PDF-Converter7 costs nothing.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does reordering PDF pages affect hyperlinks or text sharpness?",
        answer: "No. Pages are reassembled losslessly via pdf-lib without degrading resolution.",
      },
      {
        question: "How quickly can I reverse a 20-page backwards scan?",
        answer: "Click the single Reverse Order action button to invert the entire page sequence immediately before downloading.",
      },
      {
        question: "Does moving pages change individual sheet rotation or size?",
        answer: "Each page retains its exact original width, height, and orientation cleanly when resequenced.",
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
    searchAliases: ["turn pdf sideways", "fix upside down pdf", "rotate single pdf page", "rotate pdf permanently"],
    seoTitle: "Rotate PDF Free — Save 90°, 180° & 270° Permanently",
    seoDescription:
      "Rotate individual or all PDF pages 90°, 180°, or 270° permanently free. Fixes sideways scans in every viewer without blurring or uploading files.",
    keywords: ["Rotate PDF", "rotate PDF permanently online free", "rotate single page in PDF", "fix upside down scanned PDF"],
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
      {
        heading: "Fixing Mixed Portrait and Landscape Scans Permanently Across Devices",
        paragraphs: [
          "Documents mixed with wide financial spreadsheets, floor plans, or smartphone-captured certificates routinely appear sideways depending on how the scanner platter lay. Clicking 'Rotate View' inside Chrome or Acrobat only flips your active session temporarily—sending that file onward forces clients, recruiters, and admissions graders to crane their necks again.",
          "Updating each page dictionary's native /Rotate metadata angle at 90-degree increments fixes viewing orientation permanently across desktop OS previews, mobile email viewers, and automated portal document renderers without touching pixel detail.",
          "Permanent 90-degree page corrections run without hidden upgrade prompts across PDF-Converter7, built to offer all forty-six utilities freely.",
        ],
        bullets: [
          "Fix a single sideways chart on page 4 while leaving vertical prose pages completely unchanged.",
          "Spin entire upside-down batches by 180 degrees globally using bulk orientation controls.",
          "Keeps vector glyphs, annotations, and digital signatures razor-sharp with negligible extra file size.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I rotate just page 2 without rotating the rest of the PDF?",
        answer: "Yes. Click the rotation button directly on page 2's thumbnail preview, or use quick Rotate All buttons.",
      },
      {
        question: "Does rotating scanned PDFs blur handwritten ink or stamps?",
        answer: "No. PDF rotation updates page orientation headers natively without decoding or re-compressing underlying bitmap pixels.",
      },
      {
        question: "Will the rotated orientation stick on iPhone and Android PDF viewers?",
        answer: "Yes. Writing standard PDF Rotate flags ensures Apple Preview, Google Drive, Android viewers, and Windows Edge render upright pages.",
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
    searchAliases: ["pdf page organizer", "insert blank page pdf", "manage pdf pages", "rearrange rotate delete pdf"],
    seoTitle: "Organize PDF Pages Free — Sort, Rotate, Clone & Trim",
    seoDescription:
      "Manage PDF pages visually online free: combine files, reorder, rotate, duplicate, delete, or add blank divider pages locally inside your browser.",
    keywords: ["Organize PDF", "organize PDF pages online free", "insert blank page in PDF", "visual PDF page manager"],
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
      {
        heading: "One-Pass Binder Assembly for Real Estate, Court, and Onboarding Files",
        paragraphs: [
          "Complex document packets rarely need just one simple tweak. Closing agents, paralegals, and thesis candidates frequently merge half a dozen separate exhibits, trim duplicate cover letters, insert blank section spacer pages before duplex book printing, rotate a sideways survey map, and reorder appendices together.",
          "Instead of downloading and re-uploading intermediate copies across five single-purpose utilities, Organize PDF brings page-level rotation, insertion, duplication, deletion, and multi-file mixing into one non-destructive thumbnail grid inside browser memory.",
          "Combining multi-file merging, deletion, rotation, and sorting incurs no fee, matching PDF-Converter7's commitment to keeping the whole site free.",
        ],
        bullets: [
          "Insert clean blank divider sheets sized cleanly to match existing document geometry before duplex printing.",
          "Clone form templates right alongside filled receipts or duplicate divider sheets without extra file reloads.",
          "Finish complex multi-document binders directly with Add Page Numbers or Protect PDF for final delivery.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I upload a second PDF and mix its pages with the first?",
        answer: "Yes. Use Add More Files to append another PDF into the grid, then rearrange pages in any order.",
      },
      {
        question: "What page size does Add Blank Page insert?",
        answer: "Blank divider pages match standard document dimensions cleanly so printing and digital reading scroll evenly without jarring width jumps.",
      },
      {
        question: "Do changes modify my original PDFs before downloading?",
        answer: "No. All card moves, rotations, duplicates, and deletions run in preview until you trigger final PDF export.",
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
    searchAliases: ["copy pdf page", "repeat pdf page", "clone page in pdf", "duplicate page inside pdf"],
    seoTitle: "Duplicate PDF Pages Free — Clone & Repeat Any Page",
    seoDescription:
      "Duplicate or repeat selected pages inside a PDF online free. Clone worksheets, labels, or template forms visually with lossless pdf-lib assembly.",
    keywords: ["Duplicate PDF pages", "duplicate PDF pages online free", "clone PDF page free", "repeat page in PDF"],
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
      {
        heading: "Print-Ready Repetition for Coupons, Labels, and Blank Worksheets",
        paragraphs: [
          "Repeating identical pages inside a single master PDF simplifies physical batch printing and multi-participant binder preparation. Instructors assembling test booklets with extra graph scratch sheets, logistics desks duplicating identical warehouse barcode labels, or facilitators adding multiple blank feedback sheets avoid toggling custom printer copy quirks across different machines.",
          "Because pdf-lib shares underlying font resources and embedded streams cleanly during cloning, repeating a page ten times preserves crisp 100% vector quality while avoiding exponential file inflation.",
        ],
        bullets: [
          "Clone selected pages inline immediately next to the original or repeat template forms cleanly.",
          "Eliminates slow workarounds like copying files on your desktop and merging redundant uploads.",
          "Combine with Edit PDF afterward if you wish to stamp unique booth numbers or attendee headers onto cloned copies.",
        ],
      },
      {
        heading: "Common Office & Classroom Cloning Scenarios",
        paragraphs: [
          "Event organizers frequently clone single sign-in roster templates to build five-day binders, teachers add duplicate rubric grids after each student assignment cover, and accounting offices repeat expense voucher sheets inside printable packets. Cloned pages match exact dimensions, orientation, and vector clarity of the original sheet.",
          "Cloning printable templates and repeating divider sheets requires no checkout because every feature inside PDF-Converter7 is freely unlocked.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does duplicating pages make the PDF file huge?",
        answer: "Using pdf-lib object copying and object streams keeps file sizes compact while maintaining sharp quality.",
      },
      {
        question: "Can I clone two different pages in the same session?",
        answer: "Yes. Click Duplicate on as many thumbnail cards as needed before saving the consolidated PDF download.",
      },
      {
        question: "Are interactive form fields or crisp barcodes preserved when cloned?",
        answer: "Visual vector barcodes, borders, and crisp printable elements clone identically onto every repeated page.",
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
    searchAliases: ["trim pdf margins", "cut pdf borders", "crop pdf margins online", "crop pdf for kindle"],
    seoTitle: "Crop PDF Margins Free — Trim Borders for Print/Kindle",
    seoDescription:
      "Crop whitespace margins and dark scanner borders from PDF pages free. Lossless vector CropBox trim for printing, tablets, and e-readers—no uploads.",
    keywords: ["Crop PDF", "crop PDF online free trim margins", "crop PDF for Kindle and print", "remove white borders PDF"],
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
      {
        heading: "Optimizing Wide Academic Papers and Dark Scans for Tablets & Print",
        paragraphs: [
          "Scanned library books and journal articles frequently suffer from thick black gutter shadows, oversized 1.5-inch typesetting borders, or distracting running page headers that shrink core body copy down on phones and e-ink tablets. Setting a clean percentage trim on Top, Right, Bottom, and Left edges brings readable type right to screen edges.",
          "Because PDF cropping updates mathematical bounding rectangles (CropBox and MediaBox) rather than slicing pixels destructively, selectable equations, vector figures, and internal bookmarks remain crystal sharp across desktop monitors and commercial print shops.",
          "Live margin preview boxes and batch edge trimming stay free forever—no upgrade tier blocks any workflow across PDF-Converter7.",
        ],
        bullets: [
          "Remove dark copier edge streaks and punched binder margin rings without altering interior illustrations.",
          "Read multi-page academic PDFs comfortably on compact phones and e-readers by reclaiming wasted border area.",
          "Target specific page sets when only appendix pages or cover wrappers require custom edge trimming.",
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
      {
        question: "Important privacy note: does cropping permanently erase cropped-out content?",
        answer: "CropBox trimming hides outer margin regions from view cleanly without blurring fonts. To permanently destroy confidential margins, use Redact PDF or flatten pages.",
      },
    ],
  }),
];
