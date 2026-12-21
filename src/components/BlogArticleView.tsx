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
  Lock,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { BlogEngagementTracker } from "@/components/BlogEngagementTracker";
import { BlogLanguageSwitcher } from "@/components/BlogLanguageSwitcher";
import { ShareArticleButtons } from "@/components/ShareArticleButtons";
import { isRtlLocale, type AppLocale } from "@/i18n/locales";
import { BLOG_POSTS, countPostWords, type BlogPost } from "@/lib/blog";
import {
  CONTEXTUAL_TOOL_MATCHES,
  getBlogRegistryEntry,
  getVisualGuideHeading,
} from "@/lib/blog-registry";
import { getBlogUiLabels } from "@/lib/blog-ui-labels";
import {
  countLocalizedWords,
  getLocalizedBlogFileBySourceSlug,
  isLocalizedBlogReady,
  type BlogLanguageLink,
} from "@/lib/localized-blog";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
} from "@/lib/seo";
import { POPULAR_TOOL_SLUGS, TOOLS } from "@/lib/tools";

const VALID_TOOL_SLUGS = new Set<string>(TOOLS.map((t) => t.slug));
const TOOL_BY_SLUG = new Map<string, (typeof TOOLS)[number]>(TOOLS.map((t) => [t.slug, t]));

const MD_OR_SLASH_TOKEN_RE =
  /(\[[^\]]+\]\(\/[a-z0-9/_-]*\)|(?<![a-zA-Z0-9._/-])\/(?:pdf-[a-z0-9-]+|merge-pdf|split-pdf|compress-pdf|batch-compress-pdf|word-to-pdf|excel-to-pdf|powerpoint-to-pdf|jpg-to-pdf|png-to-pdf|image-to-pdf|heic-to-pdf|extract-pdf-pages|delete-pdf-pages|reorder-pdf-pages|rotate-pdf|organize-pdf|duplicate-pdf-pages|crop-pdf|edit-pdf|add-text-to-pdf|add-images-to-pdf|add-page-numbers|add-watermark|annotate-pdf|highlight-pdf|draw-on-pdf|fill-pdf-forms|unlock-pdf|protect-pdf|sign-pdf|redact-pdf|ai-pdf-summarizer|chat-with-pdf|extract-tables-from-pdf|ocr-pdf|image-to-text|tools|blog)(?![a-zA-Z0-9_-]))/g;

function renderEnglishToolAutoLinks(
  chunk: string,
  linkedSlugs: Set<string>,
  keyPrefix: string
): React.ReactNode[] {
  if (!chunk) return [];
  const matches: { start: number; end: number; phrase: string; slug: string }[] = [];

  for (const item of CONTEXTUAL_TOOL_MATCHES) {
    if (linkedSlugs.has(item.slug)) continue;
    const idx = chunk.indexOf(item.phrase);
    if (idx === -1) continue;
    const before = idx === 0 ? " " : chunk[idx - 1];
    const after = idx + item.phrase.length >= chunk.length ? " " : chunk[idx + item.phrase.length];
    if (/[a-zA-Z0-9]/.test(before) || /[a-zA-Z0-9]/.test(after)) continue;
    const overlaps = matches.some(
      (m) => Math.max(m.start, idx) < Math.min(m.end, idx + item.phrase.length)
    );
    if (overlaps) continue;
    matches.push({ start: idx, end: idx + item.phrase.length, phrase: item.phrase, slug: item.slug });
    linkedSlugs.add(item.slug);
  }

  if (matches.length === 0) return [chunk];
  matches.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (m.start > cursor) {
      nodes.push(chunk.slice(cursor, m.start));
    }
    nodes.push(
      <Link
        key={`${keyPrefix}-auto-${i}`}
        href={`/${m.slug}`}
        className="font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-300 dark:decoration-blue-700 underline-offset-2 hover:decoration-blue-600 transition-colors"
      >
        {m.phrase}
      </Link>
    );
    cursor = m.end;
  }
  if (cursor < chunk.length) {
    nodes.push(chunk.slice(cursor));
  }
  return nodes;
}

