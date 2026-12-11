import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Home, Sparkles } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "PDF Converter Blog — Free PDF Guides & Tutorials",
  description:
    "Step-by-step SEO guides on how to convert PDF to Word free, compress PDF without losing quality, convert JPG to PDF, merge PDF files online, and export PDF to JPG.",
  path: "/blog",
  keywords: [
    "PDFMaster blog",
    "how to convert PDF to Word free",
    "how to compress PDF without losing quality",
    "how to convert JPG to PDF",
    "how to merge PDF files online free",
    "how to convert PDF to JPG in high quality",
  ],
});

export default function BlogIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <div className="bg-gradient-to-b from-pink-50/70 via-purple-50/40 to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-purple-700 shadow-2xs">
            <BookOpen className="w-3.5 h-3.5 text-pink-600" />
            PDFMaster Learning Hub · {BLOG_POSTS.length} Guides
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            PDF Guides &amp;{" "}
            <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Tutorials
            </span>
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Clear step-by-step tutorials to help you convert PDF to Word,
            compress PDFs without losing quality, convert JPG to PDF, merge PDFs,
            and export high-quality JPGs on desktop and mobile.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              PDF Converter Home
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              All 9 PDF Tools
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post, idx) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-pink-100 bg-white p-6 shadow-xs hover:border-purple-400 hover:shadow-[0_14px_35px_-12px_rgba(168,85,247,0.28)] hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 px-3 py-1 text-[11px] font-bold text-purple-700">
                    {idx < 5 ? `Featured · ${post.category}` : post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <Clock className="w-3 h-3" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-pink-600 transition-colors leading-snug">
                  {post.shortTitle}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-pink-100/80 flex items-center justify-between text-xs font-semibold text-purple-700">
                <span>Read Guide #{idx + 1}</span>
                <ArrowRight className="w-4 h-4 text-pink-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Tool Callout */}
        <div className="mt-14 rounded-3xl bg-gradient-to-r from-pink-600 to-purple-600 p-7 sm:p-10 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-pink-50">
              <Sparkles className="w-3.5 h-3.5" />
              Try Any Tool Instantly
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
              Ready to Convert Your PDFs Free?
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-pink-100">
              All PDFMaster converters run locally inside your browser—no uploads,
              no watermarks, and mobile-ready.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-purple-700 shadow-sm hover:bg-pink-50 transition-colors shrink-0"
          >
            Explore All Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
