import type { MetadataRoute } from "next";
import { readStore } from "@/lib/db/store";
import {
  getActiveLocalizedLocales,
  getAllLocalizedBlogEntries,
} from "@/lib/localized-blog";
import { SITE_URL } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

// Honest last-modified timestamp for static pages, tool pages, and localized blog hubs
// (avoids changing <lastmod> on every regeneration when content has not changed).
const SITE_CONTENT_LAST_MODIFIED = new Date("2026-12-25T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await readStore();
  const nowIso = new Date().toISOString().slice(0, 10);

  const staticRoutes: { path: string; freq: "daily" | "weekly" | "monthly"; priority: number }[] = [
    { path: "", freq: "daily", priority: 1.0 },
    { path: "/tools", freq: "weekly", priority: 0.9 },
    { path: "/blog", freq: "weekly", priority: 0.9 },
    { path: "/pricing", freq: "monthly", priority: 0.7 },
    { path: "/faq", freq: "monthly", priority: 0.7 },
    { path: "/about", freq: "monthly", priority: 0.6 },
    { path: "/contact", freq: "monthly", priority: 0.6 },
    { path: "/privacy-policy", freq: "monthly", priority: 0.5 },
    { path: "/terms-and-conditions", freq: "monthly", priority: 0.5 },
    { path: "/cookie-policy", freq: "monthly", priority: 0.45 },
    { path: "/data-deletion", freq: "monthly", priority: 0.45 },
    { path: "/disclaimer", freq: "monthly", priority: 0.4 },
    { path: "/sitemap", freq: "monthly", priority: 0.4 },
  ];

  const toolEntries: MetadataRoute.Sitemap = TOOLS.map((tool) => ({
    url: `${SITE_URL}/${tool.slug}`,
    lastModified: SITE_CONTENT_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: tool.popular ? 0.92 : 0.85,
  }));

  const visiblePosts = store.posts.filter(
    (p) =>
      p.status === "published" ||
      (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso)
  );

  const blogEntries: MetadataRoute.Sitemap = visiblePosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly",
    priority: post.isCoreSeoArticle ? 0.82 : 0.72,
  }));

  const localizedBlogIndexes: MetadataRoute.Sitemap =
    getActiveLocalizedLocales().map((loc) => ({
      url: `${SITE_URL}/${loc}/blog`,
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  const localizedBlogEntries: MetadataRoute.Sitemap =
    getAllLocalizedBlogEntries().map((entry) => ({
      url: `${SITE_URL}/${entry.locale}/blog/${entry.slug}`,
      lastModified: new Date(entry.updatedAt || entry.publishedAt),
      changeFrequency: "monthly",
      priority: entry.isCoreSeoArticle ? 0.78 : 0.68,
    }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${SITE_URL}${r.path}`,
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: r.freq,
      priority: r.priority,
    })),
    ...toolEntries,
    ...blogEntries,
    ...localizedBlogIndexes,
    ...localizedBlogEntries,
  ];
}
