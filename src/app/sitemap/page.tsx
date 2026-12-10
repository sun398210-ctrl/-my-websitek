import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Globe, Layers, ShieldCheck } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = {
  title: "HTML Sitemap — All Pages, PDF Tools & Blog Guides | PDFMaster",
  description:
    "Explore the complete PDFMaster sitemap with direct links to all 8 free PDF converters, 11 step-by-step blog tutorials, FAQ, legal, and support pages.",
  keywords: [
    "PDFMaster sitemap",
    "all PDFMaster pages",
    "PDF tools directory",
    "PDF guides list",
  ],
  alternates: {
    canonical: "/sitemap",
  },
  openGraph: {
    title: "Sitemap | PDFMaster",
    description:
      "Complete directory of every tool, blog article, and info page on PDFMaster.",
    type: "website",
  },
};

export default function HtmlSitemapPage() {
  const corePages = [
    { href: "/", label: "Home — PDFMaster Free PDF Converter", desc: "Drag-and-drop workspace and quick PDF tools." },
    { href: "/tools", label: "All PDF Tools List", desc: "Browse all 8 browser-based PDF converters." },
    { href: "/blog", label: "PDFMaster Blog — All Guides", desc: "11 step-by-step tutorials for everyday PDF tasks." },
    { href: "/faq", label: "Frequently Asked Questions (FAQ)", desc: "Answers on privacy, quality, mobile, and pricing." },
    { href: "/pricing", label: "Pricing — Free & Pro Plans", desc: "Compare Free (2 files/day) and Pro ($5/month)." },
    { href: "/login", label: "Login — Account Access", desc: "Optional sign-in for Pro Demo and session status." },
  ];

  const legalPages = [
    { href: "/about", label: "About Us", desc: "How PDFMaster processes files locally for privacy." },
    { href: "/contact", label: "Contact Us", desc: "Reach our support team with questions or feedback." },
    { href: "/privacy", label: "Privacy Policy", desc: "Zero server uploads and browser localStorage details." },
    { href: "/terms", label: "Terms and Conditions", desc: "Website rules, acceptable use, and service terms." },
    { href: "/disclaimer", label: "Disclaimer", desc: "Educational guides, conversion backup, and ad notice." },
    { href: "/sitemap.xml", label: "XML Sitemap (Search Engines)", desc: "Machine-readable sitemap.xml for Google indexing." },
  ];

  const totalPages =
    corePages.length + legalPages.length + TOOLS.length + BLOG_POSTS.length;

  return (
    <div className="bg-gradient-to-b from-purple-50/60 via-pink-50/40 to-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-purple-700 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-pink-600" />
            HTML Sitemap · {totalPages} Indexed Pages
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            PDFMaster{" "}
            <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Sitemap
            </span>
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Quickly jump to every page on PDFMaster—including our core workspace,
            all 8 PDF tools, legal &amp; support pages, and all 11 step-by-step blog guides.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Core Pages */}
          <section className="rounded-3xl border border-pink-100 bg-white p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Main &amp; Navigation Pages</h2>
            </div>
            <ul className="space-y-3">
              {corePages.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-pink-50/30 p-3.5 hover:border-pink-300 hover:bg-pink-50/70 transition-all"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 group-hover:text-purple-700">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-pink-500 shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Company & Legal */}
          <section className="rounded-3xl border border-purple-100 bg-white p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Company, Support &amp; Legal</h2>
            </div>
            <ul className="space-y-3">
              {legalPages.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-purple-50/30 p-3.5 hover:border-purple-300 hover:bg-purple-50/70 transition-all"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 group-hover:text-pink-700">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-purple-500 shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* All 8 PDF Tools */}
        <section className="mt-8 rounded-3xl border border-pink-100 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white">
                <FileText className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                All {TOOLS.length} Free PDF Converter Tools
              </h2>
            </div>
            <Link
              href="/tools"
              className="text-xs font-semibold text-purple-700 hover:underline"
            >
              Open Tools Directory →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="rounded-2xl border border-purple-100 bg-gradient-to-br from-pink-50/40 to-purple-50/40 p-4 hover:border-pink-400 hover:shadow-sm transition-all"
              >
                <div className="text-sm font-bold text-slate-900">{tool.name}</div>
                <div className="text-[11px] font-semibold text-purple-700 mt-0.5">
                  {tool.fromLabel} → {tool.toLabel}
                </div>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                  {tool.tagline}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* All 11 Blog Guides */}
        <section className="mt-8 rounded-3xl border border-purple-100 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                All {BLOG_POSTS.length} PDF Tutorials &amp; Blog Posts
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-semibold text-pink-600 hover:underline"
            >
              View Blog Hub →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BLOG_POSTS.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-pink-100 bg-pink-50/25 p-4 hover:border-purple-300 hover:bg-purple-50/40 transition-all"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-pink-600">
                  Guide #{idx + 1} · {post.category}
                </span>
                <div className="mt-1 text-sm font-bold text-slate-900 group-hover:text-purple-700">
                  {post.shortTitle}
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
