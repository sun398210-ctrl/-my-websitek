import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/BlogArticleView";
import { readStore } from "@/lib/db/store";
import {
  getBlogLanguageAlternates,
  getBlogLanguageLinks,
} from "@/lib/localized-blog";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

const SLUG = "how-to-convert-pdf-to-word";

function isVisible(post: { status?: string; scheduledFor?: string }): boolean {
  if (post.status === "published") return true;
  if (post.status === "scheduled" && post.scheduledFor) {
    return post.scheduledFor <= new Date().toISOString().slice(0, 10);
  }
  return false;
}

export async function generateMetadata(): Promise<Metadata> {
  const store = await readStore();
  const post = store.posts.find((p) => p.slug === SLUG);
  if (!post) return {};

  return buildPageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/blog/${SLUG}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    imagePath: post.featuredImage || "/og-image.png",
    imageAlt: post.featuredImageAlt || post.title,
    locale: "en",
    languageAlternates: getBlogLanguageAlternates(SLUG),
  });
}

export default async function HowToConvertPdfToWordPage() {
  const store = await readStore();
  const post = store.posts.find((p) => p.slug === SLUG);
  if (!post || !isVisible(post)) {
    notFound();
  }
  const published = store.posts.filter(isVisible);
  const languageLinks = getBlogLanguageLinks(SLUG, "en");
  return (
    <BlogArticleView
      post={post}
      allPublishedPosts={published}
      locale="en"
      languageLinks={languageLinks}
    />
  );
}
