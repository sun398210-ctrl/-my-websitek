"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { NextIntlClientProvider } from "next-intl";
import {
  DEFAULT_LOCALE,
  getLocaleInfo,
  isRtlLocale,
  isSupportedLocale,
  type AppLocale,
} from "./locales";
import { loadLocaleMessages } from "./load-messages";
import { enMessages, type AppMessages } from "./messages/en";

export const LOCALE_STORAGE_KEY = "pdfc7_locale";
export const LOCALE_COOKIE_KEY = "pdfc7_locale";

interface I18nContextValue {
  locale: AppLocale;
  dir: "ltr" | "rtl";
  isSwitching: boolean;
  setLocale: (next: AppLocale) => Promise<void>;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  dir: "ltr",
  isSwitching: false,
  setLocale: async () => {},
});

function readSavedLocale(): AppLocale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && isSupportedLocale(stored)) return stored;
    const match = document.cookie.match(/(?:^|;\s*)pdfc7_locale=([a-z]{2})/);
    if (match?.[1] && isSupportedLocale(match[1])) return match[1];
  } catch {
    // Ignore storage access errors in restricted modes
  }
  return DEFAULT_LOCALE;
}

function persistLocale(locale: AppLocale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.cookie = `${LOCALE_COOKIE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
  initialMessages = enMessages,
}: {
  children: React.ReactNode;
  initialLocale?: AppLocale;
  initialMessages?: AppMessages;
}) {
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale);
  const [messages, setMessages] = useState<AppMessages>(initialMessages);
  const [isSwitching, setIsSwitching] = useState(false);

  const cacheRef = useRef<Map<AppLocale, AppMessages>>(
    new Map<AppLocale, AppMessages>([
      [DEFAULT_LOCALE, enMessages],
      [initialLocale, initialMessages],
    ])
  );
  const requestIdRef = useRef(0);

  const applyLocale = useCallback(async (target: AppLocale, save = true) => {
    const requestId = ++requestIdRef.current;

    if (save) {
      persistLocale(target);
    }

    const cached = cacheRef.current.get(target);
    if (cached) {
      setMessages(cached);
      setLocaleState(target);
      setIsSwitching(false);
      return;
    }

    setIsSwitching(true);
    try {
      const loaded = await loadLocaleMessages(target);
      cacheRef.current.set(target, loaded);
      if (requestIdRef.current === requestId) {
        setMessages(loaded);
        setLocaleState(target);
      }
    } finally {
      if (requestIdRef.current === requestId) {
        setIsSwitching(false);
      }
    }
  }, []);

  // Hydrate saved browser preference cleanly after initial SSR match (when on English root routes)
  useEffect(() => {
    let active = true;
    if (initialLocale !== DEFAULT_LOCALE) return;
    const saved = readSavedLocale();
    if (saved === DEFAULT_LOCALE) return;

    loadLocaleMessages(saved)
      .then((loaded) => {
        if (!active) return;
        cacheRef.current.set(saved, loaded);
        setMessages(loaded);
        setLocaleState(saved);
      })
      .catch(() => {
        // Fallback remains English cleanly
      });

    return () => {
      active = false;
    };
  }, [initialLocale]);

  // Synchronize <html lang> and <html dir> attributes
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback(
    async (next: AppLocale) => {
      await applyLocale(next, true);
    },
    [applyLocale]
  );

  const dir = getLocaleInfo(locale).dir;

  return (
    <I18nContext.Provider value={{ locale, dir, isSwitching, setLocale }}>
      <NextIntlClientProvider
        locale={locale}
        messages={messages}
        timeZone="UTC"
      >
        {children}
      </NextIntlClientProvider>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
