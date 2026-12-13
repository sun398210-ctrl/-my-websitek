import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Home,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";
import {
  getCategoryMeta,
  getToolBySlug,
  TOOLS,
  type ToolSlug,
} from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";
import { ToolWorkspace } from "./ToolWorkspace";

export function ToolLandingPage({ slug }: { slug: ToolSlug }) {
  const tool = getToolBySlug(slug);
  if (!tool) return null;

  const categoryMeta = getCategoryMeta(tool.category);
  const relatedTools = tool.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const fallbackOthers = TOOLS.filter(
    (t) => t.slug !== tool.slug && !tool.relatedSlugs.includes(t.slug)
  ).slice(0, 4);

  const matchingPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug === tool.slug);
  const extraPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug !== tool.slug).slice(
    0,
    Math.max(0, 3 - matchingPosts.length)
  );
  const relatedPosts = [...matchingPosts, ...extraPosts].slice(0, 3);

  const webAppJsonLd = buildWebApplicationSchema({
    name: `${tool.name} — ${SITE_NAME}`,
    description: tool.seoDescription,
    path: `/${tool.slug}`,
    featureList: tool.seoSections.flatMap((s) => s.bullets ?? []).slice(0, 5),
  });

  const faqJsonLd = buildFaqSchema(tool.faqs);

  const howToJsonLd = buildHowToSchema({
    name: `How to use ${tool.name} online`,
    description: tool.tagline,
    steps: tool.steps,
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All PDF Tools", path: "/tools" },
    { name: tool.name, path: `/${tool.slug}` },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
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
          {categoryMeta && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link
                href={`/tools?category=${categoryMeta.id}`}
                className="hover:text-blue-600 transition-colors"
              >
                {categoryMeta.label}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-900 dark:text-white">
            {tool.name}
          </span>
        </nav>

        {/* Interactive Tool Workspace (renders the page H1) */}
        <ToolWorkspace tool={tool} />

        {/* How It Works */}
        <section className="mx-auto mt-16 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-center">
            How {tool.name} Online Works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tool.steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Rich SEO Content Sections */}
        <section className="mx-auto mt-14 max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xs space-y-8">
          {tool.seoSections.map((section) => (
            <div key={section.heading} className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300"
                >
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 rounded-2xl border border-blue-100 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/30 p-4 sm:p-5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* Privacy Guarantee Box */}
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 p-5 flex items-start gap-3">
            {tool.processingMode === "hybrid-ai" ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">
                Privacy &amp; Security Architecture
              </p>
              <p>{tool.privacyNote}</p>
              <p>
                Review our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/data-deletion"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Data Deletion Practices
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Tool FAQs */}
        <section className="mx-auto mt-14 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-5">
            {tool.name} — Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tool.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Helpful {tool.name} Guides
              </h2>
              <Link
                href="/blog"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                View all guides →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {post.category}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {post.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {post.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related & More Tools */}
        <section className="mx-auto mt-16 max-w-6xl border-t border-slate-200 dark:border-slate-800 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Related PDF Tools
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Continue your workflow on {SITE_NAME} or browse{" "}
                <Link
                  href="/tools"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  all {TOOLS.length} PDF tools
                </Link>
                .
              </p>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 px-4 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors"
            >
              All {TOOLS.length} Tools
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[...relatedTools, ...fallbackOthers].slice(0, 8).map((rel) => (
              <Link
                key={rel.slug}
                href={`/${rel.slug}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rel.iconBg} ${rel.iconColor}`}
                  >
                    <ToolIcon slug={rel.slug} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 truncate">
                      {rel.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {rel.fromLabel} → {rel.toLabel}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
