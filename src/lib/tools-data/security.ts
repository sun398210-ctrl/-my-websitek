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
    searchAliases: ["remove pdf password", "decrypt pdf", "unprotect pdf"],
    seoTitle: "Unlock PDF Online Free — Remove Password With Authorization",
    seoDescription:
      "Remove password protection from PDF files you own or have legal authorization to access. Fast browser decryption using QPDF WebAssembly.",
    keywords: ["Unlock PDF", "remove PDF password", "decrypt authorized PDF", "unprotect PDF"],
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
    searchAliases: ["password protect pdf", "encrypt pdf", "lock pdf with password"],
    seoTitle: "Protect PDF Online Free — Password Encrypt PDF in Browser",
    seoDescription:
      "Password protect PDF files online free with QPDF WASM AES-256 encryption and print/copy permission controls—100% locally in your browser.",
    keywords: ["Protect PDF", "password protect PDF", "encrypt PDF online", "lock PDF file"],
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
    searchAliases: ["add digital signature", "e-sign pdf", "electronic signature pdf"],
    seoTitle: "Sign PDF Online Free — Draw & Place E-Signatures",
    seoDescription:
      "Sign PDF documents electronically online free. Draw with mouse/touch, type cursive signature, or upload a stamp locally in your browser.",
    keywords: ["Sign PDF Online", "electronic signature PDF", "e-sign PDF free", "add signature to PDF"],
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
    searchAliases: ["black out text in pdf", "hide ssn in pdf", "sanitize pdf"],
    seoTitle: "Redact PDF Free Online — Permanent Data Blackout",
    seoDescription:
      "Permanently redact sensitive data from PDFs online free inside your browser. Irreversibly destroys underlying text bytes on redacted pages.",
    keywords: ["Redact PDF", "redact sensitive information PDF", "permanently black out PDF"],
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
    ],
    faqs: [
      {
        question: "Can anyone copy or extract the text behind redaction boxes?",
        answer: "No. Pages with redaction boxes are permanently rasterized with the black boxes flattened into the image, erasing the underlying selectable text.",
      },
    ],
  }),
];
