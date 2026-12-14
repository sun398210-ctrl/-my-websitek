import React from "react";
import { HomePageClient, type SerializedHomePost } from "@/components/HomePageClient";
import { readStore } from "@/lib/db/store";
import {
  buildFaqSchema,
  buildPageMetadata,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: "PDF-Converter7 — Free PDF Converter, Editor & Tools",
  description:
    "Convert PDF to Word, Excel, PowerPoint, JPG, PNG, merge, split, compress, edit, sign, OCR, and protect PDFs cleanly inside your browser with zero watermarks.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "PDF Converter",
    "PDF-Converter7",
    "PDF to Word",
    "Merge PDF",
    "Compress PDF",
    "Word to PDF",
    "Edit PDF Online",
    "PDF to Excel",
    "Split PDF",
    "OCR PDF",
    "Sign PDF Online",
    "Protect PDF",
    "PDF Translator",
  ],
});

const HOME_FAQS = [
  {
    question: "Are my PDFs uploaded to external servers on PDF-Converter7?",
    answer:
      "Core conversion, organization, editing, compression, OCR, password protection, signing, and redaction execute locally inside your browser memory (RAM) via WebAssembly and JavaScript. Optional Cloud LLM or server translation modes clearly inform you before sending extracted text to the AI endpoint.",
  },
  {
    question: "Is PDF-Converter7 completely free without watermarks?",
    answer:
      "Yes. All core browser-based tools are unlimited and free (up to 25 MB per file locally, up to 50 Cloud AI assists/day) with zero forced watermarks, zero registration walls, and direct downloads.",
  },
  {
    question: "How does PDF to Word keep headings and spacing editable?",
    answer:
      "Our browser engine inspects X/Y text coordinates, detects paragraphs, bullet markers, and heading font sizes relative to body copy, and constructs genuine OpenXML .docx files compatible with Microsoft Word and Google Docs.",
  },
  {
    question: "Can I edit text or extract tables from scanned image PDFs?",
    answer:
      "Yes. First run flat scanned documents through OCR PDF (powered by Tesseract WebAssembly) to embed selectable text, then export seamlessly to Word, Excel, Plain Text, or Translation.",
  },
  {
    question: "Can Unlock PDF bypass forgotten passwords?",
    answer:
      "No. To protect privacy and legal compliance, Unlock PDF only decrypts files when you confirm legal authorization and supply the valid open or owner password.",
  },
  {
    question: "Does PDF-Converter7 work on iPhone, Android, Mac, Windows, and Linux?",
    answer:
      "Yes. Because processing uses standard browser APIs, HTML5 Canvas, and WebAssembly, tools run cleanly across Chrome, Safari, Firefox, and Edge on desktops, tablets, and phones.",
  },
];

export default async function HomePage() {
  const store = await readStore();
  const nowIso = new Date().toISOString().slice(0, 10);
  const publishedPosts: SerializedHomePost[] = store.posts
    .filter(
      (p) =>
        p.status === "published" ||
        (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso)
    )
    .slice(0, 6)
    .map((p) => ({
      slug: p.slug,
      category: p.category,
      readTime: p.readTime,
      shortTitle: p.shortTitle,
      title: p.title,
      excerpt: p.excerpt,
      relatedToolSlug: p.relatedToolSlug,
      relatedToolName: p.relatedToolName,
    }));

  const webAppSchema = buildWebApplicationSchema({
    name: `${SITE_NAME} Online PDF Suite`,
    description:
      "Complete browser-based PDF platform featuring 44 conversion, organization, compression, editing, security, OCR, and AI document utilities.",
    path: "/",
    featureList: [
      "PDF to Word, Excel, PowerPoint, JPG, PNG & Text",
      "Word, Excel, PowerPoint & Image to PDF",
      "Merge, Split, Extract, Delete, Reorder, Rotate & Duplicate PDF",
      "Compress PDF & Batch PDF Compression",
      "Edit PDF Online, Add Text/Images, Page Numbers, Watermarks & Forms",
      "Protect PDF, Unlock Authorized PDF, Sign PDF & Irreversible Redaction",
      "OCR PDF, AI PDF Summarizer, Chat With PDF & PDF Translator",
    ],
  });

  const faqSchema = buildFaqSchema(HOME_FAQS);

  return (
    <div className="bg-white dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HomePageClient publishedPosts={publishedPosts} />
    </div>
  );
}
