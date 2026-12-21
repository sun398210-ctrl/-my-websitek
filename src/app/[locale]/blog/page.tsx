import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BookOpen, ChevronRight, Home } from "lucide-react";
import { BlogDirectoryClient } from "@/components/BlogDirectoryClient";
import { BlogLanguageSwitcher } from "@/components/BlogLanguageSwitcher";
import {
  getLocaleInfo,
  isRtlLocale,
  isSupportedLocale,
  type AppLocale,
} from "@/i18n/locales";
import { getBlogUiLabels } from "@/lib/blog-ui-labels";
import {
  countLocalizedWords,
  getActiveLocalizedLocales,
  getBlogIndexLanguageAlternates,
  getBlogIndexLanguageLinks,
  getLocalizedPostsForLocale,
} from "@/lib/localized-blog";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return getActiveLocalizedLocales().map((locale) => ({ locale }));
}

interface LocaleBlogPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; tag?: string }>;
}

export async function generateMetadata({
  params,
}: LocaleBlogPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (rawLocale === "en") return {};
  if (!isSupportedLocale(rawLocale)) return {};

  const labels = getBlogUiLabels(rawLocale);
  const info = getLocaleInfo(rawLocale);
  const alternates = getBlogIndexLanguageAlternates();

  return buildPageMetadata({
    title: labels.directoryHeading || `PDF Guides (${info.nativeName})`,
    description: labels.directorySubheading,
    path: `/${rawLocale}/blog`,
    locale: rawLocale,
    languageAlternates: alternates,
    noIndex: true,
  });
}

export default async function LocalizedBlogIndexPage({
  params,
  searchParams,
}: LocaleBlogPageProps) {
  const { locale: rawLocale } = await params;
  if (rawLocale === "en") {
    permanentRedirect("/blog");
  }
  if (!isSupportedLocale(rawLocale)) {
    notFound();
  }

  const locale: AppLocale = rawLocale;
  const search = await searchParams;
  const posts = getLocalizedPostsForLocale(locale);
  if (posts.length === 0) {
    notFound();
  }

  const labels = getBlogUiLabels(locale);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const languageLinks = getBlogIndexLanguageLinks(locale);
  const baseBlogPath = `/${locale}/blog`;

  const cardPosts = posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortTitle: p.shortTitle,
    category: p.category,
    tags: p.tags,
    readTime: p.readTime,
    publishedAt: p.publishedAt,
    excerpt: p.excerpt,
    relatedToolSlug: p.relatedToolSlug,
    relatedToolName: p.relatedToolName,
    featuredImage: p.featuredImage,
    featuredImageAlt: p.featuredImageAlt,
    wordCount: countLocalizedWords(p, locale),
  }));

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: labels.home, path: "/" },
    { name: labels.blog, path: baseBlogPath },
  ]);

  return (
    <div lang={locale} dir={dir} className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
              <Home className="w-3.5 h-3.5" />
              {labels.home}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {labels.blog}
            </span>
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            {cardPosts.length} · {labels.directoryBadge}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {labels.directoryHeading}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            {labels.directorySubheading}
          </p>

          <BlogLanguageSwitcher
            links={languageLinks}
            label={labels.readInLanguages}
            showAllLabel={labels.showAllLanguages}
            hideLabel={labels.hideLanguages}
          />
        </div>
      </section>

      <BlogDirectoryClient
        posts={cardPosts}
        initialCategory={typeof search.category === "string" ? search.category : "All"}
        initialTag={typeof search.tag === "string" ? search.tag : ""}
        baseBlogPath={baseBlogPath}
        searchPlaceholder={labels.searchPlaceholder}
        readLabel={labels.readAction}
        wordsUnit=""
        uiLabels={labels}
      />
    </div>
  );
}
