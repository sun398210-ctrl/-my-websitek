import fs from "node:fs";
import path from "node:path";
import {
  LOCALE_LIST,
  SUPPORTED_LOCALES,
  isRtlLocale,
  type AppLocale,
} from "@/i18n/locales";
import { BLOG_POSTS } from "./blog";
import type {
  BlogPost,
  BlogQualityReport,
  LocalizedBlogEntry,
  LocalizedBlogFile,
} from "./blog-types";
import { SITE_URL } from "./seo";

export const NON_ENGLISH_LOCALES: AppLocale[] = SUPPORTED_LOCALES.filter(
  (l) => l !== "en"
);

const NON_SPACE_LOCALES = new Set<AppLocale>(["zh", "ja", "th"]);
const LOCALIZED_DIR = path.join(process.cwd(), "src", "data", "localized-blogs");

export interface BlogLanguageLink {
  locale: AppLocale;
  englishName: string;
  nativeName: string;
  href: string;
  dir: "ltr" | "rtl";
  isCurrent: boolean;
}

const fileCache = new Map<string, LocalizedBlogFile>();
let allFilesCache: LocalizedBlogFile[] | null = null;
const postsByLocaleCache = new Map<AppLocale, BlogPost[]>();
const cardsByLocaleCache = new Map<AppLocale, LocalizedBlogCardItem[]>();
let activeLocalesCache: AppLocale[] | null = null;
let blogIndexAlternatesCache: Record<string, string> | undefined | null = null;

export interface LocalizedBlogCardItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tags: string[];
  readTime: string;
  publishedAt: string;
  excerpt: string;
  relatedToolSlug: string;
  relatedToolName: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  wordCount: number;
}

function loadAllLocalizedFiles(): LocalizedBlogFile[] {
  if (allFilesCache) return allFilesCache;
  if (!fs.existsSync(LOCALIZED_DIR)) return [];
  const entries = fs.readdirSync(LOCALIZED_DIR).filter((f) => f.endsWith(".json"));
  const out: LocalizedBlogFile[] = [];
  for (const fileName of entries) {
    const fullPath = path.join(LOCALIZED_DIR, fileName);
    let parsed = fileCache.get(fullPath);
    if (!parsed) {
      try {
        const raw = fs.readFileSync(fullPath, "utf8");
        parsed = JSON.parse(raw) as LocalizedBlogFile;
        fileCache.set(fullPath, parsed);
      } catch {
        continue;
      }
    }
    if (parsed && parsed.sourceSlug && parsed.translations) {
      out.push(parsed);
    }
  }
  allFilesCache = out;
  return out;
}

export function clearLocalizedBlogCache(): void {
  fileCache.clear();
  allFilesCache = null;
  postsByLocaleCache.clear();
  cardsByLocaleCache.clear();
  activeLocalesCache = null;
  blogIndexAlternatesCache = null;
}

export function getLocalizedBlogFileBySourceSlug(
  sourceSlug: string
): LocalizedBlogFile | undefined {
  return loadAllLocalizedFiles().find((f) => f.sourceSlug === sourceSlug);
}

export function countLocalizedWords(
  entry: Pick<
    LocalizedBlogEntry,
    "title" | "intro" | "sections" | "faqs" | "conclusion"
  >,
  locale: AppLocale
): number {
  const parts: string[] = [
    entry.title,
    ...entry.intro,
    ...entry.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets ?? []),
      ...(s.subsections?.flatMap((sub) => [sub.heading, ...sub.paragraphs]) ??
        []),
    ]),
    ...entry.faqs.flatMap((f) => [f.question, f.answer]),
    ...entry.conclusion,
  ];
  const joined = parts
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
  if (!joined) return 0;

  if (!NON_SPACE_LOCALES.has(locale)) {
    return joined.split(/\s+/).filter(Boolean).length;
  }
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
    let count = 0;
    for (const seg of segmenter.segment(joined)) {
      if (seg.isWordLike) count++;
    }
    return count;
  }
  return joined.length;
}

