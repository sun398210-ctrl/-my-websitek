import React from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, Home } from "lucide-react";
import { BlogDirectoryClient } from "@/components/BlogDirectoryClient";
import { BlogLanguageSwitcher } from "@/components/BlogLanguageSwitcher";
import { countPostWords } from "@/lib/blog";
import { getBlogUiLabels } from "@/lib/blog-ui-labels";
import { readStore } from "@/lib/db/store";
import {
  getBlogIndexLanguageAlternates,
  getBlogIndexLanguageLinks,
} from "@/lib/localized-blog";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateMetadata() {
  return buildPageMetadata({
    title: "PDF Knowledge Base & Tutorials",
    description:
      "Practical guides on converting, merging, compressing, editing, signing, OCR scanning, protecting, and translating PDF documents online safely.",
    path: "/blog",
    keywords: [
      "PDF guides",
      "PDF tutorials",
      "how to convert PDF to Word",
      "how to compress PDF",
      "how to merge PDF",
      "PDF security tips",
    ],
    locale: "en",
    languageAlternates: getBlogIndexLanguageAlternates(),
  });
}

interface BlogPageProps {
  searchParams: Promise<{ category?: string; tag?: string }>;
}

export default async function BlogIndexPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const store = await readStore();
  const nowIso = new Date().toISOString().slice(0, 10);

  const publishedPosts = store.posts
    .filter(
      (p) =>
        p.status === "published" ||
        (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso)
    )
    .map((p) => ({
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
      wordCount: countPostWords(p),
      isCoreSeoArticle: Boolean(p.isCoreSeoArticle),
    }));

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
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
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Educational Blog
            </span>
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            {publishedPosts.length} Practical Guides · Original Tutorials
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            PDF-Converter7 Educational Blog &amp; Document Guides
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            Detailed walkthroughs, real formatting trade-offs, OCR workflows, and privacy
            checklists written to help you solve everyday PDF tasks cleanly.
          </p>

          <BlogLanguageSwitcher
            links={getBlogIndexLanguageLinks("en")}
            label={getBlogUiLabels("en").readInLanguages}
            showAllLabel={getBlogUiLabels("en").showAllLanguages}
            hideLabel={getBlogUiLabels("en").hideLanguages}
          />
        </div>
      </section>

      <BlogDirectoryClient
        posts={publishedPosts}
        initialCategory={typeof params.category === "string" ? params.category : "All"}
        initialTag={typeof params.tag === "string" ? params.tag : ""}
      />
    </div>
  );
}
