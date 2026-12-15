"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Wrench, X } from "lucide-react";

export interface FaqEntry {
  q: string;
  a: string;
  category:
    | "Privacy & Security"
    | "File Limits & Formats"
    | "Conversion & OCR"
    | "Editing & Forms"
    | "Troubleshooting";
  relatedHref?: string;
  relatedLabel?: string;
}

const CATEGORIES: Array<"All" | FaqEntry["category"]> = [
  "All",
  "Privacy & Security",
  "File Limits & Formats",
  "Conversion & OCR",
  "Editing & Forms",
  "Troubleshooting",
];

export function FaqHelpCenterClient({ items }: { items: FaqEntry[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | FaqEntry["category"]>("All");

  const counts = useMemo(() => {
    const map = new Map<string, number>([["All", items.length]]);
    for (const item of items) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return `${item.q} ${item.a} ${item.category} ${item.relatedLabel ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [items, query, selectedCategory]);

  return (
    <div>
      {/* Search + Category Controls */}
      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search privacy, OCR, file size limits, QPDF, redaction, or errors..."
            aria-label="Search help center questions"
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-11 pr-10 py-3 text-sm text-slate-900 dark:text-white shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="FAQ categories">
          {CATEGORIES.map((cat) => {
            const count = counts.get(cat) ?? 0;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable FAQ Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No matching questions found for &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mt-3 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Show All {items.length} Questions
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
            >
              <summary className="cursor-pointer list-none flex items-start justify-between gap-4 text-base font-bold text-slate-900 dark:text-white">
                <div className="space-y-1.5">
                  <span className="inline-block rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                    {item.category}
                  </span>
                  <div className="leading-snug">{item.q}</div>
                </div>
                <span
                  aria-hidden="true"
                  className="text-blue-600 dark:text-blue-400 text-xl font-normal group-open:rotate-45 transition-transform shrink-0 mt-1"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.a}
              </p>
              {item.relatedHref && item.relatedLabel && (
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    href={item.relatedHref}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {item.relatedLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </details>
          ))}
        </div>
      )}

      {/* Troubleshooting Quick Reference Matrix */}
      <section
        id="troubleshooting"
        className="scroll-mt-24 mt-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          <Wrench className="w-4 h-4" aria-hidden="true" />
          Error Troubleshooting Matrix
        </div>
        <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
          Common PDF Issues &amp; Immediate Fixes
        </h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                Scanned PDF returns empty Word or Excel text
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Image-only scans lack embedded character layers. Recognize text first using Tesseract WASM.
              </p>
            </div>
            <Link
              href="/ocr-pdf"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              Open OCR PDF <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                Password-protected file blocked during edit or merge
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Decrypt owner or user locks cleanly first with your authorized password.
              </p>
            </div>
            <Link
              href="/unlock-pdf"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              Open Unlock PDF <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                File too large or mobile browser slows down
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Split multi-hundred-page packets into chunks or compress heavy scans before running multi-step tools.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/split-pdf"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Split PDF <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/compress-pdf"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Compress PDF <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                Permanent removal of sensitive SSN, bank, or legal text
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Never rely on surface whiteout boxes—rasterize the redacted page regions permanently.
              </p>
            </div>
            <Link
              href="/redact-pdf"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              Open Redact PDF <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
