"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Loader2, Search } from "lucide-react";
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
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentInfo = getLocaleInfo(locale);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(id);
    }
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
            <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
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
              {item.nativeName} ({item.englishName})
            </option>
          ))}
        </select>
      </div>
    );
  }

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
        <span className="hidden xl:inline max-w-[84px] truncate">
          {currentInfo.nativeName}
        </span>
        <span className="xl:hidden uppercase">{currentInfo.code}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={tNav("languageLabel")}
          className={`absolute top-full mt-2 w-[340px] sm:w-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-2xl z-50 ${
            dir === "rtl" ? "left-0" : "right-0"
          }`}
        >
          <div className="mb-2.5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tNav("searchLanguages")}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-1 max-h-[320px] overflow-y-auto pr-0.5">
            {filteredLocales.map((item) => {
              const selected = item.code === locale;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => void handleSelect(item.code)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? "bg-blue-600 text-white font-bold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{item.nativeName}</div>
                    <div
                      className={`truncate text-[10px] ${
                        selected
                          ? "text-blue-100"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {item.englishName}
                    </div>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
