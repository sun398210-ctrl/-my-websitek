import type { ToolDefinition } from "../tools-types";
import { defineTool } from "./helpers";

export const SECURITY_TOOLS: ToolDefinition[] = [
  defineTool({
    slug: "unlock-pdf",
    category: "security",
    name: "Unlock PDF",
    shortName: "Unlock PDF",
    h1: "Free Online Unlock PDF Tool (Authorized Files)",
    tagline: "Remove password protection from PDFs you own or have legal authorization to decrypt",
    description:
      "Decrypt password-protected PDFs locally inside your browser once you confirm legal ownership/authorization and enter the valid password.",
    fromLabel: "LOCKED",
    toLabel: "UNLOCKED",
    accept: ".pdf,application/pdf",
    acceptLabel: "Password-protected PDF (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-rose-50 dark:bg-rose-950/60",
    iconColor: "text-rose-600 dark:text-rose-400",
    badgeText: "Authorized Only",
    processingMode: "browser-only",
    searchAliases: ["remove pdf password", "decrypt pdf", "unprotect pdf", "unlock bank statement pdf"],
    seoTitle: "Unlock PDF Free — Remove Known Password Locally",
    seoDescription:
      "Remove password protection from authorized PDFs and bank statements locally using QPDF WebAssembly. Your file and password never leave your device.",
    keywords: ["Unlock PDF", "unlock PDF online free with password", "remove PDF password locally", "decrypt bank statement PDF"],
    sampleIds: [],
    relatedSlugs: ["protect-pdf", "sign-pdf", "redact-pdf", "merge-pdf"],
    steps: [
      { title: "Upload your secured PDF", detail: "Select the password-protected PDF file you own or are authorized to modify." },
      { title: "Confirm authorization & enter password", detail: "Check the legal authorization box and supply the document's valid password." },
      { title: "Download unlocked PDF", detail: "QPDF WebAssembly removes encryption losslessly inside your browser." },
    ],
    seoSections: [
      {
        heading: "Authorized PDF Decryption Without Uploading Sensitive Records",
        paragraphs: [
          "Banks, payroll providers, and insurance portals frequently lock monthly PDF statements with your birthday or account number so files stay unreadable if intercepted—which becomes inconvenient when archiving records or merging statements for tax filing.",
          "PDF-Converter7 removes encryption strictly when you have legal authorization and provide the valid password (or remove owner print/copy restrictions you hold rights to clear). Using QPDF compiled to WebAssembly, decryption runs entirely inside your browser tab so neither your file nor your password ever crosses the network.",
        ],
        bullets: [
          "Powered by QPDF WebAssembly for lossless decryption of RC4 and AES-protected PDFs.",
          "Requires explicit legal authorization confirmation; does not crack unknown passwords.",
          "Zero server transmission of passwords or confidential bank statements.",
        ],
      },
      {
        heading: "Removing User Open Passwords vs. Owner Permission Restrictions",
        paragraphs: [
          "PDF security operates through two distinct mechanisms defined in the ISO 32000 standard: an open (user) password that scrambles content streams until typed at load time, and an owner password that permits viewing while blocking printing, annotation, or clipboard copying.",
          "Financial institutions frequently distribute statements with an open password derived from your tax identifier or postal code so attachments stay protected inside email inboxes. Once downloaded into an encrypted vault or accounting folder, repeated password prompts interrupt automated bookkeeping and merging workflows. When you hold full legal rights to that document, running authorized decryption outputs a clean unencrypted stream while preserving embedded vector graphics, crisp tables, and clickable bookmarks.",
          "Authorized lossless QPDF decryption comes with no paid threshold, as PDF-Converter7 supplies its entire security and editing catalog free.",
        ],
        bullets: [
          "Eliminates repetitive passphrase prompts when combining multi-month utility bills or brokerage statements.",
          "Preserves searchable Unicode text layers, digital page geometry, and form layouts without rasterization.",
          "Clears owner print or extract locks only after you confirm lawful authority to modify the file.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can Unlock PDF crack an unknown password?",
        answer: "No. Modern PDF encryption (AES-128/AES-256) cannot and should not be bypassed without authorization. You must enter the valid password for files you own or have permission to unlock.",
      },
      {
        question: "Is my PDF password sent to any server?",
        answer: "Never. Decryption runs 100% locally in your browser via WebAssembly.",
      },
      {
        question: "Why do some unlocked PDFs still disallow form edits in Adobe Reader?",
        answer: "Dynamic XFA lifecycle forms or hardware certificate-signed government filings use structural signatures outside standard RC4/AES stream locks. Removing encryption clears standard password locks while leaving cryptographic audit seals intact.",
      },
      {
        question: "Will unlocking alter fonts or shrink image resolution?",
        answer: "No. QPDF writes clean decrypted object streams byte-for-byte without re-encoding images, changing margins, or substituting typefaces.",
      },
    ],
  }),

  defineTool({
    slug: "protect-pdf",
    category: "security",
    name: "Protect PDF",
    shortName: "Protect PDF",
    h1: "Free Online Password Protect PDF Tool",
    tagline: "Encrypt confidential PDFs with password protection and permission controls",
    description:
      "Add real QPDF WASM AES-256 PDF password encryption (user open password, optional owner password, print/copy/edit restrictions) locally inside your browser.",
    fromLabel: "PDF",
    toLabel: "LOCKED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-rose-50 dark:bg-rose-950/60",
    iconColor: "text-rose-600 dark:text-rose-400",
    badgeText: "QPDF AES-256",
    popular: true,
    processingMode: "browser-only",
    searchAliases: ["password protect pdf", "encrypt pdf", "lock pdf with password", "aes 256 pdf encryption"],
    seoTitle: "Protect PDF Free — AES-256 Password Encrypt Locally",
    seoDescription:
      "Password protect PDF files with QPDF WASM AES-256 encryption and print/copy restrictions. Encrypt contracts privately in browser—zero password upload.",
    keywords: ["Protect PDF", "password protect PDF free AES 256", "encrypt PDF online locally", "lock PDF no upload"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["unlock-pdf", "redact-pdf", "sign-pdf", "add-watermark"],
    steps: [
      { title: "Select your PDF document", detail: "Drop a confidential invoice, contract, or HR record." },
      { title: "Set password & permissions", detail: "Enter an open password and configure printing, copying, and editing permissions." },
      { title: "Download encrypted PDF", detail: "Encrypt locally using QPDF WASM AES-256 PDF encryption." },
    ],
    seoSections: [
      {
        heading: "Real Browser-Side PDF Encryption With Zero Password Leakage",
        paragraphs: [
          "Uploading an unencrypted tax return or medical record to an unknown cloud server just to put a password on it defeats the purpose of security. PDF-Converter7 encrypts your PDF right inside browser memory so both the plain document and your secret password never leave your device.",
        ],
        bullets: [
          "QPDF WASM AES-256 PDF encryption compatible with Adobe Acrobat, Chrome, Edge, and macOS Preview (with automatic RC4 128-bit fallback if WASM is restricted).",
          "Granular owner permissions to restrict printing, copying text, or modifying pages.",
          "Instant testing reminder: verify your password before sharing.",
        ],
      },
      {
        heading: "Best Practices for Choosing Strong Document Passwords",
        paragraphs: [
          "Sending HR contracts, passport scans, or quarterly board packets over standard email exposes unencrypted attachments across transit relays and shared inbox folders. Locking those files with AES-256 encryption adds a portable security layer that travels with the PDF everywhere it is forwarded or archived.",
          "Avoid short dictionary words, birthdays, or sequential phone digits that automated guessing scripts test first. Combine at least twelve characters mixing uppercase letters, numerals, and symbols—or use a four-word random passphrase stored inside your password manager—and transmit the unlock code over a separate channel such as SMS or encrypted chat rather than in the same email thread.",
          "Strong local AES-256 encryption and granular permission toggles cost zero dollars on PDF-Converter7, where every feature remains free for all users.",
        ],
        bullets: [
          "Separate User Open Passwords (required just to view pages) from Owner Permissions (governing print and copy rights).",
          "Test the downloaded locked file in a fresh browser tab immediately to confirm your passphrase works cleanly.",
          "Keep an unencrypted master copy inside your private encrypted backup drive in case recipients misplace the key.",
        ],
      },
    ],
    faqs: [
      {
        question: "Will the protected PDF ask for a password in Adobe Acrobat and Chrome?",
        answer: "Yes. Standard PDF encryption prompts for the user password in Chrome, Edge, Firefox, Preview, and Adobe Reader.",
      },
      {
        question: "What if I forget the password I set?",
        answer: "Because encryption happens locally and we never store your file or password, lost passwords cannot be recovered by us. Store your password safely.",
      },
      {
        question: "Should I share the PDF password in the same email as the attachment?",
        answer: "No. Always send the password through a secondary channel such as messaging or voice call so anyone intercepting your email inbox cannot open the attachment.",
      },
    ],
  }),

  defineTool({
    slug: "sign-pdf",
    category: "security",
    name: "Sign PDF Online",
    shortName: "Sign PDF",
    h1: "Free Online Sign PDF Tool",
    tagline: "Draw, type, or upload an electronic signature and place it onto any PDF",
    description:
      "Create smooth handwritten signatures, cursive typed signatures, or uploaded transparent signature stamps, add optional date/name metadata, and export.",
    fromLabel: "PDF",
    toLabel: "SIGNED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    badgeText: "Draw / Type / Upload",
    popular: true,
    featured: true,
    processingMode: "browser-only",
    searchAliases: ["add digital signature", "e-sign pdf", "electronic signature pdf", "sign pdf no signup", "fill and sign pdf free", "sign pdf contract online free", "type or draw signature on pdf", "sign pdf no daily limit"],
    seoTitle: "Sign PDF Online Free — E-Sign With No Signup",
    seoDescription:
      "Sign PDF contracts electronically online free with no account or watermark. Draw, type, or upload a visual signature with date stamp in your browser.",
    keywords: ["Sign PDF Online", "sign PDF free no signup", "electronic signature PDF browser", "e-sign PDF no watermark", "fill and sign PDF contract free", "type or draw signature on PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["fill-pdf-forms", "protect-pdf", "edit-pdf", "add-images-to-pdf"],
    steps: [
      { title: "Upload the document to sign", detail: "Open your contract, agreement, or permission slip." },
      { title: "Create & position signature", detail: "Draw on the pad, type a stylized signature, or upload an image—then click to place on any page." },
      { title: "Download signed PDF", detail: "Embed your signature and optional date stamp cleanly with zero watermarks." },
    ],
    seoSections: [
      {
        heading: "Sign Agreements Without Printing, Signing by Hand, and Scanning",
        paragraphs: [
          "Printing a 10-page rental agreement just to scribble ink on the last page and scan it crookedly wastes paper and degrades document quality. Sign PDF Online lets you draw a crisp ink signature (or type/upload one), optionally attach the signing date, and position it cleanly over the signature line.",
          "Note on compliance: visual electronic signatures are widely used for everyday agreements, offer letters, and consent forms. Where regulated PKCS#7 / X.509 cryptographic hardware certificates are legally mandated, consult a qualified trust service provider.",
        ],
        bullets: [
          "Three signature creation modes: Smooth Draw Pad, Cursive Type, and Image Upload.",
          "Live click-and-drag placement across any page with resize slider.",
          "100% client-side signing—confidential agreements never hit remote servers.",
        ],
      },
      {
        heading: "Positioning Signatures, Initials, and Date Stamps Across Multiple Pages",
        paragraphs: [
          "Employment offer letters, lease renewals, freelancer NDAs, and parental permission slips rarely place every signature block in the exact same spot. After loading your document, jump directly to any page thumbnail, scale your handwritten stroke or transparent PNG scan with the interactive handle, and snap an optional formatted date stamp neatly beside your name.",
          "Keeping a clean vector or transparent-background ink capture eliminates the grey paper rectangle often left behind by flatbed scanners or phone camera snapshots. Because composition executes locally inside browser memory, salaries, client Retainers, and medical authorizations stay private from start to finish.",
          "Drawing, typing, or uploading clean electronic signatures incurs zero monthly fee across PDF-Converter7's completely free online toolkit.",
        ],
        bullets: [
          "Adjust ink color and stroke thickness to match dark-blue or black fountain-pen standards requested by HR teams.",
          "Apply initials or repeated approvals cleanly on final signature blocks without distorting surrounding paragraphs.",
          "Verify alignment in the live page canvas before exporting your flattened final PDF copy.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I draw my signature using a phone screen or trackpad?",
        answer: "Yes. Our signature pad uses Pointer Events for smooth mouse, finger, and Apple Pencil/stylus strokes.",
      },
      {
        question: "What is the difference between a visual e-signature and a cryptographic digital certificate?",
        answer: "This tool embeds a clean visual electronic signature and optional date stamp into the PDF. Cryptographic PKCS#7 certificate signatures require a personal X.509 hardware/cloud certificate.",
      },
      {
        question: "How do I remove a white background behind a scanned paper signature?",
        answer: "Use the Smooth Draw Pad directly on screen or upload a clean transparent PNG scan so ink strokes blend seamlessly over dotted signature lines.",
      },
    ],
  }),

  defineTool({
    slug: "redact-pdf",
    category: "security",
    name: "Redact Sensitive Information",
    shortName: "Redact PDF",
    h1: "Free Online Redact PDF Tool",
    tagline: "Permanently black out and destroy sensitive text regions on PDF pages",
    description:
      "True irreversible PDF redaction: draw blackout boxes over SSNs, bank numbers, or addresses—redacted pages are permanently flattened so underlying text cannot be copied.",
    fromLabel: "PDF",
    toLabel: "REDACTED",
    accept: ".pdf,application/pdf",
    acceptLabel: "PDF files (.pdf)",
    multiple: false,
    minFiles: 1,
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-900 dark:text-slate-100",
    badgeText: "Permanent Burn-In",
    processingMode: "browser-only",
    searchAliases: ["black out text in pdf", "hide ssn in pdf", "sanitize pdf", "permanent pdf redaction", "redact ssn from pdf", "remove sensitive info from pdf", "whiteout vs redact pdf"],
    seoTitle: "Redact PDF Permanently Free — True 216 DPI Blackout",
    seoDescription:
      "Permanently redact SSNs, bank numbers, and private text from PDFs free. Burns 216 DPI blackout images and clears metadata locally—no Acrobat Pro needed.",
    keywords: ["Redact PDF", "redact PDF permanently free", "black out sensitive text PDF", "permanent PDF redaction no upload", "redact SSN from PDF free", "remove sensitive information from PDF"],
    sampleIds: ["quarterly-report"],
    relatedSlugs: ["protect-pdf", "unlock-pdf", "pdf-document-analysis", "edit-pdf"],
    steps: [
      { title: "Load your confidential PDF", detail: "Open the document containing sensitive names, account numbers, or addresses." },
      { title: "Draw redaction boxes", detail: "Drag blackout zones accurately over every sensitive line on any page." },
      { title: "Apply irreversible redaction", detail: "Redacted pages are burned into flat 216 DPI images so hidden text cannot be selected or recovered." },
    ],
    seoSections: [
      {
        heading: "Why Simple Black Rectangles Fail—and How True Redaction Protects You",
        paragraphs: [
          "A dangerous mistake in many editors is drawing a black rectangle shape on top of text. Anyone who drags a cursor across that black box—or opens the PDF in a text extractor—can still copy-paste the secret numbers underneath!",
          "PDF-Converter7 prevents that leak: every page containing redaction boxes is rendered to a high-DPI bitmap with your black boxes burned in and re-embedded cleanly, permanently destroying the underlying character stream on redacted pages while keeping unredacted pages lossless.",
        ],
        bullets: [
          "Irreversibly removes underlying text data on redacted pages.",
          "Strips PDF metadata fields (Title, Author, Creator) upon export.",
          "Runs 100% locally—confidential legal and HR filings never leave your machine.",
        ],
      },
      {
        heading: "Legal, Healthcare, and Compliance Sanitization Checklist",
        paragraphs: [
          "Courts, regulatory agencies, and medical offices enforce strict penalties when private details slip past superficial masking. Sensitive fields frequently hide in places reviewers overlook: invoice headers, footer routing numbers, hidden revision comments, and embedded document properties.",
          "Before sharing redacted discovery packets, bank verifications, or employee transcripts, zoom into each flagged page and inspect bounding boxes with margin padding around curved letters or descenders. Once flattened into a 216 DPI composite bitmap, search queries (Ctrl+F), screen readers, and raw text dump scripts find zero leftover characters under blackened zones, while unredacted pages keep fast lightweight structure.",
          "Permanent raster black-out protection avoids enterprise paywalls altogether—PDF-Converter7 makes every privacy utility on the site freely accessible.",
        ],
        bullets: [
          "Cover Social Security numbers, IBAN codes, tax IDs, and home addresses with generous outer padding.",
          "Double-check the finished download by running a PDF search query for a masked word to verify zero hits remain.",
          "Scrubs identifying author and software metadata headers automatically so hidden file properties do not leak context.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can anyone copy or extract the text behind redaction boxes?",
        answer: "No. Pages with redaction boxes are permanently rasterized with the black boxes flattened into the image, erasing the underlying selectable text.",
      },
      {
        question: "Are unredacted pages also turned into images?",
        answer: "Only pages containing your redaction zones are rasterized so sensitive character streams are destroyed permanently; pages without boxes stay intact.",
      },
      {
        question: "Should I still inspect metadata after redacting?",
        answer: "We automatically clear standard Title, Author, and Creator metadata fields during export, though testing the saved file in a viewer is always smart compliance practice.",
      },
    ],
  }),
];
