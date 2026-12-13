export const SUPPORTED_LOCALES = [
  "en",
  "es",
  "fr",
  "de",
  "it",
  "pt",
  "nl",
  "ru",
  "ar",
  "zh",
  "ja",
  "ko",
  "hi",
  "tr",
  "pl",
  "id",
  "th",
  "vi",
  "sv",
  "ca",
  "bg",
  "el",
  "uk",
  "ms",
  "cs",
  "ur",
] as const;

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";

export interface LocaleInfo {
  code: AppLocale;
  englishName: string;
  nativeName: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_LIST: LocaleInfo[] = [
  { code: "en", englishName: "English", nativeName: "English", dir: "ltr" },
  { code: "es", englishName: "Spanish", nativeName: "Español", dir: "ltr" },
  { code: "fr", englishName: "French", nativeName: "Français", dir: "ltr" },
  { code: "de", englishName: "German", nativeName: "Deutsch", dir: "ltr" },
  { code: "it", englishName: "Italian", nativeName: "Italiano", dir: "ltr" },
  { code: "pt", englishName: "Portuguese", nativeName: "Português", dir: "ltr" },
  { code: "nl", englishName: "Dutch", nativeName: "Nederlands", dir: "ltr" },
  { code: "ru", englishName: "Russian", nativeName: "Русский", dir: "ltr" },
  { code: "ar", englishName: "Arabic", nativeName: "العربية", dir: "rtl" },
  { code: "zh", englishName: "Chinese", nativeName: "中文", dir: "ltr" },
  { code: "ja", englishName: "Japanese", nativeName: "日本語", dir: "ltr" },
  { code: "ko", englishName: "Korean", nativeName: "한국어", dir: "ltr" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "tr", englishName: "Turkish", nativeName: "Türkçe", dir: "ltr" },
  { code: "pl", englishName: "Polish", nativeName: "Polski", dir: "ltr" },
  { code: "id", englishName: "Indonesian", nativeName: "Bahasa Indonesia", dir: "ltr" },
  { code: "th", englishName: "Thai", nativeName: "ไทย", dir: "ltr" },
  { code: "vi", englishName: "Vietnamese", nativeName: "Tiếng Việt", dir: "ltr" },
  { code: "sv", englishName: "Swedish", nativeName: "Svenska", dir: "ltr" },
  { code: "ca", englishName: "Catalan", nativeName: "Català", dir: "ltr" },
  { code: "bg", englishName: "Bulgarian", nativeName: "Български", dir: "ltr" },
  { code: "el", englishName: "Greek", nativeName: "Ελληνικά", dir: "ltr" },
  { code: "uk", englishName: "Ukrainian", nativeName: "Українська", dir: "ltr" },
  { code: "ms", englishName: "Malay", nativeName: "Bahasa Melayu", dir: "ltr" },
  { code: "cs", englishName: "Czech", nativeName: "Čeština", dir: "ltr" },
  { code: "ur", englishName: "Urdu", nativeName: "اردو", dir: "rtl" },
];

export function isSupportedLocale(value: string): value is AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function getLocaleInfo(locale: AppLocale): LocaleInfo {
  return LOCALE_LIST.find((l) => l.code === locale) ?? LOCALE_LIST[0];
}

export function isRtlLocale(locale: AppLocale): boolean {
  return getLocaleInfo(locale).dir === "rtl";
}
