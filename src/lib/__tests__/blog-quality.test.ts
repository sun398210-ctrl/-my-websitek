import { describe, expect, it } from "vitest";
import { BLOG_POSTS, CORE_SEO_ARTICLES, evaluateBlogPostQuality } from "@/lib/blog";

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
