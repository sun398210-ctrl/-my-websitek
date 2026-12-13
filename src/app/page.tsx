import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileCheck2,
  HelpCircle,
  Lock,
  Shield,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { HeroDropzone } from "@/components/HeroDropzone";
import { SampleFilesSection } from "@/components/SampleFilesSection";
import { ToolsCatalogSection } from "@/components/ToolsCatalogSection";
import { readStore } from "@/lib/db/store";
import {
  buildFaqSchema,
  buildPageMetadata,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";
import {
  FEATURED_TOOL_SLUGS,
  POPULAR_TOOL_SLUGS,
  TOOLS,
} from "@/lib/tools";
import { ToolIcon } from "@/components/ToolIcon";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: "PDF-Converter7 — Free Online PDF Converter, Editor & AI Tools",
  description:
    "Convert PDF to Word, Excel, PowerPoint, JPG, PNG, merge, split, compress, edit, sign, OCR, protect, and unlock PDFs fast inside your browser with zero watermarks.",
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
      "Yes. All 44 tools are available on the Free tier (5 conversions/day locally, up to 25 MB per file) with zero forced watermarks, zero registration walls, and direct downloads.",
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
  const publishedPosts = store.posts
    .filter(
      (p) =>
        p.status === "published" ||
        (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso)
    )
    .slice(0, 6);

  const popularTools = POPULAR_TOOL_SLUGS.map((slug) =>
    TOOLS.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const featuredTools = FEATURED_TOOL_SLUGS.map((slug) =>
    TOOLS.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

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

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/70 via-white to-slate-50/60 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[760px] rounded-full bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-cyan-400/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-white/90 dark:bg-slate-900/90 px-4 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 shadow-2xs mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              44 Working PDF Tools · Privacy-First Browser Execution · Zero Watermarks
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Every PDF Tool You Need—
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
                {" "}
                Fast, Free &amp; Private
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Convert PDF to Word, Excel, PowerPoint, JPG, or PNG; merge, split,
              compress, edit, sign, redact, protect, and run OCR locally right inside
              your browser tab.
            </p>
          </div>

          <div className="mt-9">
            <HeroDropzone />
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-center">
            {[
              { label: "44 Tools", sub: "100% functional workflows" },
              { label: "Local RAM", sub: "Core files never leave browser" },
              { label: "0 Watermarks", sub: "Clean professional outputs" },
              { label: "Cross-Device", sub: "Desktop, Chromebook & mobile" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 py-3"
              >
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Sample Test Files Strip */}
      <SampleFilesSection />

      {/* 2. POPULAR PDF TOOLS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Most Requested Workflows
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Popular PDF Tools
            </h2>
          </div>
          <Link
            href="#all-tools"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Jump to All {TOOLS.length} Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between mb-3.5">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor} group-hover:scale-105 transition-transform`}
                >
                  <ToolIcon slug={tool.slug} className="w-5 h-5" />
                </div>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  {tool.fromLabel} → {tool.toLabel}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {tool.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                {tool.tagline}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. ALL PDF TOOLS (INTERACTIVE SEARCH + 6 CATEGORY TABS) */}
      <div className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <ToolsCatalogSection />
      </div>

      {/* 4. FEATURED PDF TOOLS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Advanced Capabilities
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Featured Interactive &amp; AI PDF Tools
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Visual multi-page studio editing, Tesseract OCR, signature drawing pads, and
            citation-backed document intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50/80 dark:from-slate-900 dark:to-slate-900/60 p-6 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-xl transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.iconBg} ${tool.iconColor}`}
                  >
                    <ToolIcon slug={tool.slug} className="w-6 h-6" />
                  </div>
                  <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                    {tool.badgeText}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                Launch Workspace
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              How PDF-Converter7 Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Three clean steps from raw document to ready-to-share file without
              installs or account friction.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Upload,
                title: "Select or Drop Your Document",
                text: "Drag PDFs, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), or images into any tool or the homepage smart dropzone.",
              },
              {
                step: "02",
                icon: Cpu,
                title: "Process Directly in Browser RAM",
                text: "Real engines—pdf-lib, PDF.js, Tesseract OCR, QPDF WebAssembly, ExcelJS, and PptxGenJS—transform your pages locally with live progress.",
              },
              {
                step: "03",
                icon: FileCheck2,
                title: "Preview & Download Watermark-Free",
                text: "Verify text previews, page counts, or file savings honestly, then save your clean document or ZIP bundle immediately.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="text-2xl font-black text-slate-200 dark:text-slate-800">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE PDF-CONVERTER7 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Why Choose PDF-Converter7?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Engineered to respect document privacy, output quality, and your time.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Lock,
              title: "No Forced File Uploads",
              desc: "Contracts, IDs, and financial statements stay on your device for all local tools—no waiting in remote upload queues.",
            },
            {
              icon: Zap,
              title: "Honest Byte & Format Accuracy",
              desc: "Smart Size Guard checks output byte sizes during compression, and Excel extraction writes authentic numeric cells rather than plain strings.",
            },
            {
              icon: CheckCircle2,
              title: "44 Genuine Specialized Utilities",
              desc: "Not thin wrapper redirects: dedicated interfaces for interactive AcroForm filling, page thumbnails, canvas drawing, and irreversible raster redaction.",
            },
            {
              icon: Shield,
              title: "Authorized Encryption & QPDF",
              desc: "Password protect PDFs in-browser or decrypt files losslessly with QPDF WebAssembly when you supply the valid authorized password.",
            },
            {
              icon: Sparkles,
              title: "Transparent AI Architecture",
              desc: "Local BM25 Q&A, TF-IDF summarization, and OCR work offline; optional Gemini/OpenAI or Chrome on-device translation stays strictly opt-in.",
            },
            {
              icon: BookOpen,
              title: "Deep Educational Guides",
              desc: "Step-by-step tutorials explain dpi selection, scanned OCR workflows, and formatting safeguards alongside every tool.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. LATEST EDUCATIONAL ARTICLES */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Learn Document Workflows
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Latest Educational Articles
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Read All Articles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post) => (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                      {post.category}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {post.shortTitle || post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                  <Link
                    href={`/${post.relatedToolSlug}`}
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600"
                  >
                    Tool: {post.relatedToolName}
                  </Link>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Read Guide
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <HelpCircle className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Clear answers about client-side privacy, OCR, file caps, and formats.
          </p>
        </div>

        <div className="space-y-4">
          {HOME_FAQS.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-slate-900 dark:text-white">
                <span>{item.question}</span>
                <span className="text-blue-600 dark:text-blue-400 text-xl font-normal group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All Frequently Asked Questions
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 9. PRIVACY AND SECURITY INFORMATION + PLAN CTA */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-bold text-emerald-300">
                <Shield className="w-3.5 h-3.5" />
                Privacy &amp; Data Protection Architecture
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Your Sensitive Documents Stay Under Your Control
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Every core tool—including PDF to Word, Merge, Split, Compress, Sign,
                Protect, Unlock, Redact, and OCR—processes buffers directly in your browser
                tab. No remote file archive exists, magic-byte inspection rejects malformed
                uploads immediately, and optional Cloud AI text translation or summarization
                only runs when you explicitly choose Cloud Mode.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/privacy-policy"
                  className="rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Read Privacy Policy
                </Link>
                <Link
                  href="/data-deletion"
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors"
                >
                  Data Deletion &amp; Retention Info
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-white/5 backdrop-blur p-6 sm:p-7 space-y-4">
              <h3 className="text-lg font-extrabold">Free Plan vs Pro Workspace</h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  Free Plan: All 44 tools, up to 25 MB/file, 5 daily conversions locally
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  Optional Account: Manage preferences, daily plan tier &amp; Pro Demo
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  Zero Ads-Inside-Output &amp; Zero PDF Watermarks
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-500 transition-colors"
                >
                  Compare Plans
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors"
                >
                  Open Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
