import { describe, expect, it } from "vitest";
import { CORE_SEO_ARTICLES, evaluateBlogPostQuality } from "@/lib/blog";

describe("20 Core SEO Articles Quality & Word Count Gate", () => {
  it("contains all 20 unique core SEO article topics", () => {
    expect(CORE_SEO_ARTICLES).toHaveLength(20);
    const slugs = new Set(CORE_SEO_ARTICLES.map((a) => a.slug));
    expect(slugs.size).toBe(20);
  });

  for (const article of CORE_SEO_ARTICLES) {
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