export function evaluateLocalizedBlogQuality(
  entry: LocalizedBlogEntry
): BlogQualityReport {
  const wordCount = countLocalizedWords(entry, entry.locale);
  const issues: string[] = [];

  if (wordCount < 400 || wordCount > 545) {
    issues.push(`Word count (${wordCount}) must be between 400 and 545.`);
  }
  if (!entry.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
    issues.push(`Localized slug "${entry.slug}" must be clean kebab-case ASCII.`);
  }
  if (entry.slug === entry.sourceSlug) {
    issues.push("Localized slug must differ from English sourceSlug.");
  }
  if (!entry.title || entry.title.trim().length < 10) {
    issues.push("Missing localized H1 title.");
  }
  if (!entry.seoTitle || entry.seoTitle.length > 60) {
    issues.push(`SEO title length (${entry.seoTitle?.length ?? 0}) must be <= 60 chars.`);
  }
  if (!entry.seoDescription || entry.seoDescription.length < 70 || entry.seoDescription.length > 165) {
    issues.push(
      `SEO description length (${entry.seoDescription?.length ?? 0}) should be 70-165 chars.`
    );
  }
  if (!entry.featuredImageAlt || entry.featuredImageAlt.trim().length < 10) {
    issues.push("Missing translated featuredImageAlt.");
  }
  if (!entry.sections || entry.sections.length < 3) {
    issues.push("Must have at least 3 H2 sections.");
  }
  const hasH3 = entry.sections?.some(
    (s) => Array.isArray(s.subsections) && s.subsections.length > 0
  );
  if (!hasH3) {
    issues.push("Must include at least one H3 subsection inside sections.");
  }
  if (!entry.faqs || entry.faqs.length !== 3) {
    issues.push(`Must include exactly 3 FAQs (found ${entry.faqs?.length ?? 0}).`);
  }
  if (!entry.keywords || entry.keywords.length < 3) {
    issues.push("Must include at least 3 localized SEO keywords.");
  }

  return {
    passed: issues.length === 0,
    wordCount,
    issues,
  };
}

export function isLocalizedBlogReady(entry?: LocalizedBlogEntry): entry is LocalizedBlogEntry {
  return Boolean(entry && evaluateLocalizedBlogQuality(entry).passed);
}

function mergeWithSourcePost(
  entry: LocalizedBlogEntry,
  source: BlogPost
): BlogPost {
  return {
    ...source,
    id: `${source.id}-${entry.locale}`,
    slug: entry.slug,
    title: entry.title,
    shortTitle: entry.shortTitle || entry.title,
    category: entry.category || source.category,
    tags: entry.tags?.length ? entry.tags : source.tags,
    readTime: entry.readTime || "3 min read",
    seoTitle: entry.seoTitle,
    seoDescription: entry.seoDescription,
    keywords: entry.keywords,
    featuredImageAlt: entry.featuredImageAlt,
    excerpt: entry.excerpt,
    intro: entry.intro,
    sections: entry.sections,
    faqs: entry.faqs,
    conclusion: entry.conclusion,
  };
}

export function getLocalizedEntryByLocaleAndSlug(
  locale: AppLocale,
  slug: string
): { entry: LocalizedBlogEntry; source: BlogPost; post: BlogPost } | undefined {
  for (const file of loadAllLocalizedFiles()) {
    const entry = file.translations?.[locale];
    if (!isLocalizedBlogReady(entry) || entry.slug !== slug) continue;
    const source = BLOG_POSTS.find((p) => p.slug === file.sourceSlug);
    if (!source) continue;
    return { entry, source, post: mergeWithSourcePost(entry, source) };
  }
  return undefined;
}

export function getLocalizedPostsForLocale(locale: AppLocale): BlogPost[] {
  const cached = postsByLocaleCache.get(locale);
  if (cached) return cached;
  const results: BlogPost[] = [];
  for (const source of BLOG_POSTS) {
    const file = getLocalizedBlogFileBySourceSlug(source.slug);
    const entry = file?.translations?.[locale];
    if (isLocalizedBlogReady(entry)) {
      results.push(mergeWithSourcePost(entry, source));
    }
  }
  postsByLocaleCache.set(locale, results);
  return results;
}

export function getLocalizedBlogCardsForLocale(
  locale: AppLocale
): LocalizedBlogCardItem[] {
  const cached = cardsByLocaleCache.get(locale);
  if (cached) return cached;
  const cards = getLocalizedPostsForLocale(locale).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortTitle: p.shortTitle,
    category: p.category,
    tags: p.tags,
    readTime: p.readTime,
    publishedAt: p.publishedAt,
    excerpt: p.excerpt,
    relatedToolSlug: p.relatedToolSlug,
    relatedToolName: p.relatedToolName,
    featuredImage: p.featuredImage,
    featuredImageAlt: p.featuredImageAlt,
    wordCount: countLocalizedWords(p, locale),
  }));
  cardsByLocaleCache.set(locale, cards);
  return cards;
}

export function getAllLocalizedBlogEntries(): {
  locale: AppLocale;
  slug: string;
  sourceSlug: string;
  updatedAt: string;
  publishedAt: string;
  isCoreSeoArticle?: boolean;
}[] {
  const items: {
    locale: AppLocale;
    slug: string;
    sourceSlug: string;
    updatedAt: string;
    publishedAt: string;
    isCoreSeoArticle?: boolean;
  }[] = [];

  for (const source of BLOG_POSTS) {
    const file = getLocalizedBlogFileBySourceSlug(source.slug);
    if (!file) continue;
    for (const loc of NON_ENGLISH_LOCALES) {
      const entry = file.translations?.[loc];
      if (!isLocalizedBlogReady(entry)) continue;
      items.push({
        locale: loc,
        slug: entry.slug,
        sourceSlug: source.slug,
        updatedAt: source.updatedAt,
        publishedAt: source.publishedAt,
        isCoreSeoArticle: source.isCoreSeoArticle,
      });
    }
  }
  return items;
}

