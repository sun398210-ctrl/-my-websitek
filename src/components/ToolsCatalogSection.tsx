"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Search, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  isTopTranslatedTool,
  useTranslatedToolLabel,
} from "@/i18n/useToolTranslation";
import {
  searchTools,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolCategoryId,
  type ToolDefinition,
} from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";

interface ToolsCatalogSectionProps {
  initialQuery?: string;
  initialCategory?: ToolCategoryId | "all";
  syncSearchParams?: boolean;
  heading?: string;
  subtitle?: string;
  id?: string;
  maxInitialAll?: number;
  compactTop?: boolean;
}

const VALID_CATEGORY_IDS = new Set<string>(TOOL_CATEGORIES.map((c) => c.id));

function ToolsQueryParamSync({
  onSync,
}: {
  onSync: (q: string | null, category: ToolCategoryId | null) => void;
}) {
  const searchParams = useSearchParams();
  const qParam = searchParams.get("q");
  const catParam = searchParams.get("category");

  useEffect(() => {
    const validCat =
      catParam && VALID_CATEGORY_IDS.has(catParam)
        ? (catParam as ToolCategoryId)
        : null;
    if (qParam !== null || validCat !== null) {
      onSync(qParam, validCat);
    }
  }, [qParam, catParam, onSync]);

  return null;
}

