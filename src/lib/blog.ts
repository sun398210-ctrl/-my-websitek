import { CORE_ARTICLES_1_TO_5 } from "./blog-articles-1";
import { CORE_ARTICLES_6_TO_10 } from "./blog-articles-2";
import { CORE_ARTICLES_11_TO_15 } from "./blog-articles-3";
import { CORE_ARTICLES_16_TO_20 } from "./blog-articles-4";
import { NEW_CLUSTER_ARTICLES_21_TO_23 } from "./blog-articles-5";
import { EXPANSION_ARTICLES_24_TO_28 } from "./blog-articles-6";
import { EXPANSION_ARTICLES_29_TO_33 } from "./blog-articles-7";
import { EXPANSION_ARTICLES_34_TO_38 } from "./blog-articles-8";
import { EXPANSION_ARTICLES_39_TO_43 } from "./blog-articles-9";
import { EXPANSION_ARTICLES_44_TO_48 } from "./blog-articles-10";
import { EDITORIAL_AUTHORS, LEGACY_EXTRA_POSTS } from "./blog-legacy";
import type { BlogPost, BlogQualityReport } from "./blog-types";

export * from "./blog-types";
export { EDITORIAL_AUTHORS };

export const CORE_SEO_ARTICLES: BlogPost[] = [
  ...CORE_ARTICLES_1_TO_5,
  ...CORE_ARTICLES_6_TO_10,
  ...CORE_ARTICLES_11_TO_15,
  ...CORE_ARTICLES_16_TO_20,
];

export const BLOG_POSTS: BlogPost[] = [
  ...CORE_SEO_ARTICLES,
  ...NEW_CLUSTER_ARTICLES_21_TO_23,
  ...EXPANSION_ARTICLES_24_TO_28,
  ...EXPANSION_ARTICLES_29_TO_33,
  ...EXPANSION_ARTICLES_34_TO_38,
  ...EXPANSION_ARTICLES_39_TO_43,
  ...EXPANSION_ARTICLES_44_TO_48,
  ...LEGACY_EXTRA_POSTS,
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getPublishedBlogPosts(): BlogPost[] {
  const nowIso = new Date().toISOString().slice(0, 10);
  return BLOG_POSTS.filter((p) => {
    if (p.status === "published") return true;
    if (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso) {
      return true;
    }
    return false;
  });
}

export function countPostWords(post: BlogPost): number {
  const parts: string[] = [
    post.title,
    ...post.intro,
    ...post.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets ?? []),
    ]),
    ...post.faqs.flatMap((f) => [f.question, f.answer]),
    ...post.conclusion,
  ];
  return parts
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function evaluateBlogPostQuality(post: BlogPost): BlogQualityReport {
  const wordCount = countPostWords(post);
  const issues: string[] = [];

  if (post.isCoreSeoArticle && (wordCount < 1000 || wordCount > 1500)) {
    issues.push(
      `Word count (${wordCount}) should be between 1,000 and 1,500 words.`
    );
  }
  if (!post.seoTitle || post.seoTitle.length < 25) {
    issues.push("SEO title is missing or too short.");
  }
  if (!post.seoDescription || post.seoDescription.length < 80) {
    issues.push("SEO meta description should be at least 80 characters.");
  }
  if (!post.featuredImageAlt || post.featuredImageAlt.length < 10) {
    issues.push("Featured image alt text is missing.");
  }
  if (post.sections.length < 4) {
    issues.push("Article needs at least 4 structured body sections.");
  }
  if (post.faqs.length < 2) {
    issues.push("Include at least 2 FAQs.");
  }
  if (post.references.length < 1) {
    issues.push("Include at least 1 verifiable reference source.");
  }

  return {
    passed: issues.length === 0,
    wordCount,
    issues,
  };
}