export function getActiveLocalizedLocales(): AppLocale[] {
  if (activeLocalesCache) return activeLocalesCache;
  const present = new Set<AppLocale>();
  for (const file of loadAllLocalizedFiles()) {
    for (const loc of NON_ENGLISH_LOCALES) {
      if (isLocalizedBlogReady(file.translations?.[loc])) present.add(loc);
    }
  }
  const active = NON_ENGLISH_LOCALES.filter((l) => present.has(l));
  activeLocalesCache = active;
  return active;
}

export function getBlogLanguageAlternates(
  sourceSlug: string
): Record<string, string> | undefined {
  const file = getLocalizedBlogFileBySourceSlug(sourceSlug);
  const enUrl = `${SITE_URL}/blog/${sourceSlug}`;
  const alternates: Record<string, string> = {
    en: enUrl,
    "x-default": enUrl,
  };
  let hasLocalized = false;
  if (file?.translations) {
    for (const loc of NON_ENGLISH_LOCALES) {
      const entry = file.translations[loc];
      if (isLocalizedBlogReady(entry)) {
        alternates[loc] = `${SITE_URL}/${loc}/blog/${entry.slug}`;
        hasLocalized = true;
      }
    }
  }
  return hasLocalized ? alternates : undefined;
}

export function getBlogLanguageLinks(
  sourceSlug: string,
  currentLocale: AppLocale = "en"
): BlogLanguageLink[] {
  const file = getLocalizedBlogFileBySourceSlug(sourceSlug);
  if (!file?.translations) return [];

  const links: BlogLanguageLink[] = [
    {
      locale: "en",
      englishName: "English",
      nativeName: "English",
      href: `/blog/${sourceSlug}`,
      dir: "ltr",
      isCurrent: currentLocale === "en",
    },
  ];

  // Prioritize Urdu & Arabic near top right after English for prominent discoverability, then remaining locales
  const ordered = [
    ...LOCALE_LIST.filter((l) => l.code === "ur" || l.code === "ar"),
    ...LOCALE_LIST.filter((l) => l.code !== "en" && l.code !== "ur" && l.code !== "ar"),
  ];

  for (const info of ordered) {
    const entry = file.translations[info.code];
    if (!isLocalizedBlogReady(entry)) continue;
    links.push({
      locale: info.code,
      englishName: info.englishName,
      nativeName: info.nativeName,
      href: `/${info.code}/blog/${entry.slug}`,
      dir: isRtlLocale(info.code) ? "rtl" : "ltr",
      isCurrent: currentLocale === info.code,
    });
  }

  return links.length > 1 ? links : [];
}

export function getBlogIndexLanguageAlternates():
  | Record<string, string>
  | undefined {
  if (blogIndexAlternatesCache !== null) return blogIndexAlternatesCache;
  const active = getActiveLocalizedLocales();
  if (active.length === 0) {
    blogIndexAlternatesCache = undefined;
    return undefined;
  }
  const alternates: Record<string, string> = {
    en: `${SITE_URL}/blog`,
    "x-default": `${SITE_URL}/blog`,
  };
  for (const loc of active) {
    alternates[loc] = `${SITE_URL}/${loc}/blog`;
  }
  blogIndexAlternatesCache = alternates;
  return alternates;
}

export function getBlogIndexLanguageLinks(
  currentLocale: AppLocale = "en"
): BlogLanguageLink[] {
  const active = new Set(getActiveLocalizedLocales());
  if (active.size === 0) return [];
  const links: BlogLanguageLink[] = [
    {
      locale: "en",
      englishName: "English",
      nativeName: "English",
      href: "/blog",
      dir: "ltr",
      isCurrent: currentLocale === "en",
    },
  ];
  const ordered = [
    ...LOCALE_LIST.filter((l) => l.code === "ur" || l.code === "ar"),
    ...LOCALE_LIST.filter((l) => l.code !== "en" && l.code !== "ur" && l.code !== "ar"),
  ];
  for (const info of ordered) {
    if (!active.has(info.code)) continue;
    links.push({
      locale: info.code,
      englishName: info.englishName,
      nativeName: info.nativeName,
      href: `/${info.code}/blog`,
      dir: info.dir,
      isCurrent: currentLocale === info.code,
    });
  }
  return links;
}
