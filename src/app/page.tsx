import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Lock,
  Smartphone,
  Zap,
} from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog";
import { HeroDropzone } from "@/components/HeroDropzone";
import { SampleFilesSection } from "@/components/SampleFilesSection";
import { ToolIcon } from "@/components/ToolIcon";
import {
  buildFaqSchema,
  buildPageMetadata,
  buildWebApplicationSchema,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Online PDF Converter — PDF to Word, JPG, Excel & More | PDFMaster",
  description:
    "Free online PDF converter tool: convert PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, PDF to Excel, Compress PDF, Merge PDF & Split PDF right in your browser.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "PDF converter",
    "free online PDF converter",
    "PDF to Word",
    "Word to PDF",
    "JPG to PDF",
    "PDF to JPG",
    "Compress PDF",
    "Merge PDF",
    "Split PDF",
    "PDF to Excel",
  ],
});

const HOMEPAGE_FAQS = [
  {
    question: "Is PDFMaster a completely free online PDF converter?",
    answer:
      "Yes. You can use all PDFMaster converters—including PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, Compress PDF, Merge PDF, Split PDF, and PDF to Excel—free every day without creating an account or paying upfront. An optional $5/month Pro plan removes daily limits for heavy batch workflows.",
  },
  {
    question: "Are my PDF, Word, or image files uploaded to any server?",
    answer:
      "No. Every conversion runs 100% locally inside your web browser using JavaScript, HTML5 Canvas, pdf-lib, and Mozilla PDF.js. Your documents stay inside your device memory and are never uploaded or stored on any remote server.",
  },
  {
    question: "How do I convert PDF to Word without losing formatting?",
    answer:
      "Open our PDF to Word tool, drop your PDF file, and click Convert. PDFMaster reads headings, paragraphs, bold or italic spans, and bullet lists to export a clean, editable OpenXML .docx file compatible with Microsoft Word and Google Docs.",
  },
  {
    question: "Can I convert Word to PDF on my phone or laptop?",
    answer:
      "Yes. Use our Word to PDF converter on Windows, Mac, Android, or iPhone to transform .docx and .txt files into crisp, A4-formatted PDFs with clean typography and zero watermarks.",
  },
  {
    question: "How can I compress a PDF file without losing text quality?",
    answer:
      "Open Compress PDF and choose Recommended, Maximum, or Lossless compression. PDFMaster compares lossless PDF stream compaction with optimized rendering and always selects the smallest valid output while keeping text sharp and readable.",
  },
  {
    question: "How do I merge multiple PDF files into one PDF online?",
    answer:
      "Visit the Merge PDF page, upload two or more PDF files, arrange their order using the Up and Down buttons, and click Merge PDF. Your documents are joined losslessly in seconds.",
  },
  {
    question: "Can I split a PDF or extract only specific pages?",
    answer:
      "Yes! Our Split PDF tool renders clickable page thumbnails so you can visually pick individual pages, enter custom ranges like 1-3, 5, or burst every page into individual PDFs inside a ZIP archive.",
  },
  {
    question: "How do I convert JPG to PDF or PDF to JPG in high quality?",
    answer:
      "Use JPG to PDF to combine JPG, PNG, and WebP photos with A4, Letter, or Fit-to-Image sizing. Use PDF to JPG to export PDF pages as sharp 72, 144, or 216 DPI JPEG images individually or as a ZIP.",
  },
  {
    question: "Does PDFMaster support converting PDF tables to Excel?",
    answer:
      "Yes. Our PDF to Excel converter extracts tabular rows, columns, and numeric cells directly into a native .xlsx Microsoft Excel workbook along with a bonus .csv spreadsheet export.",
  },
  {
    question: "Does PDFMaster add watermarks to converted files?",
    answer:
      "Never. Every Word, Excel, JPG, TXT, and PDF file created with our free online PDF converter is 100% clean and watermark-free.",
  },
];

