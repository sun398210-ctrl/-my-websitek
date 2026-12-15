import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";
import {
  DEFAULT_LOCALE,
  getLocaleInfo,
  isRtlLocale,
  isSupportedLocale,
  LOCALE_LIST,
  SUPPORTED_LOCALES,
} from "@/i18n/locales";
import { loadLocaleMessages } from "@/i18n/load-messages";
import { enMessages } from "@/i18n/messages/en";
import {
  isTopTranslatedTool,
  TOP_TRANSLATED_TOOL_SLUGS,
} from "@/i18n/useToolTranslation";

function collectLeafStrings(
  value: unknown,
  prefix = ""
): Array<{ path: string; text: string }> {
  if (typeof value === "string") {
    return [{ path: prefix, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) =>
      collectLeafStrings(item, `${prefix}.${idx}`)
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, child]) =>
        collectLeafStrings(child, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [];
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{([a-zA-Z0-9_]+)\}/g) ?? [];
  return [...new Set(matches)].sort();
}

describe("i18n multi-language support", () => {
  it("configures 26 unique supported locales with English default and Arabic/Urdu RTL", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(SUPPORTED_LOCALES).toHaveLength(26);
    expect(LOCALE_LIST).toHaveLength(26);
    expect(new Set(SUPPORTED_LOCALES).size).toBe(26);

    expect(isRtlLocale("ar")).toBe(true);
    expect(isRtlLocale("ur")).toBe(true);
    for (const code of SUPPORTED_LOCALES) {
      if (code !== "ar" && code !== "ur") {
        expect(isRtlLocale(code)).toBe(false);
      }
      const info = getLocaleInfo(code);
      expect(info.nativeName.trim().length).toBeGreaterThan(0);
      expect(info.englishName.trim().length).toBeGreaterThan(0);
      expect(isSupportedLocale(code)).toBe(true);
    }
    expect(isSupportedLocale("xx")).toBe(false);
  });

  it("includes all top 8 PDF tools in TOP_TRANSLATED_TOOL_SLUGS", () => {
    const expected = [
      "pdf-to-word",
      "word-to-pdf",
      "merge-pdf",
      "compress-pdf",
      "split-pdf",
      "jpg-to-pdf",
      "pdf-to-jpg",
      "pdf-to-excel",
    ];
    expect(TOP_TRANSLATED_TOOL_SLUGS.size).toBe(8);
    for (const slug of expected) {
      expect(isTopTranslatedTool(slug)).toBe(true);
    }
    expect(isTopTranslatedTool("edit-pdf")).toBe(false);
  });

  it("loads every locale with matching keys, non-empty strings, and preserved ICU placeholders", async () => {
    const enLeaves = collectLeafStrings(enMessages);
    const enMap = new Map(enLeaves.map((entry) => [entry.path, entry.text]));

    const allDiffs: string[] = [];

    for (const locale of SUPPORTED_LOCALES) {
      const messages = await loadLocaleMessages(locale);
      const leaves = collectLeafStrings(messages);
      const localeMap = new Map(leaves.map((entry) => [entry.path, entry.text]));

      const missing = [...enMap.keys()].filter((k) => !localeMap.has(k));
      const extra = [...localeMap.keys()].filter((k) => !enMap.has(k));
      if (missing.length || extra.length) {
        allDiffs.push(
          `${locale}: missing=[${missing.join(", ")}] extra=[${extra.join(", ")}]`
        );
      }

      for (const [path, enText] of enMap) {
        const localizedText = localeMap.get(path);
        if (!localizedText) continue;
        expect(
          localizedText.trim().length,
          `Empty translation at "${path}" in ${locale}`
        ).toBeGreaterThan(0);

        const enVars = extractPlaceholders(enText);
        const locVars = extractPlaceholders(localizedText);
        if (enVars.join(",") !== locVars.join(",")) {
          allDiffs.push(
            `${locale} placeholder mismatch at "${path}": expected {${enVars.join(",")}} got {${locVars.join(",")}}`
          );
        }
      }
    }

    expect(allDiffs, allDiffs.join("\n")).toEqual([]);

    for (const locale of SUPPORTED_LOCALES) {
      const messages = await loadLocaleMessages(locale);
      // Verify next-intl translator formats parameterized messages & nested arrays cleanly
      const tNav = createTranslator({ locale, messages, namespace: "nav" });
      expect(tNav("freeLeft", { remaining: 48, limit: 50 })).toContain("48");
      expect(tNav("browseAllTools", { count: 46 })).toContain("46");

      const tTools = createTranslator({ locale, messages, namespace: "tools" });
      expect(tTools("pdf-to-word.steps.0.title").length).toBeGreaterThan(0);
      expect(tTools("pdf-to-excel.faqs.1.answer").length).toBeGreaterThan(0);

      const tHome = createTranslator({ locale, messages, namespace: "home" });
      expect(tHome("faqs.5.question").length).toBeGreaterThan(0);
    }
  });
});
