"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Globe } from "lucide-react";
import type { BlogLanguageLink } from "@/lib/localized-blog";

interface BlogLanguageSwitcherProps {
  links: BlogLanguageLink[];
  label: string;
  showAllLabel: string;
  hideLabel: string;
}

const PINNED_COUNT = 6;

export function BlogLanguageSwitcher({
  links,
  label,
  showAllLabel,
  hideLabel,
}: BlogLanguageSwitcherProps) {
  const [expanded, setExpanded] = useState(false);

  if (!links || links.length <= 1) return null;

  const pinned = links.slice(0, PINNED_COUNT);
  const currentInPinned = pinned.some((l) => l.isCurrent);
  const currentItem = !currentInPinned ? links.find((l) => l.isCurrent) : undefined;
  const visibleQuick = currentItem ? [...pinned.slice(0, PINNED_COUNT - 1), currentItem] : pinned;
  const quickSet = new Set(visibleQuick.map((l) => l.locale));
  const extraLinks = links.filter((l) => !quickSet.has(l.locale));

  return (
    <div
      dir="ltr"
      className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 mr-1">
            <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            {label}
          </span>
          {visibleQuick.map((item) => (
            <Link
              key={item.locale}
              href={item.href}
              hrefLang={item.locale}
              aria-current={item.isCurrent ? "page" : undefined}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                item.isCurrent
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
              }`}
            >
              <span className="uppercase text-[10px] opacity-80">{item.locale}</span>
              <span>{item.nativeName}</span>
            </Link>
          ))}
        </div>

        {extraLinks.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
          >
            <span>{expanded ? hideLabel : showAllLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Render all remaining language anchor links in SSR HTML for crawlability */}
      {extraLinks.length > 0 && (
        <div
          className={
            expanded
              ? "mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5"
              : "sr-only"
          }
        >
          {extraLinks.map((item) => (
            <Link
              key={item.locale}
              href={item.href}
              hrefLang={item.locale}
              tabIndex={expanded ? undefined : -1}
              aria-current={item.isCurrent ? "page" : undefined}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <span className="uppercase text-[10px] opacity-75">{item.locale}</span>
              <span>{item.nativeName}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