function renderRichInlineText(
  text: string,
  locale: AppLocale,
  linkedSlugs: Set<string>,
  keyPrefix: string
): React.ReactNode {
  const parts = text.split(MD_OR_SLASH_TOKEN_RE);
  if (parts.length === 1) {
    return locale === "en" ? renderEnglishToolAutoLinks(text, linkedSlugs, keyPrefix) : text;
  }

  return parts.map((part, idx) => {
    if (!part) return null;
    const mdMatch = part.match(/^\[([^\]]+)\]\((\/[a-z0-9/_-]*)\)$/);
    if (mdMatch) {
      const label = mdMatch[1];
      const href = mdMatch[2];
      const slugCandidate = href.replace(/^\//, "");
      if (VALID_TOOL_SLUGS.has(slugCandidate)) {
        linkedSlugs.add(slugCandidate);
      }
      return (
        <Link
          key={`${keyPrefix}-md-${idx}`}
          href={href}
          className="font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-300 dark:decoration-blue-700 underline-offset-2 hover:decoration-blue-600 transition-colors"
        >
          {label}
        </Link>
      );
    }

    if (part.startsWith("/")) {
      const slugCandidate = part.slice(1);
      if (VALID_TOOL_SLUGS.has(slugCandidate)) {
        const tool = TOOL_BY_SLUG.get(slugCandidate);
        linkedSlugs.add(slugCandidate);
        return (
          <Link
            key={`${keyPrefix}-sl-${idx}`}
            href={part}
            className="font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-300 dark:decoration-blue-700 underline-offset-2 hover:decoration-blue-600 transition-colors"
          >
            {tool ? tool.name : part}
          </Link>
        );
      }
      if (part === "/tools" || part === "/blog") {
        return (
          <Link
            key={`${keyPrefix}-nav-${idx}`}
            href={part}
            className="font-semibold text-blue-600 dark:text-blue-400 underline underline-offset-2"
          >
            {part}
          </Link>
        );
      }
    }

    return locale === "en" ? (
      <React.Fragment key={`${keyPrefix}-txt-${idx}`}>
        {renderEnglishToolAutoLinks(part, linkedSlugs, `${keyPrefix}-${idx}`)}
      </React.Fragment>
    ) : (
      part
    );
  });
}

interface BlogArticleViewProps {
  post: BlogPost;
  allPublishedPosts: BlogPost[];
  locale?: AppLocale;
  languageLinks?: BlogLanguageLink[];
  baseBlogPath?: string;
  sourceSlug?: string;
  visualGuideAlt?: string;
  visualGuideCaption?: string;
}

