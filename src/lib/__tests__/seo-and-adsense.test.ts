import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BLOG_POSTS } from "@/lib/blog";
import { formatSeoTitle } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";
import type { ToolDefinition } from "@/lib/tools-types";

function extractWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function getToolProseText(tool: ToolDefinition): string {
  const parts: string[] = [
    tool.h1,
    tool.tagline,
    tool.description,
    ...tool.steps.flatMap((s) => [s.title, s.detail]),
    ...tool.seoSections.flatMap((sec) => [
      sec.heading,
      ...sec.paragraphs,
      ...(sec.bullets ?? []),
    ]),
    ...tool.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ];
  return parts.join(" ");
}

function buildShingles(words: string[], n = 5): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i <= words.length - n; i++) {
    out.add(words.slice(i, i + n).join(" "));
  }
  return out;
}

function computeContainment(a: Set<string>, b: Set<string>): number {
  const minSize = Math.min(a.size, b.size);
  if (minSize === 0) return 0;
  let shared = 0;
  for (const gram of a) {
    if (b.has(gram)) shared++;
  }
  return shared / minSize;
}

describe("PDF Tools SEO Uniqueness & AdSense 300+ Word Gate", () => {
  it("contains all 46 canonical tools with unique slugs, H1s, titles, and meta descriptions", () => {
    expect(TOOLS).toHaveLength(46);

    const slugs = new Set<string>();
    const h1s = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const tool of TOOLS) {
      expect(slugs.has(tool.slug), `Duplicate tool slug: ${tool.slug}`).toBe(false);
      slugs.add(tool.slug);

      const cleanH1 = tool.h1.trim().toLowerCase();
      expect(h1s.has(cleanH1), `Duplicate H1 on ${tool.slug}: ${tool.h1}`).toBe(false);
      h1s.add(cleanH1);

      const { renderedTitle } = formatSeoTitle(tool.seoTitle);
      expect(
        renderedTitle.length,
        `Rendered title too long (>60) on ${tool.slug}: ${renderedTitle}`
      ).toBeLessThanOrEqual(60);
      const cleanTitle = renderedTitle.toLowerCase();
      expect(titles.has(cleanTitle), `Duplicate title on ${tool.slug}: ${renderedTitle}`).toBe(false);
      titles.add(cleanTitle);

      const cleanDesc = tool.seoDescription.trim().toLowerCase();
      expect(cleanDesc.length, `Missing description on ${tool.slug}`).toBeGreaterThanOrEqual(80);
      expect(descriptions.has(cleanDesc), `Duplicate description on ${tool.slug}`).toBe(false);
      descriptions.add(cleanDesc);
    }
  });

  for (const tool of TOOLS) {
    it(`has >= 300 original tool-specific words for "/${tool.slug}"`, () => {
      const words = extractWords(getToolProseText(tool));
      expect(
        words.length,
        `Tool /${tool.slug} only has ${words.length} unique words (< 300 AdSense minimum)`
      ).toBeGreaterThanOrEqual(300);
    });
  }

  it("keeps cross-tool 5-gram content overlap below 12% across all pairs", () => {
    const shingles = TOOLS.map((tool) => ({
      slug: tool.slug,
      grams: buildShingles(extractWords(getToolProseText(tool))),
    }));

    for (let i = 0; i < shingles.length; i++) {
      for (let j = i + 1; j < shingles.length; j++) {
        const overlap = computeContainment(shingles[i].grams, shingles[j].grams);
        expect(
          overlap,
          `Excessive overlap (${(overlap * 100).toFixed(1)}%) between ${shingles[i].slug} and ${shingles[j].slug}`
        ).toBeLessThan(0.12);
      }
    }
  });
});

