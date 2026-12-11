import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Home,
} from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo";
import { getToolBySlug, TOOLS, type ToolSlug } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";
import { ToolWorkspace } from "./ToolWorkspace";

export function ToolLandingPage({ slug }: { slug: ToolSlug }) {
  const tool = getToolBySlug(slug);
  if (!tool) return null;

  const otherTools = TOOLS.filter((t) => t.slug !== tool.slug);
  const matchingPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug === tool.slug);
  const extraPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug !== tool.slug).slice(
    0,
    Math.max(0, 3 - matchingPosts.length)
  );
  const relatedPosts = [...matchingPosts, ...extraPosts].slice(0, 3);

  const webAppJsonLd = buildWebApplicationSchema({
    name: `${tool.name} — PDFMaster`,
    description: tool.seoDescription,
    path: `/${tool.slug}`,
    featureList: tool.seoSections.flatMap((s) => s.bullets ?? []).slice(0, 5),
  });

  const faqJsonLd = buildFaqSchema(tool.faqs);

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All PDF Tools", path: "/tools" },
    { name: tool.name, path: `/${tool.slug}` },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/tools" className="hover:text-blue-600 transition-colors">
            All PDF Tools
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-900">{tool.name}</span>
        </nav>

        {/* Interactive Tool Workspace (renders the page H1) */}
        <ToolWorkspace tool={tool} />

        {/* How It Works */}
        <section className="mx-auto mt-16 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center">
            How {tool.name} Online Works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tool.steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Rich SEO Content Sections */}
        <section className="mx-auto mt-14 max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-8">
          {tool.seoSections.map((section) => (
            <div key={section.heading} className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base leading-relaxed text-slate-600"
                >
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-600">
              Looking for more converters? Visit our{" "}
              <Link href="/" className="font-semibold text-blue-600 hover:underline">
                Free Online PDF Converter Homepage
              </Link>{" "}
              or browse{" "}
              <Link href="/blog" className="font-semibold text-blue-600 hover:underline">
                PDF Tutorials &amp; Guides
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Tool FAQs */}
        <section className="mx-auto mt-14 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-5">
            {tool.name} — Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tool.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Blog Guides */}
        {relatedPosts.length > 0 && (
          <section className="mx-auto mt-14 max-w-5xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Helpful {tool.name} Guides
              </h2>
              <Link
                href="/blog"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                View all guides →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    {post.category}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {post.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                    {post.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Internal Linking: All Other Tools + Homepage */}
        <section className="mx-auto mt-16 max-w-6xl border-t border-slate-200 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Explore All Free Online PDF Tools
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Switch between every PDF converter on PDFMaster or return to our{" "}
                <Link href="/" className="font-semibold text-blue-600 hover:underline">
                  PDF Converter Homepage
                </Link>
                .
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              Back to Homepage
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {otherTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${rel.slug}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rel.iconBg} ${rel.iconColor}`}
                  >
                    <ToolIcon slug={rel.slug} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 truncate">
                      {rel.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {rel.fromLabel} → {rel.toLabel}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