function CatalogToolCard({ tool }: { tool: ToolDefinition }) {
  const tHome = useTranslations("home");
  const { name, tagline } = useTranslatedToolLabel(tool);

  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md hover:-translate-y-0.5 transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2.5 sm:mb-3">
        <div
          className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor} group-hover:scale-105 transition-transform`}
        >
          <ToolIcon slug={tool.slug} className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
        </div>
        {tool.processingMode === "hybrid-ai" ? (
          <span
            title={tHome("badgeHybridAi")}
            className="inline-flex items-center gap-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-cyan-700 dark:text-cyan-300 shrink-0"
          >
            <Sparkles className="w-2.5 h-2.5" />
            AI
          </span>
        ) : (
          <span
            title={tHome("badgeLocal")}
            className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0"
          >
            <Lock className="w-2.5 h-2.5" />
            {tHome("badgeLocal")}
          </span>
        )}
      </div>

      <h3 className="text-[13px] sm:text-[15px] font-bold leading-snug text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {name}
      </h3>
      <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">
        {tagline}
      </p>

      <div className="mt-2.5 flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-slate-400 dark:text-slate-500">
        <span className="truncate">
          {tool.fromLabel} → {tool.toLabel}
        </span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
}

export function ToolsCatalogSection({
  initialQuery = "",
  initialCategory = "all",
  syncSearchParams = false,
  heading,
  subtitle,
  id = "all-tools",
  maxInitialAll,
  compactTop = false,
}: ToolsCatalogSectionProps) {
  const tHome = useTranslations("home");
  const tCat = useTranslations("categories");
  const tTools = useTranslations("tools");

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId | "all">(
    initialCategory
  );
  const [expandedAll, setExpandedAll] = useState(false);

  const handleQuerySync = useCallback(
    (q: string | null, category: ToolCategoryId | null) => {
      if (q !== null) setQuery(q);
      if (category !== null) setSelectedCategory(category);
    },
    []
  );

  const resolvedHeading = heading ?? tHome("allToolsTitle");
  const resolvedSubtitle = subtitle ?? tHome("allToolsSubtitle");

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    let byQuery = TOOLS;
    if (q) {
      const englishMatched = new Set(searchTools(q).map((t) => t.slug));
      byQuery = TOOLS.filter((tool) => {
        if (englishMatched.has(tool.slug)) return true;
        if (isTopTranslatedTool(tool.slug)) {
          const localName = tTools(`${tool.slug}.name`).toLowerCase();
          const localTagline = tTools(`${tool.slug}.tagline`).toLowerCase();
          return localName.includes(q) || localTagline.includes(q);
        }
        return false;
      });
    }
    if (selectedCategory === "all") return byQuery;
    return byQuery.filter((t) => t.category === selectedCategory);
  }, [query, selectedCategory, tTools]);

  return (
    <section
      id={id}
      className={`mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 scroll-mt-20 ${
        compactTop ? "pt-3 pb-10 sm:pt-4 sm:pb-12" : "py-10 sm:py-12"
      }`}
    >
      {syncSearchParams && (
        <Suspense fallback={null}>
          <ToolsQueryParamSync onSync={handleQuerySync} />
        </Suspense>
      )}
      {compactTop ? (
        <h2 className="sr-only">{resolvedHeading}</h2>
      ) : (
        <div className="text-center max-w-3xl mx-auto mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {resolvedHeading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {resolvedSubtitle}
          </p>
        </div>
      )}

      {/* Centered iLovePDF-style Category Filter Tabs + Compact Search */}
      <div className={`flex flex-col items-center ${compactTop ? "gap-3 mb-5 sm:mb-6" : "gap-4 mb-8"}`}>
        <div
          role="tablist"
          aria-label={tHome("allToolsTitle")}
          className={
            compactTop
              ? "flex w-full max-w-full flex-nowrap overflow-x-auto sm:flex-wrap items-center justify-start sm:justify-center gap-1.5 sm:gap-2 pb-1"
              : "flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
          }
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              selectedCategory === "all"
                ? "bg-slate-900 dark:bg-blue-600 text-white shadow-sm"
                : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
            }`}
          >
            {tHome("allTab", { count: TOOLS.length })}
          </button>

          {TOOL_CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
                }`}
              >
                {tCat(cat.id)} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tHome("searchToolsPlaceholder")}
            aria-label={tHome("searchToolsPlaceholder")}
            className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 shadow-2xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={tHome("resetFilters")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filtered Grid */}
      {filteredTools.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-10 text-center">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            {tHome("noToolsMatched")} &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tHome("noToolsHint")}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
          >
            {tHome("resetFilters")}
          </button>
        </div>
      ) : !maxInitialAll && selectedCategory === "all" && !query.trim() ? (
        <div className={compactTop ? "space-y-6" : "space-y-8"}>
          {TOOL_CATEGORIES.map((cat) => {
            const catTools = filteredTools.filter((t) => t.category === cat.id);
            if (catTools.length === 0) return null;
            return (
              <div
                key={cat.id}
                id={`cat-${cat.id}`}
                className="scroll-mt-24 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      {tCat(cat.id)}
                    </h3>
                    <span className="rounded-full bg-blue-100 dark:bg-blue-950/70 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                      {catTools.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {tHome("openAction")} →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {catTools.map((tool) => (
                    <CatalogToolCard key={tool.slug} tool={tool} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {(maxInitialAll &&
            !expandedAll &&
            selectedCategory === "all" &&
            !query.trim()
              ? filteredTools.slice(0, maxInitialAll)
              : filteredTools
            ).map((tool) => (
              <CatalogToolCard key={tool.slug} tool={tool} />
            ))}
          </div>

          {maxInitialAll &&
            !expandedAll &&
            selectedCategory === "all" &&
            !query.trim() &&
            filteredTools.length > maxInitialAll && (
              <div className="mt-8 space-y-5">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {TOOL_CATEGORIES.map((cat) => {
                    const count = TOOLS.filter((t) => t.category === cat.id).length;
                    return (
                      <Link
                        key={`home-cat-${cat.id}`}
                        href={`/tools?category=${cat.id}`}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-center hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {tCat(cat.id)}
                        </div>
                        <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                          {count} tools →
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedAll(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Show All {filteredTools.length} PDF Tools
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <Link
                    href="/tools"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400"
                  >
                    Open Full Tools Directory
                  </Link>
                </div>

                <details className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 text-xs">
                  <summary className="cursor-pointer font-bold text-slate-700 dark:text-slate-300 select-none">
                    Complete PDF Tools Index ({TOOLS.length})
                  </summary>
                  <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                    {TOOLS.map((tool) => (
                      <li key={`home-idx-${tool.slug}`}>
                        <Link
                          href={`/${tool.slug}`}
                          className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
        </>
      )}
    </section>
  );
}
