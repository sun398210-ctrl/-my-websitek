"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import type { BlogPost } from "@/lib/blog-types";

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
  wordCount: number;
}

export function BlogDirectoryClient({
  posts,
  initialCategory = "All",
  initialTag = "",
  baseBlogPath = "/blog",
  searchPlaceholder = "Search PDF tutorials & guides...",
  readLabel = "Read",
  wordsUnit = "w",
}: {
  posts: BlogPostCardData[];
  initialCategory?: string;
  initialTag?: string;
  baseBlogPath?: string;
  searchPlaceholder?: string;
  readLabel?: string;
  wordsUnit?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedTag, setSelectedTag] = useState(initialTag);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of posts) set.add(p.category);
    return Array.from(set);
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Search + Category Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
          {selectedTag && (
            <button
              type="button"
              onClick={() => setSelectedTag("")}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 px-3 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 cursor-pointer"
            >
              Tag: #{selectedTag}
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search blog guides"
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-8 py-2.5 text-sm text-slate-900 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            No matching articles found.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
              setSelectedTag("");
            }}
            className="mt-3 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs hover:border-blue-400 hover:shadow-lg transition-all"
            >
              <div>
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
      )}
    </div>
  );
}

export type { BlogPost };