export default function HomePage() {
  const webAppJsonLd = buildWebApplicationSchema({
    name: "PDFMaster — Free Online PDF Converter",
    description:
      "Free, fast, browser-based PDF converter tools including PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, Compress PDF, Merge PDF, Split PDF, PDF to Excel, and PDF to Text.",
    path: "/",
    featureList: [
      "PDF to Word (.docx) Converter",
      "Word to PDF Converter",
      "JPG to PDF Converter",
      "PDF to JPG High-DPI Converter",
      "Compress PDF Optimizer",
      "Merge PDF Lossless Combiner",
      "Split PDF Page Extractor",
      "PDF to Excel (.xlsx & .csv) Converter",
      "PDF to Text Extractor",
    ],
  });

  const faqJsonLd = buildFaqSchema(HOMEPAGE_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
            100% Browser-Based · No Signup Required · Files Stay Private
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Free Online <span className="text-blue-600">PDF Converter</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
            Convert PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, PDF to
            Excel, compress, merge, and split PDFs in seconds—100% privately
            inside your browser.
          </p>

          <HeroDropzone />

          {/* Quick Trust Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Free daily conversions, zero signup
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Zero server uploads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Works on desktop &amp; mobile
            </span>
          </div>
        </div>
      </section>

      {/* Grid of All PDF Tools */}
      <section
        id="tools"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            All-in-One Online PDF Converter Tools
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Choose any tool below—PDF to Word, Word to PDF, JPG to PDF, PDF to
            JPG, Compress PDF, Merge PDF, Split PDF, or PDF to Excel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-400 hover:shadow-[0_12px_30px_-10px_rgba(26,115,232,0.2)] hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor} group-hover:scale-105 transition-transform`}
                  >
                    <ToolIcon slug={tool.slug} className="w-6 h-6" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                    {tool.fromLabel} → {tool.toLabel}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tool.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                <span>Open {tool.shortName}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why PDFMaster Strip */}
      <section className="border-y border-slate-200/80 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Why Use PDFMaster Free PDF Converter?
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Lock,
                title: "100% Local Privacy",
                desc: "Your PDF, Word, Excel, and JPG files are processed right inside your browser—nothing is ever uploaded to any server.",
              },
              {
                icon: Zap,
                title: "Instant Conversion Speed",
                desc: "Powered by pdf-lib and Mozilla PDF.js for near-instant merging, splitting, rendering, and spreadsheet extraction.",
              },
              {
                icon: Smartphone,
                title: "Mobile & Desktop Friendly",
                desc: "Responsive drag-and-drop and tap-friendly controls work smoothly on iOS, Android, tablets, and laptops.",
              },
              {
                icon: Cpu,
                title: "Zero Watermarks",
                desc: "Every converted Word, Excel, JPG, TXT, and PDF output stays completely clean with zero branding overlays.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sample Files Section */}
      <SampleFilesSection />

      {/* 300+ Words SEO Friendly Content Section */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Your Complete Free Online PDF Converter Suite
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600">
            Managing digital documents should never require installing bloated
            desktop software or uploading confidential files to unknown cloud
            servers. PDFMaster is a fast, privacy-first{" "}
            <strong>free online PDF converter</strong> built to run completely
            inside your modern web browser. Whether you are a student turning in
            assignments, a job seeker polishing a resume, or an accountant
            organizing financial statements, every tool you need is available in
            one clean workspace.
          </p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-2">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Convert PDF to Word, Word to PDF &amp; PDF to Excel
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Need to revise text in a locked handout or contract? Our{" "}
                <Link
                  href="/pdf-to-word"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  PDF to Word
                </Link>{" "}
                converter transforms static PDFs into editable Microsoft Word
                (.docx) documents while keeping headings, paragraphs, and lists
                organized. Once you finish editing, switch to{" "}
                <Link
                  href="/word-to-pdf"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Word to PDF
                </Link>{" "}
                to lock in print-ready A4 formatting. Working with invoices or
                financial tables? Use{" "}
                <Link
                  href="/pdf-to-excel"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  PDF to Excel
                </Link>{" "}
                to pull structured rows and numeric columns directly into a
                native .xlsx spreadsheet or CSV file.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Convert JPG to PDF &amp; PDF to JPG in High Quality
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Most scholarship, visa, and job application portals require PDF
                uploads instead of separate camera photos. With our{" "}
                <Link
                  href="/jpg-to-pdf"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  JPG to PDF
                </Link>{" "}
                tool, you can combine JPG, PNG, and WebP images into a single
                multi-page PDF with A4, Letter, or Fit-to-Image sizing. Going
                the other direction,{" "}
                <Link
                  href="/pdf-to-jpg"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  PDF to JPG
                </Link>{" "}
                renders every page at 72, 144, or 216 DPI onto clean white
                backgrounds—ready to share on WhatsApp, Instagram, or slide
                decks.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Compress PDF, Merge PDF &amp; Split PDF Effortlessly
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Hit an upload limit on email or a web form? Run your file
                through{" "}
                <Link
                  href="/compress-pdf"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Compress PDF
                </Link>{" "}
                using Recommended, Maximum, or Lossless optimization to shrink
                bulky files without blurry text. Combine cover letters, resumes,
                and certificates losslessly using{" "}
                <Link
                  href="/merge-pdf"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Merge PDF
                </Link>
                , or remove unwanted pages visually with{" "}
                <Link
                  href="/split-pdf"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Split PDF
                </Link>
                .
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Browser-Only Security With Zero Watermarks
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Every converter on PDFMaster executes strictly on your own device
                with zero server uploads and zero watermarks. Learn step-by-step
                workflows in our{" "}
                <Link
                  href="/blog"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  PDF Tutorials Blog
                </Link>{" "}
                or explore our{" "}
                <Link
                  href="/pdf-to-text"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  PDF to Text
                </Link>{" "}
                extractor for instant clipboard copying.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blog Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-600" />
              Latest Blog
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Step-by-step tutorials to convert, compress, and merge PDFs cleanly.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
          >
            Read all guides
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {BLOG_POSTS.slice(0, 5).map((post) => {
            const displayTitle =
              post.slug === "how-to-convert-pdf-to-word"
                ? "How to Convert PDF to Word"
                : post.shortTitle;
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    {post.category}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {displayTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                  Read guide
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Homepage 10-Question FAQ Section */}
      <section
        id="faq"
        className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <HelpCircle className="w-3.5 h-3.5" />
            Frequently Asked Questions
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Common Questions About PDFMaster
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Everything you need to know about our free online PDF converter,
            privacy, and supported formats.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {HOMEPAGE_FAQS.map((item, idx) => (
            <div
              key={item.question}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {idx + 1}. {item.question}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Simple Pricing CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-10 sm:px-12 sm:py-12 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50">
                Simple, Transparent Pricing
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
                Start Free Today — Upgrade Anytime for $5/month
              </h2>
              <p className="mt-2 text-sm sm:text-base text-blue-100">
                Free includes 2 conversions per day with zero signup. Need more?
                Go Pro for unlimited daily conversions across every tool.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/pricing"
                className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
              >
                View Pricing Plans
              </Link>
              <Link
                href="/pdf-to-word"
                className="rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Try Free PDF to Word
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
