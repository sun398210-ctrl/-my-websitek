import React from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogArticleView } from "@/components/BlogArticleView";
import { isSupportedLocale, type AppLocale } from "@/i18n/locales";
import {
  getAllLocalizedBlogEntries,
  getBlogLanguageAlternates,
  getBlogLanguageLinks,
  getLocalizedEntryByLocaleAndSlug,
  getLocalizedPostsForLocale,
} from "@/lib/localized-blog";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllLocalizedBlogEntries().map(({ locale, slug }) => ({
    locale,
    slug,
  }));
}

interface LocalizedArticlePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: LocalizedArticlePageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (rawLocale === "en") return {};
  if (!isSupportedLocale(rawLocale)) return {};

  const locale: AppLocale = rawLocale;
  const resolved = getLocalizedEntryByLocaleAndSlug(locale, slug);
  if (!resolved) return {};

  const { post, source } = resolved;
  const alternates = getBlogLanguageAlternates(source.slug);

  return buildPageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/${locale}/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    imagePath: post.featuredImage || "/og-image.png",
    imageAlt: post.featuredImageAlt || post.title,
    locale,
    languageAlternates: alternates,
  });
}

export default async function LocalizedBlogArticlePage({
  params,
}: LocalizedArticlePageProps) {
  const { locale: rawLocale, slug } = await params;
  if (rawLocale === "en") {
    permanentRedirect(`/blog/${slug}`);
  }
  if (!isSupportedLocale(rawLocale)) {
    notFound();
  }

  const locale: AppLocale = rawLocale;
  const resolved = getLocalizedEntryByLocaleAndSlug(locale, slug);
  if (!resolved) {
    notFound();
  }

  const { entry, post, source } = resolved;
  const localePosts = getLocalizedPostsForLocale(locale);
  const languageLinks = getBlogLanguageLinks(source.slug, locale);

  return (
    <BlogArticleView
      post={post}
      allPublishedPosts={localePosts}
      locale={locale}
      languageLinks={languageLinks}
      baseBlogPath={`/${locale}/blog`}
      sourceSlug={source.slug}
      visualGuideAlt={entry.visualGuideAlt}
      visualGuideCaption={entry.visualGuideCaption}
    />
  );
}
