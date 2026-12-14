import { describe, expect, it } from "vitest";
import { BLOG_POSTS, CORE_SEO_ARTICLES, evaluateBlogPostQuality } from "@/lib/blog";
import {
  NON_ENGLISH_LOCALES,
  evaluateLocalizedBlogQuality,
  getAllLocalizedBlogEntries,
  getBlogLanguageAlternates,
  getLocalizedBlogFileBySourceSlug,
} from "@/lib/localized-blog";

describe("Blog Quality & 1,000–1,500 Word Gate Across All Posts", () => {
  it("contains all 20 core articles and 26 total unique published articles", () => {
    expect(CORE_SEO_ARTICLES).toHaveLength(20);
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(26);
    const slugs = new Set(BLOG_POSTS.map((a) => a.slug));
    expect(slugs.size).toBe(BLOG_POSTS.length);
  });

  for (const article of BLOG_POSTS) {
    it(`meets 1,000–1,500 words and SEO criteria for "${article.slug}"`, () => {
      const report = evaluateBlogPostQuality(article);
      console.info(
        `[Article Audit] ${article.id} (${article.slug}): ${report.wordCount} words`
      );
      expect(report.wordCount).toBeGreaterThanOrEqual(1000);
      expect(report.wordCount).toBeLessThanOrEqual(1500);
      expect(report.issues).toEqual([]);
      expect(report.passed).toBe(true);
    });
  }
});

describe("Localized 26-Language Blog SEO & Quality Gate", () => {
  it("keeps unique localized slugs per language and complete hreflang maps", () => {
    const entries = getAllLocalizedBlogEntries();
    expect(entries.length).toBeGreaterThanOrEqual(75);

    const seenByLocale = new Map<string, Set<string>>();
    const sourceSlugsWithTranslations = new Set<string>();

    for (const item of entries) {
      sourceSlugsWithTranslations.add(item.sourceSlug);
      const bucket = seenByLocale.get(item.locale) ?? new Set<string>();
      expect(bucket.has(item.slug)).toBe(false);
      bucket.add(item.slug);
      seenByLocale.set(item.locale, bucket);
    }

    for (const sourceSlug of sourceSlugsWithTranslations) {
      const file = getLocalizedBlogFileBySourceSlug(sourceSlug);
      expect(file).toBeDefined();
      for (const loc of NON_ENGLISH_LOCALES) {
        const entry = file?.translations[loc];
        expect(entry).toBeDefined();
        if (!entry) continue;
        const quality = evaluateLocalizedBlogQuality(entry);
        expect(quality.issues).toEqual([]);
        expect(quality.passed).toBe(true);
        if (loc === "ur") {
          const text = JSON.stringify(entry);
          expect(/[\u0600-\u06FF]/.test(text)).toBe(true);
          expect(/\b(kaise|karen|karna|mein|banayen|tarika)\b/i.test(text)).toBe(true);
        }
      }
      const alternates = getBlogLanguageAlternates(sourceSlug);
      expect(alternates?.en).toBe(`https://pdf-converter7.vercel.app/blog/${sourceSlug}`);
      expect(alternates?.["x-default"]).toBe(`https://pdf-converter7.vercel.app/blog/${sourceSlug}`);
      expect(Object.keys(alternates ?? {})).toHaveLength(27); // 26 languages + x-default
    }
  });
});
