import React from "react";
import { HomePageClient, type SerializedHomePost } from "@/components/HomePageClient";
import { readStore } from "@/lib/db/store";
import {
  buildPageMetadata,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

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
      `Complete browser-based PDF platform featuring ${TOOLS.length} conversion, organization, compression, editing, security, OCR, and AI document utilities.`,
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

  return (
    <div className="bg-white dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <HomePageClient publishedPosts={publishedPosts} />
    </div>
  );
}
