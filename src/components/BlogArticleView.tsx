import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Home,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { BlogEngagementTracker } from "@/components/BlogEngagementTracker";
import { BlogLanguageSwitcher } from "@/components/BlogLanguageSwitcher";
import { AdSlot } from "@/components/AdSlot";
import { ShareArticleButtons } from "@/components/ShareArticleButtons";
import { isRtlLocale, type AppLocale } from "@/i18n/locales";
import { countPostWords, type BlogPost } from "@/lib/blog";
import { getBlogUiLabels } from "@/lib/blog-ui-labels";
import {
  countLocalizedWords,
  type BlogLanguageLink,
} from "@/lib/localized-blog";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
} from "@/lib/seo";
import { POPULAR_TOOL_SLUGS, TOOLS } from "@/lib/tools";

interface BlogArticleViewProps {
  post: BlogPost;
  allPublishedPosts: BlogPost[];
  locale?: AppLocale;
  languageLinks?: BlogLanguageLink[];
  baseBlogPath?: string;
}

export function BlogArticleView({
  post,
  allPublishedPosts,
  locale = "en",
  languageLinks = [],
  baseBlogPath = "/blog",
}: BlogArticleViewProps) {
  const canonicalPath = `${baseBlogPath}/${post.slug}`;
  const labels = getBlogUiLabels(locale);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const wordCount =
    locale === "en"
      ? countPostWords(post)
      : countLocalizedWords(post, locale);

  const blogPostingSchema = buildBlogPostingSchema({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: canonicalPath,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authorName: post.author.name,
    keywords: post.keywords,
    category: post.category,
    wordCount,
    imagePath: post.featuredImage || "/og-image.png",
    inLanguage: locale,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: labels.home, path: "/" },
    { name: labels.blog, path: baseBlogPath },
    { name: post.shortTitle || post.title, path: canonicalPath },
  ]);

  const relatedPosts = allPublishedPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const quickTools = TOOLS.filter((t) => POPULAR_TOOL_SLUGS.includes(t.slug));

  const tocSections = post.sections.map((section, idx) => {
    const ascii = section.heading
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    return {
      id: ascii ? `sec-${idx + 1}-${ascii}` : `sec-${idx + 1}`,
      heading: section.heading,
    };
  });

  return (
    <div lang={locale} dir={dir} className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <BlogEngagementTracker blogSlug={post.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
            <Home className="w-3.5 h-3.5" />
            {labels.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={baseBlogPath} className="hover:text-blue-600">
            {labels.blog}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
            {post.shortTitle || post.title}
          </span>
        </nav>

        {/* Article Header Card */}
        <header className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5 text-xs mb-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 font-bold text-blue-700 dark:text-blue-300">
              <BookOpen className="w-3.5 h-3.5" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {post.readTime} · {wordCount.toLocaleString()} {labels.words}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
              <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {labels.published} {post.publishedAt}
              {post.updatedAt && post.updatedAt !== post.publishedAt
                ? ` · ${labels.updated} ${post.updatedAt}`
                : ""}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {post.excerpt}
          </p>

          <BlogLanguageSwitcher
            links={languageLinks}
            label={labels.readInLanguages}
            showAllLabel={labels.showAllLanguages}
            hideLabel={labels.hideLanguages}
          />

          {/* Featured Cover Banner with Descriptive Alt */}
          {post.featuredImage && (
            <figure className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
              <Image
                src={post.featuredImage}
                alt={post.featuredImageAlt || post.title}
                width={1200}
                height={630}
                preload
                sizes="(max-width: 896px) 100vw, 896px"
                className="w-full h-auto max-h-72 object-cover"
              />
              <figcaption className="px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400 bg-white/90 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800">
                {post.featuredImageAlt}
              </figcaption>
            </figure>
          )}

          {/* Author Byline + Tags */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-extrabold text-sm">
                <UserCheck className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {post.author.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {post.author.role}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`${baseBlogPath}?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-950 transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Primary Working Tool CTA */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/${post.relatedToolSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {locale === "en" ? `Open ${post.relatedToolName} Tool Free` : `${labels.openToolPrefix} ${post.relatedToolName}`}
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {locale === "en" ? `Browse All ${TOOLS.length} PDF Tools` : `${labels.browseTools} (${TOOLS.length})`}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick Share Bar */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <ShareArticleButtons urlPath={canonicalPath} title={post.title} />
          </div>
        </header>

        {/* Article Body */}
        <div className="mt-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xs space-y-8">
          {/* Table of Contents */}
          {tocSections.length >= 2 && (
            <nav
              aria-label="Table of Contents"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                {locale === "en" ? "In This Guide" : labels.blog}
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm">
                {tocSections.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex items-baseline gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors"
                    >
                      <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="line-clamp-1">{item.heading}</span>
                    </a>
                  </li>
                ))}
                {post.faqs && post.faqs.length > 0 && (
                  <li>
                    <a
                      href="#article-faq"
                      className="inline-flex items-baseline gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors"
                    >
                      <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                        {tocSections.length + 1}.
                      </span>
                      <span className="line-clamp-1">{labels.faqTitle}</span>
                    </a>
                  </li>
                )}
              </ol>
            </nav>
          )}

          {/* Introduction */}
          <div className="space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">
            {post.intro.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* Body Sections */}
          {post.sections.map((section, idx) => {
            const sectionAnchorId = tocSections[idx]?.id ?? `sec-${idx + 1}`;
            return (
            <section key={section.heading} id={sectionAnchorId} className="scroll-mt-24 space-y-3 pt-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-blue-600 to-indigo-600 shrink-0" />
                {section.heading}
              </h2>

              {section.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  {p}
                </p>
              ))}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 space-y-2.5 rounded-2xl border border-blue-100 dark:border-slate-800 bg-blue-50/50 dark:bg-slate-800/50 p-4 sm:p-5">
                  {section.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.subsections && section.subsections.length > 0 && (
                <div className="mt-3 space-y-3 ps-3 border-s-2 border-blue-200 dark:border-blue-900">
                  {section.subsections.map((sub) => (
                    <div key={sub.heading} className="space-y-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {sub.heading}
                      </h3>
                      {sub.paragraphs.map((sp, spIdx) => (
                        <p
                          key={spIdx}
                          className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                        >
                          {sp}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </section>
            );
          })}

          {/* Article FAQ Section */}
          {post.faqs && post.faqs.length > 0 && (
            <section id="article-faq" className="scroll-mt-24 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {labels.faqTitle}
              </h2>
              <div className="space-y-3">
                {post.faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4"
                  >
                    <summary className="cursor-pointer font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {faq.question}
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Conclusion + Call to Action */}
          <section className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-blue-50/80 dark:from-blue-950/50 dark:to-indigo-950/40 p-5 sm:p-6 space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {labels.conclusionTitle}
            </h2>
            {post.conclusion.map((p, i) => (
              <p
                key={i}
                className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/${post.relatedToolSlug}`}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                {locale === "en" ? `Try ${post.relatedToolName} Now` : `${labels.openToolPrefix} ${post.relatedToolName}`}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                {labels.generalFaq}
              </Link>
              <Link
                href="/privacy-policy"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                {labels.privacyDetails}
              </Link>
            </div>
          </section>

          {/* Author Bio Box & Sources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {labels.aboutAuthor}
              </h3>
              <p className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                {post.author.name} — {post.author.role}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {post.author.bio}
              </p>
            </div>

            {post.references && post.references.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {labels.referencesTitle}
                </h3>
                <ul className="mt-2 space-y-2 text-xs">
                  {post.references.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        {ref.title}
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Policy-Safe Editorial Ad Container */}
        <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG} />

        {/* Internal Links to Popular PDF Tools */}
        <section className="mt-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            {labels.relatedToolsTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            {quickTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Related Blog Posts */}
        {relatedPosts.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {labels.moreGuidesTitle}
              </h2>
              <Link
                href={baseBlogPath}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {locale === "en" ? `All ${allPublishedPosts.length} Articles` : `${labels.allArticles} (${allPublishedPosts.length})`}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`${baseBlogPath}/${rel.slug}`}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {rel.category}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {rel.shortTitle || rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {rel.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
