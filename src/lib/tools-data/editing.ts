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
    searchAliases: ["pdf editor free", "online pdf editor", "modify pdf online", "whiteout pdf", "edit pdf no signup", "edit pdf text online free", "free pdf editor without adobe acrobat", "edit pdf no hourly limit"],
    seoTitle: "Edit PDF Online Free — No Watermark, No Signup",
    seoDescription:
      "Edit PDFs online free with no account or watermark. Add text, logos, highlights, shapes, whiteout, and drawings with undo/redo inside your browser.",
    keywords: ["Edit PDF Online", "edit PDF online free no watermark", "free PDF editor no signup", "browser PDF editor", "edit PDF without Adobe Acrobat", "edit PDF text online free"],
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
      {
        heading: "Correcting Typos, Updating Dates, and Preparing Print-Ready Edits",
        paragraphs: [
          "Sometimes you only have a finalized PDF export—an event flyer with a changed venue time, a landlord lease listing a prior year, or an invoice missing an updated billing suite—without the original Word or InDesign source file. Rather than rebuilding the layout from scratch, switch smoothly between clean whiteout rectangles to mask outdated digits and crisp overlay text blocks matched to the page scale.",
          "Every element added on the interactive canvas is serialized cleanly through pdf-lib directly inside browser memory, ensuring crisp borders, clean printable vector ink, and zero trial banners or cloud storage uploads of client proposals.",
          "Full visual canvas editing requires zero monthly membership—every markup, conversion, and security instrument on PDF-Converter7 is freely accessible to all.",
        ],
        bullets: [
          "Layer checkboxes, checkmarks, geometric boxes, and callout notes precisely over tabular schedules.",
          "Navigate multi-page packets by thumbnail while retaining separate edits cleanly per page.",
          "Pair with Redact PDF instead of whiteout whenever hiding confidential data rather than cosmetic fixes.",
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
      {
        question: "When should I use Edit PDF whiteout vs. Redact PDF?",
        answer: "Whiteout visually masks cosmetic typos on printed flyers. For confidential IDs or bank numbers where underlying text must be destroyed permanently, always use Redact PDF.",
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
    searchAliases: ["type on pdf", "write text on pdf", "insert text in pdf", "type on non fillable pdf"],
    seoTitle: "Add Text to PDF Free — Type on Non-Fillable Forms",
    seoDescription:
      "Type directly onto any flat or non-fillable PDF page online free. Place crisp vector text, adjust font size and color, and download with no watermark.",
    keywords: ["Add text to PDF", "type on PDF online free", "write on non-fillable PDF", "insert text box PDF"],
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
      {
        heading: "Matching Baseline Alignment and Type Scale on Printable Forms",
        paragraphs: [
          "School field-trip slips, medical intake packets, warranty cards, and municipal permit forms are routinely saved as flat uneditable PDFs. Printing them solely to handwrite your mailing address in tiny boxes looks messy and slows digital submission.",
          "Zoom onto any dotted line or table box, pick a readable point size between 10 pt and 12 pt for compact boxes—or 16 pt+ for banner headers—and drag your typed text block until it sits squarely above the baseline. Standard Helvetica vector typography renders crisply across Mac, Windows, iOS, and commercial office printers without substituting missing third-party fonts.",
          "Typing crisp labels onto agreements and forms incurs no download fee, as PDF-Converter7 provides its entire suite without paid upgrades.",
        ],
        bullets: [
          "Color picker lets you match dark charcoal body copy, crisp black legal print, or blue reviewer notes.",
          "Separate distinct fields cleanly across pages so street addresses, dates, and ZIP digits line up neatly.",
          "Keep private taxpayer details and phone numbers local inside browser memory from start to download.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is the added text selectable in the exported PDF?",
        answer: "Yes! Text is embedded as genuine vector PDF text via pdf-lib so it stays crisp at any zoom level.",
      },
      {
        question: "Can I place text on several different pages before exporting once?",
        answer: "Yes. Switch between pages inside the workspace preview, type each field cleanly, and export one consolidated PDF when finished.",
      },
      {
        question: "Does Add Text to PDF overwrite existing printed lines beneath my text?",
        answer: "No. Text overlays float cleanly atop existing page lines so underlined form slots remain visible beneath your answers.",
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
    searchAliases: ["insert image in pdf", "add logo to pdf", "paste photo into pdf", "transparent png pdf"],
    seoTitle: "Add Images to PDF Free — Stamp Logos, Photos & PNGs",
    seoDescription:
      "Insert company logos, ID photos, or transparent PNG stamps onto any PDF page online free. Resize cleanly keeping aspect ratio—zero server uploads.",
    keywords: ["Add images to PDF", "insert photo in PDF free", "add logo to PDF invoice", "overlay transparent PNG on PDF"],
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
      {
        heading: "Adding Company Letterheads, QR Codes, and Verification Photos",
        paragraphs: [
          "Proposals generated from CRM exports or spreadsheets frequently lack visual branding, product snapshots, or scannable payment QR codes. Rather than re-exporting an entire 20-page packet from desktop publishing software, dropping a high-DPI PNG emblem directly onto the cover header or signature footer upgrades plain documents in seconds.",
          "Similarly, visa checklists, scholarship forms, and contractor onboarding packets often reserve an explicit rectangular box for a digital ID portrait or stamped approval seal. Adjusting overlay opacity and width directly over the interactive page stage keeps aspect ratios undistorted before embedding cleanly into the final PDF.",
          "Placing transparent PNG logos, stamps, or ID scans stays unlocked without pricing tiers anywhere across the free PDF-Converter7 website.",
        ],
        bullets: [
          "Alpha transparency in PNG graphics prevents white sticker boxes from hiding bordered stationery backgrounds.",
          "Maintains underlying vector text clarity on pages where only a localized image stamp is embedded.",
          "All graphic placement executes client-side so unpublished product photos or personal ID portraits never hit external buckets.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Add Images to PDF preserve PNG transparency?",
        answer: "Yes. Transparent PNGs keep their alpha channel cleanly over existing PDF content.",
      },
      {
        question: "Will resizing an image stretch or distort its proportions?",
        answer: "Width scaling preserves natural width-to-height aspect ratios automatically so logos and headshots stay undistorted.",
      },
      {
        question: "Can I insert separate images on different pages?",
        answer: "Yes. Select the target page preview before placing your image overlay so logos, receipts, or appendices land exactly where needed.",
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
    searchAliases: ["number pdf pages", "bates numbering pdf", "footer page numbers pdf", "skip cover page pdf", "insert page x of y pdf", "legal exhibit page numbering"],
    seoTitle: "Add Page Numbers to PDF Free — Skip Cover & X of Y",
    seoDescription:
      "Number PDF pages online free with headers or footers in 6 positions. Choose Page 1 of N, custom start numbers, and skip cover page—100% private.",
    keywords: ["Add page numbers to PDF", "number PDF pages skip cover", "insert Page X of Y PDF", "thesis PDF pagination", "legal exhibit page numbering", "skip cover page PDF"],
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
      {
        heading: "Pagination Guidelines for Theses, Court Bundles, and Reports",
        paragraphs: [
          "Appellate briefs, doctoral dissertations, RFPs, and multi-vendor project manuals assembled from disparate PDF exports frequently suffer from conflicting page counters or unnumbered appendix sheets. Uniform pagination gives readers, arbitrators, and exam graders an unambiguous coordinate when referencing page 14 of 42 during meetings.",
          "Choose bottom-center or bottom-right margins safely inside typical office printer printable bounds so staples and three-hole punches never obscure digits. Using 'Page 1 of N' lets recipients immediately verify that an emailed attachment arrived complete without truncated trailing exhibits.",
          "Custom fonts, positions, and cover-page skipping cost nothing because PDF-Converter7 leaves every layout utility completely free of paywalls.",
        ],
        bullets: [
          "Start numbering from 1 on page 2 after toggling Skip Cover Page, leaving title typography spotless.",
          "Customize starting numbers when issuing companion Volume II volumes that continue sequential numbering.",
          "Renders sharp vector numerals cleanly onto portrait or landscape sheets with zero page rasterization.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I skip numbering on the cover page?",
        answer: "Yes. Enable Skip First Page (Cover) so numbering begins neatly on page 2.",
      },
      {
        question: "Does Add Page Numbers preserve clickable hyperlinks and original text?",
        answer: "Yes. Number labels are stamped onto existing PDF vector streams without flattening typography or breaking searchability.",
      },
      {
        question: "Which position avoids cutting off numbers when printing?",
        answer: "Bottom-Center or Bottom-Right placement keeps digits comfortably outside binding staples and standard printer margin crop zones.",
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
    searchAliases: ["watermark pdf", "stamp confidential on pdf", "draft stamp pdf", "tiled logo watermark pdf"],
    seoTitle: "Add Watermark to PDF Free — Diagonal, Tiled & Logos",
    seoDescription:
      "Stamp custom text (DRAFT, CONFIDENTIAL) or logo watermarks onto PDF pages free. Control angle, opacity, color, and tiling locally—zero uploads.",
    keywords: ["Add watermark to PDF", "watermark PDF online free", "stamp CONFIDENTIAL PDF", "tiled logo watermark PDF"],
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
      {
        heading: "Choosing Tiled vs. Center Watermarks for Client Proofs and Drafts",
        paragraphs: [
          "Architects sharing preliminary floor plans, agencies circulating unpaid mockups, and legal teams reviewing early settlement terms use watermarks to make draft status unmistakable on every printed sheet. Choosing between a bold centered diagonal label and a subtle tiled grid depends on how reviewers inspect the document.",
          "A single 45-degree stamp in muted slate (around 20% opacity) works cleanly over contracts and pitch decks where dense body clauses must remain effortlessly readable. Repeated multi-row tiling deters casual screenshot cropping over visual portfolios, sample certificates, and paid digital worksheets.",
        ],
        bullets: [
          "Pair subtle watermarks with Protect PDF owner restrictions when distributing sensitive investor handouts.",
          "Preview opacity balance so fine table numbers stay legible underneath diagonal stamp lettering.",
          "Apply standard labels like DRAFT, INTERNAL ONLY, SAMPLE, or client-specific recipient tracking names locally.",
        ],
      },
      {
        heading: "Watermark Sizing, Contrast, and Readability Tips",
        paragraphs: [
          "Overly dark opaque watermarks frustrate reviewers trying to read fine print or barcode digits, while ultra-faint marks disappear completely on low-toner office laser printers. Preview one dense text page and one sparse cover page after stamping to confirm balanced legibility across both digital monitors and hard-copy printouts.",
          "Tiled brand stamps, opacity controls, and image watermarks work without trial notices on PDF-Converter7, where every tool is offered free.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I adjust watermark transparency so underlying text remains readable?",
        answer: "Yes. Set opacity between 15% and 35% for subtle readable background stamps.",
      },
      {
        question: "Can I also stamp an image logo watermark onto PDFs?",
        answer: "Yes! Switch between custom text strings and transparent PNG logo marks using the same browser-side watermarking pipeline.",
      },
      {
        question: "Are my confidential drafts uploaded to remote watermarking servers?",
        answer: "No. Everything stamps locally in browser memory via pdf-lib so pre-release concepts stay strictly private.",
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
    searchAliases: ["markup pdf", "comment on pdf", "review pdf online", "sticky notes pdf"],
    seoTitle: "Annotate PDF Online Free — Comments, Arrows & Markup",
    seoDescription:
      "Annotate PDFs free with no signup: highlight clauses, add sticky comments, draw arrows, shapes, and freehand notes locally inside your browser.",
    keywords: ["Annotate PDF", "annotate PDF online free no signup", "add sticky comments PDF", "markup PDF review"],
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
      {
        heading: "Structured Document Review Workflows Without Account Signups",
        paragraphs: [
          "Collaborating across legal counsel, manuscript editors, and engineering supervisors often hits a wall when proprietary desktop markup apps require paid seats or cloud account sign-ins just to circle a figure or add margin feedback. Opening the PDF straight inside Annotate PDF lets any reviewer mark changes visually in seconds.",
          "Combine color-coded highlighter passes for ambiguous clauses, crisp margin comment callouts explaining exact wording swaps, and vector boxes or arrows highlighting mismatched table totals—then send one compact annotated copy straight back via email.",
        ],
        bullets: [
          "Color-code contractor feedback (red pen for urgent fixes, amber sticky callouts for clarification queries).",
          "Inspect multi-page architectural plans, essays, and vendor SOWs smoothly across desktop or tablet.",
          "Undo accidental strokes effortlessly per element prior to writing the final output PDF.",
        ],
      },
      {
        heading: "Best Practices for Clear Multi-Page Review Feedback",
        paragraphs: [
          "Keep sticky comment notes brief and actionable—citing the exact replacement wording rather than vague remarks like fix this. Combine translucent highlights for affected terms with thin directional arrows pointing toward margin notes so clients, editors, and teammates resolve every revision request on the very first review cycle.",
          "Reviewing drafts with sticky notes and visual callouts avoids paid licenses altogether, since PDF-Converter7 keeps all features freely available.",
        ],
      },
    ],
    faqs: [
      {
        question: "Will recipients see my annotations in standard PDF viewers?",
        answer: "Yes. Highlights, comment text, and strokes are baked directly into the exported PDF pages.",
      },
      {
        question: "Do collaborators need special software to open annotated outputs?",
        answer: "No. Exported PDFs display every highlight, callout, shape, and ink note identically across Chrome, Edge, macOS Preview, mobile viewers, and Acrobat.",
      },
      {
        question: "Can I remove or undo an annotation before exporting?",
        answer: "Yes. Use Undo or clear individual overlays on the preview page until your markup looks clean.",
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
    searchAliases: ["highlight text in pdf", "pdf highlighter online", "multi color pdf highlighter"],
    seoTitle: "Highlight PDF Free — Multi-Color Study Highlighter",
    seoDescription:
      "Highlight important lines in PDF textbooks, leases, and scans free using translucent yellow, green, blue, or pink markers privately in your browser.",
    keywords: ["Highlight PDF", "highlight PDF online free", "multi-color PDF highlighter", "highlight scanned PDF"],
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
      {
        heading: "Color-Coding Techniques for Textbooks, Leases, and Briefs",
        paragraphs: [
          "Dedicated highlighting avoids visual toolbar clutter when reading academic journals, appellate rulings, or apartment leases before signing. Applying distinct marker colors assigns instant meaning to skimming passes—such as yellow for core thesis arguments, pink for unfamiliar glossary terms, green for statistical evidence, and blue for due dates or financial obligations.",
          "Unlike sloppy screenshots scribbled over with thick opaque markers, translucent alpha strips keep serif stems and small footnote numerals sharp on both retina screens and grayscale laser printouts.",
        ],
        bullets: [
          "Mark scanned textbooks and searchable vector PDFs identically with clean click-and-drag highlighter bars.",
          "Prepare highlighted study excerpts or team reading packets without installing browser extensions.",
          "Export directly for storage in local folders, LMS portals, or paired conversion to PDF to Notes.",
        ],
      },
      {
        heading: "Avoiding Over-Highlighting During Exam & Legal Prep",
        paragraphs: [
          "Marking entire paragraphs removes visual contrast and slows down later skimming. Aim to highlight only key phrases, numbers, statutory exceptions, and definitions—using one consistent color key throughout the whole document so you can locate critical evidence effortlessly days or weeks after your first reading pass.",
          "Color-coded reading highlights apply without premium gates—every study, edit, and organization utility across PDF-Converter7 stays free for everyone.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does highlighting cover up the underlying text?",
        answer: "No. Highlights render with translucent alpha opacity so the text underneath remains completely readable.",
      },
      {
        question: "Can I highlight scanned image-based PDF pages too?",
        answer: "Yes! Because highlight bands place visually over rendered page coordinates, scanned pages and vector PDFs highlight identically.",
      },
      {
        question: "Will highlighted colors print noticeably on black-and-white printers?",
        answer: "Translucent light yellow prints as a subtle readable shade while preserving sharp black letter contrast underneath.",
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
    searchAliases: ["sketch on pdf", "freehand draw pdf", "write on pdf with stylus", "draw on pdf ipad"],
    seoTitle: "Draw on PDF Free — Pen, Stylus & Finger Ink Markup",
    seoDescription:
      "Draw freehand ink strokes, circles, arrows, and underlines on PDF pages free with mouse, stylus, or finger touch—clean vector paths in browser.",
    keywords: ["Draw on PDF", "draw on PDF online free", "freehand PDF pen tablet", "sketch arrows on PDF"],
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
      {
        heading: "Precision Vector Ink for Teachers, Engineers, and Diagram Reviews",
        paragraphs: [
          "Typed comment paragraphs often struggle to describe spatial feedback—showing an architect exactly which beam needs shifting, circling an algebraic sign mistake on a student worksheet, or sketching arrows between flowchart branches. Freehand digital ink communicates visual intent immediately in half the time.",
          "Because Draw on PDF captures pointer events smoothly across trackpads, mice, and tablet styluses, strokes translate into clean lightweight PDF path commands rather than blurry screen captures—keeping exported technical drawings and graded assignments crisp even when zoomed to 400%.",
        ],
        bullets: [
          "Choose fine pen widths (1–2 px) for math formulas or bold ink strokes for circling map zones and receipts.",
          "Ideal for circling totals on expense PDFs, initialing checkboxes, and grading digital homework packets.",
          "Runs strictly in browser memory with zero remote document retention.",
        ],
      },
      {
        heading: "Tips for Neat Freehand Markup on Desktop and Mobile",
        paragraphs: [
          "Use zoom controls before sketching tiny annotations, technical symbols, or margin initials on dense forms so hand-drawn strokes stay crisp and proportional. On tablets or phones, resting your screen horizontally in landscape mode widens the drawing canvas and makes circling figures or signing quick review callouts noticeably steadier.",
          "Smooth freehand ink sketching and stylus markup include zero checkout screens across PDF-Converter7's completely free online document platform.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Draw on PDF work on touchscreens and tablets?",
        answer: "Yes. Pointer Events support mouse, finger touch, and stylus input smoothly.",
      },
      {
        question: "Can I erase or undo my last ink stroke?",
        answer: "Yes. Click Undo to step backward stroke-by-stroke or clear the active page ink before exporting.",
      },
      {
        question: "Do freehand drawings inflate PDF file size noticeably?",
        answer: "No. Ink paths embed as compact PDF vector strokes, adding only a few kilobytes per sketched page.",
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
    searchAliases: ["fillable pdf editor", "fill out pdf form", "flatten pdf form", "fill pdf form no signup", "fill and sign pdf online free", "fill w-9 pdf online", "fill tax form pdf", "flatten pdf online free"],
    seoTitle: "Fill PDF Forms Free — No Signup, Editable or Flatten",
    seoDescription:
      "Fill interactive AcroForm fields (text, checkboxes, radio, dropdown) or flat PDF forms free locally. Save editable or flattened—zero cloud uploads.",
    keywords: ["Fill PDF forms", "fill PDF form online free no signup", "AcroForm filler browser", "flatten PDF form fields", "fill and sign PDF online free", "fill W-9 tax form PDF locally"],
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
      {
        heading: "Why Flattening Filled PDF Forms Prevents Submission Rejections",
        paragraphs: [
          "Interactive AcroForms frequently behave unpredictably across different operating systems: a completed field might look crisp inside Chrome yet appear blank when an HR portal's automated preview generator opens the unflattened stream on Linux or macOS. Flattening converts every filled textbox, checkbox, and radio selection into standard visual page graphics before you submit.",
          "If a government agency or school distributes a legacy scanned application without interactive field tags at all, Click-to-Type overlay mode ensures you never have to reach for a printer and black ballpoint pen just to complete basic boxes.",
          "Interactive AcroForm fields, checkboxes, and flattened saves run free of charge, reflecting PDF-Converter7's open zero-cost access across all pages.",
        ],
        bullets: [
          "Prevents accidental edits or shifting font metrics inside court, tax, and university portal uploads.",
          "Pair with Sign PDF Online if the finished application also requires an electronic signature and date stamp.",
          "All taxpayer names, Social Security digits, and medical disclosures stay strictly inside local browser memory.",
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
      {
        question: "Can I leave fields editable instead of flattening?",
        answer: "Yes. Uncheck the Flatten Form option before saving if a colleague or supervisor still needs to edit fields afterward.",
      },
      {
        question: "Is it safe to fill tax forms like W-9, HMRC, or CRA PDFs here?",
        answer: "Yes. Form fields and typed entries process strictly inside local browser memory (RAM) with zero server uploads, keeping taxpayer IDs, SSNs, and bank routing numbers private on your device.",
      },
    ],
  }),
];
