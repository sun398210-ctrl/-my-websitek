import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "PDFMaster Blog — 11 Free PDF Guides, Tips & Urdu Tutorials",
  description:
    "Read easy step-by-step PDF tutorials on merging, compressing, splitting, converting PDF to Word, image to PDF, mobile PDF creation, and Urdu guides.",
  keywords: [
    "PDFMaster blog",
    "PDF tutorials",
    "how to convert PDF",
    "PDF kaise banaye in Urdu",
  ],
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "PDFMaster Blog — Free PDF Guides & Tutorials",
    description:
      "11 practical, simple-English PDF guides covering conversion, compression, mobile PDFs, and 2026 tools.",
    type: "website",
  },
};

export default function BlogIndexPage() {
  return (
    <div className="bg-gradient-to-b from-pink-50/70 via-purple-50/40 to-white">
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
            Clear, simple-English step-by-step tutorials to help you convert, merge,
            split, compress, and manage PDF documents on desktop and mobile.
          </p>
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
                    {post.category}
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
              All 8 PDFMaster converters run locally inside your browser—no uploads,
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
