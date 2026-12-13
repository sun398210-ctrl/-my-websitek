import type { ToolDefinition } from "../tools-types";
import { defineTool } from "./helpers";

export const EDITING_TOOLS: ToolDefinition[] = [
  defineTool({
    slug: "edit-pdf",
    category: "editing",
    name: "Edit PDF Online",
    shortName: "Edit PDF",
    h1: "Free Online PDF Editor",
    tagline: "Add text, images, highlights, shapes, whiteout, and drawings directly onto PDF pages",
    description:
      "Full interactive canvas PDF editor: place formatted text, upload images/logos, draw freehand, highlight lines, whiteout mistakes, and save clean PDFs.",
    fromLabel: "PDF",
    toLabel: "EDITED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-violet-50 dark:bg-violet-950/60",
    iconColor: "text-violet-600 dark:text-violet-400",
    badgeText: "Interactive Canvas",
    popular: true,
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["pdf editor free", "online pdf editor", "modify pdf online", "whiteout pdf"],
    seoTitle: "Edit PDF Online Free — Interactive PDF Editor Without Watermarks",
    seoDescription:
      "Edit PDF files online free inside your browser. Add text, images, shapes, highlights, whiteout blocks, and drawings with zero watermarks.",
    keywords: ["Edit PDF Online", "PDF Editor Free", "online PDF editor", "edit PDF without Adobe"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["add-text-to-pdf", "add-images-to-pdf", "annotate-pdf", "sign-pdf"],
    steps: [
      { title: "Open your PDF in the canvas editor", detail: "Select a PDF to render crisp interactive page previews." },
      { title: "Add text, images, highlights & drawings", detail: "Click anywhere to place text, drag images, draw strokes, or cover text with whiteout." },
      { title: "Save real modified PDF", detail: "Bake your edits permanently into the PDF using pdf-lib with zero watermarks." },
    ],
    seoSections: [
      {
        heading: "True Free PDF Editing Without Download Paywalls",
        paragraphs: [
          "Many online PDF editors advertise free editing, let you spend fifteen minutes marking up a contract, and then lock the Download button behind a credit card prompt. PDF-Converter7 bakes your text, shapes, whiteout patches, highlights, images, and freehand strokes directly into a clean PDF inside your browser.",
        ],
        bullets: [
          "Click-to-place text with adjustable font size, bold/italic, and color.",
          "Insert transparent PNG logos, stamps, or photos anywhere on any page.",
          "Whiteout tool, rectangle/circle shapes, highlighter bands, and undo support.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Edit PDF Online add any watermark to my downloaded PDF?",
        answer: "Never. Every edited PDF downloads cleanly without branding stamps.",
      },
      {
        question: "Can I undo edits before saving?",
        answer: "Yes. You can undo, clear page edits, or delete individual overlays before exporting the final PDF.",
      },
    ],
  }),

  defineTool({
    slug: "add-text-to-pdf",
    category: "editing",
    name: "Add Text to PDF",
    shortName: "Add Text",
    h1: "Free Online Add Text to PDF Tool",
    tagline: "Click anywhere on a PDF page to place formatted text labels and notes",
    description:
      "Interactive visual text placer: click on any PDF page preview, type custom text, adjust font size and color, drag position, and export.",
    fromLabel: "PDF",
    toLabel: "TEXT+",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-violet-50 dark:bg-violet-950/60",
    iconColor: "text-violet-600 dark:text-violet-400",
    badgeText: "Type Anywhere",
    processingMode: "browser-only",
    searchAliases: ["type on pdf", "write text on pdf", "insert text in pdf"],
    seoTitle: "Add Text to PDF Free Online — Type & Place Text on Any PDF",
    seoDescription:
      "Add custom text anywhere on PDF pages online free. Choose font size, bold style, and text color visually with instant browser download.",
    keywords: ["Add text to PDF", "type on PDF online", "write on PDF free"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["edit-pdf", "fill-pdf-forms", "add-page-numbers", "sign-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Render interactive previews of your PDF pages." },
      { title: "Click to type text", detail: "Click anywhere on the page, enter your text, and customize size or color." },
      { title: "Download updated PDF", detail: "Embed crisp vector typography directly into your PDF." },
    ],
    seoSections: [
      {
        heading: "Type Directly Onto Non-Interactive Forms and PDF Handouts",
        paragraphs: [
          "Flat PDF applications, registration slips, and worksheets often lack interactive text boxes. Add Text to PDF lets you click precisely on the dotted lines, type clean Helvetica typography at the exact font size you choose, and export a polished document.",
        ],
        bullets: [
          "Click-to-place positioning with drag adjustment and font size slider.",
          "Supports multi-page placement across any page of your PDF.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is the added text selectable in the exported PDF?",
        answer: "Yes! Text is embedded as genuine vector PDF text via pdf-lib so it stays crisp at any zoom level.",
      },
    ],
  }),

  defineTool({
    slug: "add-images-to-pdf",
    category: "editing",
    name: "Add Images to PDF",
    shortName: "Add Images",
    h1: "Free Online Add Images to PDF Tool",
    tagline: "Insert logos, photos, ID stamps, or graphics onto any PDF page",
    description:
      "Upload JPG or PNG images, click and position them accurately on any PDF page preview with adjustable width and opacity, and export losslessly.",
    fromLabel: "PDF+IMG",
    toLabel: "PDF",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF file (.pdf) + overlay image",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-purple-50 dark:bg-purple-950/60",
    iconColor: "text-purple-600 dark:text-purple-400",
    badgeText: "Logo & Stamp",
    processingMode: "browser-only",
    searchAliases: ["insert image in pdf", "add logo to pdf", "paste photo into pdf"],
    seoTitle: "Add Images to PDF Free Online — Insert Logos & Photos Into PDF",
    seoDescription:
      "Place JPG or PNG images, company logos, and stamps onto any PDF page online free inside your browser with live visual preview.",
    keywords: ["Add images to PDF", "insert photo in PDF", "add logo to PDF online"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["edit-pdf", "sign-pdf", "add-watermark", "image-to-pdf"],
    steps: [
      { title: "Open your PDF", detail: "Upload the target PDF document to view its pages." },
      { title: "Upload & place your image", detail: "Choose a PNG or JPG image, click on the page, and adjust its scale." },
      { title: "Download updated PDF", detail: "Save the modified PDF with crisp embedded images." },
    ],
    seoSections: [
      {
        heading: "Stamp Logos, Headshots, and Supporting Figures Onto Any PDF",
        paragraphs: [
          "Need to drop a company seal onto a letterhead, attach a passport headshot to a flat PDF form, or insert a product photo into a brochure? Add Images to PDF embeds transparent PNGs and crisp JPEGs cleanly at your chosen page coordinates.",
        ],
        bullets: [
          "Supports transparent PNG logos and high-resolution JPG images.",
          "Live visual preview lets you place and resize overlays accurately.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Add Images to PDF preserve PNG transparency?",
        answer: "Yes. Transparent PNGs keep their alpha channel cleanly over existing PDF content.",
      },
    ],
  }),

  defineTool({
    slug: "add-page-numbers",
    category: "editing",
    name: "Add Page Numbers",
    shortName: "Page Numbers",
    h1: "Free Online Add Page Numbers to PDF Tool",
    tagline: "Stamp clean page numbers across every PDF page with custom positions and formats",
    description:
      "Add '1', '1 / 10', or 'Page 1 of 10' footers or headers in any of 6 alignments, skip cover pages, choose starting numbers, and export cleanly.",
    fromLabel: "PDF",
    toLabel: "1, 2, 3",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    badgeText: "Bates & Page #",
    processingMode: "browser-only",
    searchAliases: ["number pdf pages", "bates numbering pdf", "footer page numbers pdf"],
    seoTitle: "Add Page Numbers to PDF Free Online — Custom Headers & Footers",
    seoDescription:
      "Insert customizable page numbers into PDF files online free. Pick position, number format, start page, and skip cover page in your browser.",
    keywords: ["Add page numbers to PDF", "number PDF pages online", "PDF pagination tool"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["merge-pdf", "add-watermark", "organize-pdf", "edit-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Select a merged packet, thesis, or contract PDF." },
      { title: "Configure number style", detail: "Choose format (1, 1/N, Page 1 of N), corner/center position, font size, and whether to skip page 1." },
      { title: "Apply & download", detail: "Stamp vector page numbers across your document in seconds." },
    ],
    seoSections: [
      {
        heading: "Keep Merged Legal Packets, Theses, and Manuals Consistently Numbered",
        paragraphs: [
          "After combining multiple reports with Merge PDF, page numbers from different source documents often clash or go missing entirely. Add Page Numbers stamps clean vector headers or footers consistently across every page—including an option to skip the cover page.",
        ],
        bullets: [
          "6 placement zones (Top/Bottom × Left/Center/Right).",
          "Formats: '1', '1 / N', or 'Page 1 of N' with custom starting number.",
          "Option to skip the title/cover page cleanly.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I skip numbering on the cover page?",
        answer: "Yes. Enable Skip First Page (Cover) so numbering begins neatly on page 2.",
      },
    ],
  }),

  defineTool({
    slug: "add-watermark",
    category: "editing",
    name: "Add Watermarks",
    shortName: "Watermark PDF",
    h1: "Free Online Add Watermark to PDF Tool",
    tagline: "Protect drafts with diagonal, centered, or tiled text & image watermarks",
    description:
      "Stamp custom text watermarks ('CONFIDENTIAL', 'DRAFT', company name) or logo watermarks with adjustable opacity, rotation, color, and tiling.",
    fromLabel: "PDF",
    toLabel: "STAMPED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-fuchsia-50 dark:bg-fuchsia-950/60",
    iconColor: "text-fuchsia-600 dark:text-fuchsia-400",
    badgeText: "Custom Opacity",
    processingMode: "browser-only",
    searchAliases: ["watermark pdf", "stamp confidential on pdf", "draft stamp pdf"],
    seoTitle: "Add Watermark to PDF Free Online — Text & Tiled PDF Stamps",
    seoDescription:
      "Add customizable text or tiled watermarks to PDF pages online free. Adjust angle, font size, color, and opacity privately in your browser.",
    keywords: ["Add watermark to PDF", "watermark PDF free", "stamp confidential PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["protect-pdf", "add-page-numbers", "sign-pdf", "edit-pdf"],
    steps: [
      { title: "Select your PDF", detail: "Upload the draft, pitch deck, or proof document." },
      { title: "Customize watermark style", detail: "Enter watermark text (e.g., CONFIDENTIAL), set angle, opacity, color, or tiled grid mode." },
      { title: "Download watermarked PDF", detail: "Apply cleanly across all or selected pages in one click." },
    ],
    seoSections: [
      {
        heading: "Mark Drafts, Proofs, and Proprietary Documents Clearly",
        paragraphs: [
          "Before sending pre-release proposals, sample portfolios, or internal financial drafts outside your team, stamping a semi-transparent diagonal watermark clearly signals document status without obscuring readability.",
        ],
        bullets: [
          "Single centered diagonal stamp or repeating multi-row tiled grid.",
          "Fine opacity slider (10%–90%), color picker, and rotation angle.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I adjust watermark transparency so underlying text remains readable?",
        answer: "Yes. Set opacity between 15% and 35% for subtle readable background stamps.",
      },
    ],
  }),

  defineTool({
    slug: "annotate-pdf",
    category: "editing",
    name: "Annotate PDF",
    shortName: "Annotate PDF",
    h1: "Free Online Annotate PDF Tool",
    tagline: "Highlight text, draw markups, add review comments, and mark PDFs in browser",
    description:
      "Interactive document markup workspace combining highlighter bands, sticky comment callouts, freehand pens, shapes, and text notes.",
    fromLabel: "PDF",
    toLabel: "MARKUP",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-yellow-50 dark:bg-yellow-950/60",
    iconColor: "text-yellow-700 dark:text-yellow-400",
    badgeText: "Markup Studio",
    processingMode: "browser-only",
    searchAliases: ["markup pdf", "comment on pdf", "review pdf online"],
    seoTitle: "Annotate PDF Online Free — Highlight, Comment & Markup PDFs",
    seoDescription:
      "Annotate PDF documents online free with highlights, sticky review comments, shapes, and freehand strokes inside your browser.",
    keywords: ["Annotate PDF", "markup PDF online", "comment on PDF free"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["highlight-pdf", "draw-on-pdf", "edit-pdf", "add-text-to-pdf"],
    steps: [
      { title: "Load your PDF", detail: "Open any document for review in the interactive markup canvas." },
      { title: "Add highlights, notes & markups", detail: "Switch seamlessly between Highlighter, Comment Box, Pen, Shapes, and Text." },
      { title: "Export annotated PDF", detail: "Download the marked-up PDF to share feedback clearly." },
    ],
    seoSections: [
      {
        heading: "Review Papers, Contracts, and Design Proofs Without Heavy Desktop Apps",
        paragraphs: [
          "Students studying research papers and reviewers marking up client contracts need quick highlights, margin comments, and circled callouts. Annotate PDF turns any browser tab into a fast markup desk.",
        ],
        bullets: [
          "Combined Highlighter, Sticky Note text boxes, Freehand Pen, and Shapes.",
          "Zero uploads: private drafts stay strictly inside your browser.",
        ],
      },
    ],
    faqs: [
      {
        question: "Will recipients see my annotations in standard PDF viewers?",
        answer: "Yes. Highlights, comment text, and strokes are baked directly into the exported PDF pages.",
      },
    ],
  }),

  defineTool({
    slug: "highlight-pdf",
    category: "editing",
    name: "Highlight PDF",
    shortName: "Highlight PDF",
    h1: "Free Online Highlight PDF Tool",
    tagline: "Drag translucent yellow, green, pink, or blue highlights over PDF passages",
    description:
      "Fast focused PDF highlighter: select vibrant translucent highlighter colors, drag smooth highlight bands over key lines, and download your highlighted PDF.",
    fromLabel: "PDF",
    toLabel: "MARKED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-yellow-50 dark:bg-yellow-950/60",
    iconColor: "text-yellow-600 dark:text-yellow-400",
    badgeText: "Color Presets",
    processingMode: "browser-only",
    searchAliases: ["highlight text in pdf", "pdf highlighter online"],
    seoTitle: "Highlight PDF Free Online — Mark Key Sections in Any PDF",
    seoDescription:
      "Highlight important passages in PDF documents online free using translucent yellow, green, pink, or blue highlighter bands in your browser.",
    keywords: ["Highlight PDF", "PDF highlighter online", "highlight PDF free"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["annotate-pdf", "draw-on-pdf", "edit-pdf", "pdf-to-notes"],
    steps: [
      { title: "Open your PDF", detail: "Load a textbook chapter, legal agreement, or study article." },
      { title: "Drag highlight bands", detail: "Pick yellow, green, cyan, or pink and drag over important sentences." },
      { title: "Save highlighted PDF", detail: "Export a clean PDF preserving crisp readable text underneath." },
    ],
    seoSections: [
      {
        heading: "Study Faster and Spotlight Clauses in Seconds",
        paragraphs: [
          "Highlight PDF applies true semi-transparent PDF color overlays so underlying typography stays razor-sharp instead of turning opaque.",
        ],
        bullets: [
          "Four classic study highlighter colors with crisp opacity.",
          "Works smoothly with mouse, trackpad, or touch screen.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does highlighting cover up the underlying text?",
        answer: "No. Highlights render with translucent alpha opacity so the text underneath remains completely readable.",
      },
    ],
  }),

  defineTool({
    slug: "draw-on-pdf",
    category: "editing",
    name: "Draw on PDF",
    shortName: "Draw on PDF",
    h1: "Free Online Draw on PDF Tool",
    tagline: "Sketch freehand ink strokes, arrows, and markups onto PDF pages",
    description:
      "Draw smoothly with mouse, stylus, or finger directly on PDF pages using adjustable ink colors and stroke widths, then export crisp vector paths.",
    fromLabel: "PDF",
    toLabel: "INKED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-pink-50 dark:bg-pink-950/60",
    iconColor: "text-pink-600 dark:text-pink-400",
    badgeText: "Pen & Stylus",
    processingMode: "browser-only",
    searchAliases: ["sketch on pdf", "freehand draw pdf", "write on pdf with stylus"],
    seoTitle: "Draw on PDF Free Online — Sketch & Write Ink on PDF Pages",
    seoDescription:
      "Draw freehand diagrams, underlines, circles, and ink notes on PDF files online free with mouse, touch, or stylus support.",
    keywords: ["Draw on PDF", "sketch on PDF online", "freehand PDF pen"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["annotate-pdf", "sign-pdf", "edit-pdf", "highlight-pdf"],
    steps: [
      { title: "Upload your PDF", detail: "Render your document onto the interactive drawing stage." },
      { title: "Pick pen color & thickness", detail: "Draw circles, underlines, arrows, or handwritten equations smoothly." },
      { title: "Save inked PDF", detail: "Bake vector stroke paths cleanly into the downloaded PDF." },
    ],
    seoSections: [
      {
        heading: "Natural Pen & Touch Sketching Directly Inside Your Browser",
        paragraphs: [
          "Whether grading student homework on a tablet or circling architectural blueprint changes on a laptop, Draw on PDF captures pointer and touch strokes cleanly and converts them into smooth PDF vector paths.",
        ],
        bullets: [
          "Customizable stroke thickness and ink palette.",
          "Supports Undo and per-page clearing before saving.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Draw on PDF work on touchscreens and tablets?",
        answer: "Yes. Pointer Events support mouse, finger touch, and stylus input smoothly.",
      },
    ],
  }),

  defineTool({
    slug: "fill-pdf-forms",
    category: "editing",
    name: "Fill PDF Forms",
    shortName: "Fill Forms",
    h1: "Free Online Fill PDF Forms Tool",
    tagline: "Fill interactive AcroForm fields or type directly onto flat PDF forms",
    description:
      "Automatically detects fillable PDF text fields, checkboxes, radio groups, and dropdowns—plus click-to-type mode for flat forms and optional flattening.",
    fromLabel: "FORM",
    toLabel: "FILLED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF forms (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-violet-50 dark:bg-violet-950/60",
    iconColor: "text-violet-600 dark:text-violet-400",
    badgeText: "AcroForm + Flat",
    processingMode: "browser-only",
    searchAliases: ["fillable pdf editor", "fill out pdf form", "flatten pdf form"],
    seoTitle: "Fill PDF Forms Online Free — Interactive AcroForm & Flat Form Filler",
    seoDescription:
      "Fill interactive PDF forms (text inputs, checkboxes, dropdowns, radio buttons) or flat PDF forms online free and optionally flatten fields.",
    keywords: ["Fill PDF forms", "fillable PDF online", "fill out PDF form free"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["sign-pdf", "add-text-to-pdf", "protect-pdf", "edit-pdf"],
    steps: [
      { title: "Upload your PDF form", detail: "Our engine automatically scans for interactive AcroForm fields." },
      { title: "Fill detected fields or type on page", detail: "Complete text boxes, checkboxes, and dropdowns—or click flat lines to type directly." },
      { title: "Download & optionally flatten", detail: "Export a clean filled PDF (flattened so values cannot accidentally shift)." },
    ],
    seoSections: [
      {
        heading: "Handle Both Interactive AcroForms and Flat Printable PDF Forms",
        paragraphs: [
          "Government agencies and HR departments distribute two kinds of forms: interactive AcroForms with clickable fields and static flat PDFs exported from print layouts. Fill PDF Forms inspects your document with pdf-lib's form parser to expose every real text input, checkbox, radio group, and dropdown—and seamlessly offers click-to-type placement if the PDF has no embedded form fields.",
        ],
        bullets: [
          "Reads native PDFTextField, PDFCheckBox, PDFRadioGroup, and PDFDropdown fields.",
          "Optional Flatten Form checkbox locks entries cleanly into page content.",
          "100% browser privacy for sensitive tax, visa, and onboarding forms.",
        ],
      },
    ],
    faqs: [
      {
        question: "What does Flatten Form Fields do?",
        answer: "Flattening converts editable form inputs into permanent page graphics so recipients cannot alter your answers.",
      },
      {
        question: "What if my PDF has no fillable fields?",
        answer: "You can immediately switch to Click-to-Type mode on the visual page preview to type answers onto any blank line.",
      },
    ],
  }),
];
