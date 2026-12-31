"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, Clock, Search, X } from "lucide-react";
import { getBlogUiLabels, type BlogUiLabels } from "@/lib/blog-ui-labels";
import type { BlogPost } from "@/lib/blog-types";

const POSTS_PER_PAGE = 9;

interface BlogPostCardData {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tags: string[];
  readTime: string;
  publishedAt: string;
  excerpt: string;
  relatedToolSlug: string;
  relatedToolName: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  wordCount: number;
  isCoreSeoArticle?: boolean;
}

function BlogQueryParamSync({
  onSync,
}: {
  onSync: (category: string | null, tag: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const tagParam = searchParams.get("tag");

  useEffect(() => {
    if (categoryParam || tagParam) {
      onSync(categoryParam, tagParam);
    }
  }, [categoryParam, tagParam, onSync]);

  return null;
}

export function BlogDirectoryClient({
  posts,
  initialCategory = "All",
  initialTag = "",
  baseBlogPath = "/blog",
  searchPlaceholder = "Search PDF tutorials & guides...",
  readLabel = "Read",
  wordsUnit = "w",
  uiLabels,
}: {
  posts: BlogPostCardData[];
  initialCategory?: string;
  initialTag?: string;
  baseBlogPath?: string;
  searchPlaceholder?: string;
  readLabel?: string;
  wordsUnit?: string;
  uiLabels?: BlogUiLabels;
}) {
  const labels = uiLabels ?? getBlogUiLabels("en");
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [currentPage, setCurrentPage] = useState(1);
  const directoryTopRef = useRef<HTMLDivElement | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>([["All", posts.length]]);
    for (const p of posts) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return counts;
  }, [posts]);

  const categories = useMemo(() => Array.from(categoryCounts.keys()), [categoryCounts]);

  const featuredPosts = useMemo(() => {
    if (posts.length <= POSTS_PER_PAGE) return [];
    const core = posts.filter((p) => p.isCoreSeoArticle);
    return (core.length >= 3 ? core : posts).slice(0, 3);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (
        selectedTag &&
        !p.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      const hay = `${p.title} ${p.shortTitle} ${p.excerpt} ${p.category} ${p.tags.join(
        " "
      )} ${p.relatedToolName}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, query, selectedCategory, selectedTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = useMemo(
    () => filtered.slice(startIndex, startIndex + POSTS_PER_PAGE),
    [filtered, startIndex]
  );

  const handleQuerySync = useCallback((category: string | null, tag: string | null) => {
    if (category) {
      setSelectedCategory(category);
      setCurrentPage(1);
    }
    if (tag) {
      setSelectedTag(tag);
      setCurrentPage(1);
    }
  }, []);

  const showFeaturedStrip =
    featuredPosts.length > 0 &&
    selectedCategory === "All" &&
    !selectedTag &&
    !query.trim() &&
    safePage === 1;

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    directoryTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={null}>
        <BlogQueryParamSync onSync={handleQuerySync} />
      </Suspense>
      {/* Featured Essential Guides (English hub on page 1 when unfiltered) */}
      {showFeaturedStrip && (
        <section aria-labelledby="featured-guides-heading" className="mb-12">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2
              id="featured-guides-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Bookmark className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              {labels.featuredHeading}
            </h2>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {labels.featuredSubtitle}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredPosts.map((post) => (
              <article
                key={`featured-${post.slug}`}
                className="flex flex-col justify-between rounded-3xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-slate-900 p-6 shadow-xs hover:border-blue-400 hover:shadow-lg transition-all"
              >
                <div>
                  {post.featuredImage && (
                    <Link href={`${baseBlogPath}/${post.slug}`} className="block mb-4 overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800">
                      <Image
                        src={post.featuredImage}
                        alt={post.featuredImageAlt || post.title}
                        width={1200}
                        height={630}
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="w-full h-auto aspect-[1200/630] object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex items-center justify-between gap-2 text-xs mb-3">
                    <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                      {labels.featuredBadge} · {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    <Link
                      href={`${baseBlogPath}/${post.slug}`}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                  <Link
                    href={`/${post.relatedToolSlug}`}
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600"
                  >
                    {post.relatedToolName}
                  </Link>
                  <Link
                    href={`${baseBlogPath}/${post.slug}`}
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {readLabel} ({post.wordCount.toLocaleString()}
                    {wordsUnit})
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Search + Category Controls */}
      <div
        ref={directoryTopRef}
        className="scroll-mt-24 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6"
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
          {categories.map((cat) => {
            const count = categoryCounts.get(cat) ?? 0;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {cat === "All" ? labels.allCategory : cat} ({count})
              </button>
            );
          })}
          {selectedTag && (
            <button
              type="button"
              onClick={() => {
                setSelectedTag("");
                setCurrentPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 px-3 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 cursor-pointer"
            >
              Tag: #{selectedTag}
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 ps-10 pe-8 py-2.5 text-sm text-slate-900 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCurrentPage(1);
              }}
              aria-label="Clear search"
              className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      {filtered.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            {labels.showingLabel} {startIndex + 1}–{Math.min(startIndex + POSTS_PER_PAGE, filtered.length)} /{" "}
            {filtered.length}
          </span>
          {totalPages > 1 && (
            <span>
              {labels.pageLabel} {safePage} / {totalPages}
            </span>
          )}
        </div>
      )}

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            {labels.noMatchingPosts}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
              setSelectedTag("");
              setCurrentPage(1);
            }}
            className="mt-3 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            {labels.showAllPosts}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedPosts.map((post) => (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs hover:border-blue-400 hover:shadow-lg transition-all"
              >
                <div>
                  {post.featuredImage && (
                    <Link href={`${baseBlogPath}/${post.slug}`} className="block mb-4 overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800">
                      <Image
                        src={post.featuredImage}
                        alt={post.featuredImageAlt || post.title}
                        width={1200}
                        height={630}
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="w-full h-auto aspect-[1200/630] object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex items-center justify-between gap-2 text-xs mb-3">
                    <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    <Link
                      href={`${baseBlogPath}/${post.slug}`}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                  <Link
                    href={`/${post.relatedToolSlug}`}
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600"
                  >
                    {post.relatedToolName}
                  </Link>
                  <Link
                    href={`${baseBlogPath}/${post.slug}`}
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {readLabel} ({post.wordCount.toLocaleString()}{wordsUnit})
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Blog pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                {labels.prevPage}
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  aria-current={pageNum === safePage ? "page" : undefined}
                  aria-label={`${labels.pageLabel} ${pageNum}`}
                  onClick={() => goToPage(pageNum)}
                  className={`h-9 min-w-9 rounded-full px-3 text-xs font-bold transition-colors cursor-pointer ${
                    pageNum === safePage
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {labels.nextPage}
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}

          {filtered.length > POSTS_PER_PAGE && (
            <details className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 text-xs">
              <summary className="cursor-pointer font-bold text-slate-700 dark:text-slate-300 select-none">
                {labels.completeIndexLabel} ({filtered.length})
              </summary>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                {filtered.map((p) => (
                  <li key={`idx-${p.slug}`}>
                    <Link
                      href={`${baseBlogPath}/${p.slug}`}
                      className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline line-clamp-1"
                    >
                      {p.shortTitle || p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}

export type { BlogPost };
