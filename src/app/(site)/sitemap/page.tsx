import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ChevronRight, FileText, Globe, Home } from "lucide-react";
import { getLocaleInfo } from "@/i18n/locales";
import { readStore } from "@/lib/db/store";
import { getActiveLocalizedLocales } from "@/lib/localized-blog";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { getToolsByCategory, TOOL_CATEGORIES, TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

export const metadata: Metadata = buildPageMetadata({
  title: "HTML Sitemap — All Tools & Guides",
  description:
    "Browse the full PDF-Converter7 HTML sitemap: all 46 working browser PDF tools across 6 categories, educational blog tutorials, and legal disclosures.",
  path: "/sitemap",
  keywords: ["PDF-Converter7 sitemap", "all PDF tools list", "PDF blog sitemap"],
});

export default async function HtmlSitemapPage() {
  const store = await readStore();
  const nowIso = new Date().toISOString().slice(0, 10);
  const visiblePosts = store.posts.filter(
    (p) =>
      p.status === "published" ||
      (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso)
  );

  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "HTML Sitemap", path: "/sitemap" },
  ]);

  const activeLocales = getActiveLocalizedLocales();

  const corePages = [
    { href: "/", label: "Home — PDF-Converter7 Workspace" },
    { href: "/tools", label: `All ${TOOLS.length} PDF Tools Directory` },
    { href: "/blog", label: `Educational Blog (${visiblePosts.length} Articles)` },
    { href: "/pricing", label: "Plans & Pricing" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Support" },
    { href: "/faq", label: "Frequently Asked Questions" },
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms-and-conditions", label: "Terms of Service" },
    { href: "/cookie-policy", label: "Cookie Policy" },
    { href: "/data-deletion", label: "Data Deletion & Retention" },
    { href: "/disclaimer", label: "Disclaimer" },
    { href: "/sitemap.xml", label: "XML Sitemap Feed" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              HTML Sitemap
            </span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            PDF-Converter7 Complete Sitemap
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Navigate directly to every working PDF tool, educational guide, legal
            disclosure, and dashboard page across PDF-Converter7.
          </p>
        </div>

        {/* Core & Legal Pages */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xs">
          <div className="flex items-center gap-2.5 mb-5">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Core Platform &amp; Legal Pages
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {corePages.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {/* All PDF Tools Grouped by Category */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                All {TOOLS.length} Free PDF Tools by Category
              </h2>
            </div>
            <Link
              href="/tools"
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Open Interactive Search →
            </Link>
          </div>

          <div className="space-y-6">
            {TOOL_CATEGORIES.map((cat) => {
              const items = getToolsByCategory(cat.id);
              return (
                <div key={cat.id}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    {cat.label} ({items.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((tool) => (
                      <Link
                        key={tool.slug}
                        href={`/${tool.slug}`}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3.5 hover:border-blue-400 transition-colors"
                      >
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {tool.name}
                        </div>
                        <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                          {tool.fromLabel} → {tool.toLabel}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* All Blog Guides */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xs">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Educational PDF Guides ({visiblePosts.length})
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Open Blog Hub →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 hover:border-blue-400 transition-colors"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Guide #{idx + 1} · {post.category}
                </span>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600">
                  {post.shortTitle || post.title}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Multilingual Blog Hubs */}
        {activeLocales.length > 0 && (
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-5">
              <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Multilingual Blog Directories ({activeLocales.length} Languages)
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {activeLocales.map((loc) => {
                const info = getLocaleInfo(loc);
                return (
                  <Link
                    key={loc}
                    href={`/${loc}/blog`}
                    hrefLang={loc}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <span className="uppercase text-[10px] text-slate-500 dark:text-slate-400 mr-1.5">
                      {loc}
                    </span>
                    {info.nativeName}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
