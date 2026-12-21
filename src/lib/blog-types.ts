import type { AppLocale } from "@/i18n/locales";
import type { ToolSlug } from "./tools-types";

export interface BlogSubsection {
  heading: string;
  paragraphs: string[];
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  subsections?: BlogSubsection[];
}

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogReference {
  title: string;
  url: string;
}

export interface BlogAuthor {
  name: string;
  role: string;
  bio: string;
}

export type BlogPostStatus = "published" | "draft" | "scheduled";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tags: string[];
  status: BlogPostStatus;
  scheduledFor?: string;
  stageWave?: 1 | 2 | 3;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  relatedToolSlug: ToolSlug;
  relatedToolName: string;
  featuredImage: string;
  featuredImageAlt: string;
  author: BlogAuthor;
  excerpt: string;
  intro: string[];
  sections: BlogSection[];
  faqs: BlogFAQ[];
  references: BlogReference[];
  conclusion: string[];
  isCoreSeoArticle?: boolean;
}

export interface BlogQualityReport {
  passed: boolean;
  wordCount: number;
  issues: string[];
}

export interface LocalizedBlogEntry {
  sourceId: string;
  sourceSlug: string;
  locale: AppLocale;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  featuredImageAlt: string;
  visualGuideAlt?: string;
  visualGuideCaption?: string;
  excerpt: string;
  intro: string[];
  sections: BlogSection[];
  faqs: BlogFAQ[];
  conclusion: string[];
  readTime: string;
}

export interface LocalizedBlogFile {
  sourceId: string;
  sourceSlug: string;
  translations: Record<string, LocalizedBlogEntry>;
}