describe("Blog Metadata Uniqueness & Duplicate Content Prevention", () => {
  it("keeps unique H1 titles, rendered SEO titles, meta descriptions, and low overlap across English posts", () => {
    const titles = new Set<string>();
    const h1s = new Set<string>();
    const descriptions = new Set<string>();
    const shingles = BLOG_POSTS.map((post) => ({
      slug: post.slug,
      grams: buildShingles(
        extractWords(
          [
            post.title,
            post.excerpt,
            ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])]),
          ].join(" ")
        )
      ),
    }));

    for (const post of BLOG_POSTS) {
      const h1 = post.title.trim().toLowerCase();
      expect(h1s.has(h1), `Duplicate blog H1: ${post.slug}`).toBe(false);
      h1s.add(h1);

      const { renderedTitle } = formatSeoTitle(post.seoTitle);
      const t = renderedTitle.toLowerCase();
      expect(titles.has(t), `Duplicate blog SEO title: ${post.slug}`).toBe(false);
      titles.add(t);

      const d = post.seoDescription.trim().toLowerCase();
      expect(descriptions.has(d), `Duplicate blog description: ${post.slug}`).toBe(false);
      descriptions.add(d);
    }

    for (let i = 0; i < shingles.length; i++) {
      for (let j = i + 1; j < shingles.length; j++) {
        const overlap = computeContainment(shingles[i].grams, shingles[j].grams);
        expect(
          overlap,
          `Blog overlap ${(overlap * 100).toFixed(1)}% between ${shingles[i].slug} and ${shingles[j].slug}`
        ).toBeLessThan(0.08);
      }
    }
  });
});

describe("Duplicate Route Cleanup & Clean XML Sitemap", () => {
  it("removed all 13 redundant legacy route folders", () => {
    const appDir = path.resolve(process.cwd(), "src/app");
    const removedFolders = [
      "blog/how-to-convert-pdf-to-word",
      "pdf-to-word",
      "word-to-pdf",
      "jpg-to-pdf",
      "pdf-to-jpg",
      "compress-pdf",
      "merge-pdf",
      "split-pdf",
      "pdf-to-excel",
      "pdf-to-text",
      "privacy",
      "terms",
      "tools/[slug]",
    ];

    for (const rel of removedFolders) {
      expect(fs.existsSync(path.join(appDir, rel)), `Legacy route still exists: src/app/${rel}`).toBe(
        false
      );
    }
  });

  it("emits strictly unique canonical URLs including localized blog hubs and zero legacy redirects", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    const uniqueUrls = new Set(urls);

    expect(uniqueUrls.size).toBe(urls.length);
    expect(urls).toHaveLength(1410);
    expect(urls.some((u) => /\/(privacy|terms|en\/blog)$/.test(u))).toBe(false);
    expect(urls.some((u) => u.endsWith("/ar/blog"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/ur/blog"))).toBe(true);
    expect(urls.filter((u) => /\/[a-z]{2}\/blog$/.test(u))).toHaveLength(25);
  });

  it("enforces exact 46 tool count across English messages, default store quota (50), and FAQ-only FAQPage schema", () => {
    const srcRoot = path.resolve(process.cwd(), "src");

    // 1. Default AI limit is 50 (no stale 5 limit)
    const storeSrc = fs.readFileSync(path.join(srcRoot, "lib/db/store.ts"), "utf8");
    expect(storeSrc).toMatch(/freeDailyLimit:\s*50\b/);

    // 2. English i18n messages never quote stale "44" or "46+" tool counts
    const enMsgSrc = fs.readFileSync(path.join(srcRoot, "i18n/messages/en.ts"), "utf8");
    expect(enMsgSrc).not.toMatch(/\b44\s+(PDF|tools|workspac|browser)/i);
    expect(enMsgSrc).not.toContain("46+");
    expect(enMsgSrc).toContain("46");

    // 3. FAQPage JSON-LD strictly kept ONLY on /faq (removed from homepage, tools, blogs)
    const faqPageSrc = fs.readFileSync(path.join(srcRoot, "app/(site)/faq/page.tsx"), "utf8");
    expect(faqPageSrc).toContain("buildFaqSchema");

    for (const rel of [
      "app/(site)/page.tsx",
      "components/ToolLandingPage.tsx",
      "components/BlogArticleView.tsx",
    ]) {
      const content = fs.readFileSync(path.join(srcRoot, rel), "utf8");
      expect(content, `Unexpected buildFaqSchema in ${rel}`).not.toContain("buildFaqSchema");
    }

    // 4. Admin posts API uses valid /og-image.png fallback and enforces duplicate check
    const adminPostsApi = fs.readFileSync(
      path.join(srcRoot, "app/api/admin/posts/route.ts"),
      "utf8"
    );
    expect(adminPostsApi).not.toContain("/og-default.png");
    expect(adminPostsApi).toContain("Duplicate content blocked");
  });
});
