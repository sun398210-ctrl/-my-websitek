"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Globe, Loader2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { getLocaleInfo, LOCALE_LIST, type AppLocale } from "@/i18n/locales";
import { useI18n } from "@/i18n/I18nProvider";

interface LanguageSwitcherProps {
  variant?: "desktop" | "mobile";
  onSelectComplete?: () => void;
}

export function LanguageSwitcher({
  variant = "desktop",
  onSelectComplete,
}: LanguageSwitcherProps) {
  const { locale, dir, isSwitching, setLocale } = useI18n();
  const tNav = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLInputElement>(null);

  const currentInfo = getLocaleInfo(locale);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      const inDesktop = containerRef.current?.contains(target) ?? false;
      const inMobileSheet = mobileSheetRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobileSheet) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      if (window.innerWidth >= 768) {
        desktopSearchRef.current?.focus();
      }
    }, 30);
    return () => window.clearTimeout(id);
  }, [open]);

  const filteredLocales = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCALE_LIST;
    return LOCALE_LIST.filter(
      (item) =>
        item.englishName.toLowerCase().includes(q) ||
        item.nativeName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = async (nextLocale: AppLocale) => {
    await setLocale(nextLocale);
    setOpen(false);
    setQuery("");
    onSelectComplete?.();
  };

  if (variant === "mobile") {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-2.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{tNav("languageLabel")}:</span>
            <span className="text-blue-600 dark:text-blue-400">
              {currentInfo.nativeName}
            </span>
          </div>
          {isSwitching && <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />}
        </div>
        <select
          aria-label={tNav("languageLabel")}
          value={locale}
          onChange={(e) => {
            const val = e.target.value as AppLocale;
            void handleSelect(val);
          }}
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {LOCALE_LIST.map((item) => (
            <option key={item.code} value={item.code}>
              {item.code.toUpperCase()} — {item.nativeName} ({item.englishName})
            </option>
          ))}
        </select>
      </div>
    );
  }

  const renderLocaleRows = (compact: boolean) =>
    filteredLocales.map((item) => {
      const selected = item.code === locale;
      return (
        <button
          key={item.code}
          type="button"
          role="option"
          aria-selected={selected}
          onClick={() => void handleSelect(item.code)}
          className={`w-full flex items-center justify-between gap-2.5 rounded-xl text-left transition-colors cursor-pointer ${
            compact ? "px-2.5 py-2" : "px-3 py-2.5"
          } ${
            selected
              ? "bg-blue-600 text-white"
              : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <span
            className={`inline-flex shrink-0 items-center justify-center rounded-md border font-mono font-bold uppercase tracking-wider ${
              compact ? "h-6 w-8 text-[10px]" : "h-7 w-9 text-[11px]"
            } ${
              selected
                ? "border-blue-400/60 bg-blue-500/40 text-white"
                : "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            {item.code}
          </span>

          <div className="flex-1 min-w-0">
            <div
              className={`font-semibold leading-snug break-words ${
                compact ? "text-xs" : "text-sm"
              }`}
            >
              {item.nativeName}
            </div>
            <div
              className={`leading-snug break-words ${
                compact ? "text-[11px]" : "text-xs"
              } ${
                selected
                  ? "text-blue-100"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {item.englishName}
            </div>
          </div>

          {selected && (
            <Check
              className={`shrink-0 ${compact ? "w-3.5 h-3.5" : "w-4 h-4"}`}
            />
          )}
        </button>
      );
    });

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${tNav("languageLabel")}: ${currentInfo.englishName}`}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          open
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        }`}
      >
        {isSwitching ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
        ) : (
          <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
        )}
        <span className="hidden xl:inline max-w-[88px] truncate">
          {currentInfo.nativeName}
        </span>
        <span className="xl:hidden uppercase">{currentInfo.code}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Tablet & Desktop Popover (>= 768px): fixed 280px width, right-aligned (left-aligned for RTL), max-h-[400px] */}
      {open && (
        <div
          data-testid="lang-desktop-dropdown"
          className={`hidden md:flex flex-col absolute top-full mt-2 w-[280px] max-w-[calc(100vw-1rem)] max-h-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl z-50 overflow-hidden ${
            dir === "rtl" ? "left-0" : "right-0"
          }`}
        >
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={desktopSearchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tNav("searchLanguages")}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div
            role="listbox"
            aria-label={tNav("languageLabel")}
            className="flex-1 overflow-y-auto overscroll-contain p-1.5 space-y-0.5"
          >
            {filteredLocales.length > 0 ? (
              renderLocaleRows(true)
            ) : (
              <div className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No languages found
              </div>
            )}
          </div>

          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[10px] leading-snug text-slate-500 dark:text-slate-400 shrink-0">
            {tNav("translationScopeNote")}
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet (< 768px): portaled to body to escape sticky header backdrop-filter containing block */}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            />

            <div
              ref={mobileSheetRef}
              data-testid="lang-mobile-sheet"
              dir={dir}
              className="relative z-10 w-full max-h-[70vh] rounded-t-3xl border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mt-2.5 shrink-0" />

              <div className="flex items-center justify-between gap-3 px-4 py-2.5 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {tNav("languageLabel")}
                  </span>
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300 shrink-0">
                    {currentInfo.code.toUpperCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-full p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={tNav("searchLanguages")}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div
                role="listbox"
                aria-label={tNav("languageLabel")}
                className="flex-1 overflow-y-auto overscroll-contain px-3 py-2 space-y-1 pb-5"
              >
                {filteredLocales.length > 0 ? (
                  renderLocaleRows(false)
                ) : (
                  <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No languages found
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 text-[11px] leading-snug text-slate-500 dark:text-slate-400 shrink-0">
                {tNav("translationScopeNote")}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