export function BlogArticleView({
  post,
  allPublishedPosts,
  locale = "en",
  languageLinks = [],
  baseBlogPath = "/blog",
  sourceSlug,
  visualGuideAlt,
  visualGuideCaption,
}: BlogArticleViewProps) {
  const resolvedSourceSlug = sourceSlug || post.slug;
  const registry = getBlogRegistryEntry(resolvedSourceSlug);
  const canonicalPath = `${baseBlogPath}/${post.slug}`;
  const labels = getBlogUiLabels(locale);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const wordCount =
    locale === "en"
      ? countPostWords(post)
      : countLocalizedWords(post, locale);

  const schemaImages = [post.featuredImage || "/og-image.png"];
  if (registry?.visualGuide?.src && registry.visualGuide.src !== post.featuredImage) {
    schemaImages.push(registry.visualGuide.src);
  }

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
    imagePath: schemaImages,
    inLanguage: locale,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: labels.home, path: "/" },
    { name: labels.blog, path: baseBlogPath },
    { name: post.shortTitle || post.title, path: canonicalPath },
  ]);

  // Resolve topically related blog posts via central registry (localized slugs when available)
  const relatedPosts: BlogPost[] = [];
  const usedRelatedSlugs = new Set<string>([post.slug]);
  if (registry?.relatedBlogSlugs) {
    for (const relSourceSlug of registry.relatedBlogSlugs) {
      if (locale === "en") {
        const found =
          allPublishedPosts.find((p) => p.slug === relSourceSlug) ||
          BLOG_POSTS.find((p) => p.slug === relSourceSlug);
        if (found && !usedRelatedSlugs.has(found.slug)) {
          usedRelatedSlugs.add(found.slug);
          relatedPosts.push(found);
        }
      } else {
        const relFile = getLocalizedBlogFileBySourceSlug(relSourceSlug);
        const relEntry = relFile?.translations?.[locale];
        if (isLocalizedBlogReady(relEntry) && !usedRelatedSlugs.has(relEntry.slug)) {
          const found = allPublishedPosts.find((p) => p.slug === relEntry.slug);
          if (found) {
            usedRelatedSlugs.add(found.slug);
            relatedPosts.push(found);
          }
        }
      }
    }
  }
  if (relatedPosts.length < 3) {
    for (const candidate of allPublishedPosts) {
      if (relatedPosts.length >= 3) break;
      if (usedRelatedSlugs.has(candidate.slug)) continue;
      usedRelatedSlugs.add(candidate.slug);
      relatedPosts.push(candidate);
    }
  }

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

  // Track contextual tool links per article so no tool is linked repetitively inside body text
  const linkedToolSlugs = new Set<string>();
  const resolvedVisualAlt =
    visualGuideAlt ||
    (locale === "en"
      ? registry?.visualGuide.alt
      : `${getVisualGuideHeading(locale)}: ${post.featuredImageAlt || post.title}`);
  const resolvedVisualCaption =
    visualGuideCaption ||
    (locale === "en" ? registry?.visualGuide.caption : post.featuredImageAlt || post.excerpt);
  const insertVisualAfter =
    registry?.visualGuide && post.sections.length > 0
      ? Math.min(registry.visualGuide.afterSectionIndex, post.sections.length - 1)
      : -1;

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
              {locale === "en"
                ? `Open ${post.relatedToolName} Tool Free`
                : `${labels.openToolPrefix} ${post.relatedToolName}`}
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {locale === "en"
                ? `Browse All ${TOOLS.length} PDF Tools`
                : `${labels.browseTools} (${TOOLS.length})`}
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
              aria-label={labels.tocTitle}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                {labels.tocTitle}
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
              <p key={i}>
                {renderRichInlineText(para, locale, linkedToolSlugs, `intro-${i}`)}
              </p>
            ))}
          </div>

          {/* Body Sections + Bespoke Instructional WebP Visual Guide */}
          {post.sections.map((section, idx) => {
            const sectionAnchorId = tocSections[idx]?.id ?? `sec-${idx + 1}`;
            return (
              <React.Fragment key={section.heading}>
                <section id={sectionAnchorId} className="scroll-mt-24 space-y-3 pt-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-blue-600 to-indigo-600 shrink-0" />
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((p, i) => (
                    <p
                      key={i}
                      className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      {renderRichInlineText(p, locale, linkedToolSlugs, `sec-${idx}-p-${i}`)}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-3 space-y-2.5 rounded-2xl border border-blue-100 dark:border-slate-800 bg-blue-50/50 dark:bg-slate-800/50 p-4 sm:p-5">
                      {section.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-1" />
                          <span>
                            {renderRichInlineText(
                              bullet,
                              locale,
                              linkedToolSlugs,
                              `sec-${idx}-b-${bIdx}`
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.subsections && section.subsections.length > 0 && (
                    <div className="mt-3 space-y-3 ps-3 border-s-2 border-blue-200 dark:border-blue-900">
                      {section.subsections.map((sub, subIdx) => (
                        <div key={sub.heading} className="space-y-2">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {sub.heading}
                          </h3>
                          {sub.paragraphs.map((sp, spIdx) => (
                            <p
                              key={spIdx}
                              className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                            >
                              {renderRichInlineText(
                                sp,
                                locale,
                                linkedToolSlugs,
                                `sec-${idx}-sub-${subIdx}-p-${spIdx}`
                              )}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Authentic Instructional Visual Guide Diagram (1200x675 WebP, lazy below fold) */}
                {idx === insertVisualAfter && registry?.visualGuide && (
                  <figure className="my-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shadow-xs">
                    <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/50 border-b border-slate-200 dark:border-slate-800">
                      {getVisualGuideHeading(locale)}
                    </div>
                    <Image
                      src={registry.visualGuide.src}
                      alt={resolvedVisualAlt || post.title}
                      title={post.shortTitle || post.title}
                      width={registry.visualGuide.width}
                      height={registry.visualGuide.height}
                      loading="lazy"
                      sizes="(max-width: 896px) 100vw, 832px"
                      className="w-full h-auto block"
                    />
                    {resolvedVisualCaption && (
                      <figcaption className="px-4 py-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                        {resolvedVisualCaption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </React.Fragment>
            );
          })}

          {/* Visually Attractive Related Tool Card */}
          <aside className="rounded-3xl border border-blue-200 dark:border-blue-900 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 p-6 sm:p-7 text-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-50">
                  <Sparkles className="w-3.5 h-3.5" />
                  {labels.toolCtaEyebrow}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
                  {locale === "en"
                    ? `Try Our Free ${post.relatedToolName} Tool`
                    : `${labels.toolCtaTitle}: ${post.relatedToolName}`}
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-xl">
                  {labels.toolCtaDesc}
                </p>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 pt-1">
                  <Lock className="w-3.5 h-3.5" />
                  {labels.toolCtaPrivacy}
                </div>
              </div>
              <Link
                href={`/${post.relatedToolSlug}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-extrabold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
              >
                {locale === "en"
                  ? `Open ${post.relatedToolName}`
                  : `${labels.openToolPrefix} ${post.relatedToolName}`}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>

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
                      {renderRichInlineText(faq.answer, locale, linkedToolSlugs, `faq-${faq.question.slice(0, 12)}`)}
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
                {renderRichInlineText(p, locale, linkedToolSlugs, `conc-${i}`)}
              </p>
            ))}
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/${post.relatedToolSlug}`}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                {locale === "en"
                  ? `Try ${post.relatedToolName} Now`
                  : `${labels.openToolPrefix} ${post.relatedToolName}`}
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

        {/* Topically Related Blog Posts */}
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
                {locale === "en"
                  ? `All ${allPublishedPosts.length} Articles`
                  : `${labels.allArticles} (${allPublishedPosts.length})`}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`${baseBlogPath}/${rel.slug}`}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col"
                >
                  {rel.featuredImage && (
                    <Image
                      src={rel.featuredImage}
                      alt={rel.featuredImageAlt || rel.title}
                      width={1200}
                      height={630}
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, 300px"
                      className="w-full h-auto aspect-[1200/630] object-cover border-b border-slate-100 dark:border-slate-800"
                    />
                  )}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {rel.category}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {rel.shortTitle || rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {rel.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
