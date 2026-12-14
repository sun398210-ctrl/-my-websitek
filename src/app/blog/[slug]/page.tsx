import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/BlogArticleView";
import { BLOG_POSTS } from "@/lib/blog";
import { readStore } from "@/lib/db/store";
import {
  getBlogLanguageAlternates,
  getBlogLanguageLinks,
} from "@/lib/localized-blog";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateStaticParams() {
  return BLOG_POSTS.filter((p) => p.slug !== "how-to-convert-pdf-to-word").map((p) => ({
    slug: p.slug,
  }));
}

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

function isPostVisible(post: { status?: string; scheduledFor?: string }): boolean {
  if (post.status === "published") return true;
  if (post.status === "scheduled" && post.scheduledFor) {
    return post.scheduledFor <= new Date().toISOString().slice(0, 10);
  }
  return false;
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const post = store.posts.find((p) => p.slug === slug);
  if (!post || !isPostVisible(post)) return {};

  return buildPageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    imagePath: post.featuredImage || "/og-image.png",
    imageAlt: post.featuredImageAlt || post.title,
    locale: "en",
    languageAlternates: getBlogLanguageAlternates(post.slug),
  });
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const store = await readStore();
  const post = store.posts.find((p) => p.slug === slug);
  if (!post || !isPostVisible(post)) {
    notFound();
  }

  const published = store.posts.filter(isPostVisible);
  const languageLinks = getBlogLanguageLinks(post.slug, "en");
  return (
    <BlogArticleView
      post={post}
      allPublishedPosts={published}
      locale="en"
      languageLinks={languageLinks}
    />
  );
}
