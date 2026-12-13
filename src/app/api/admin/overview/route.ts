import { NextResponse } from "next/server";
import { getPersistenceStatus, readStore } from "@/lib/db/store";
import { requireAdminSession } from "@/lib/security/admin-guard";
import { isAuthSecretConfigured } from "@/lib/security/auth";
import { TOOLS } from "@/lib/tools";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const store = await readStore();
  const persistence = getPersistenceStatus();

  const toolMap = new Map<
    string,
    {
      slug: string;
      name: string;
      views: number;
      uploads: number;
      successes: number;
      failures: number;
      downloads: number;
    }
  >();

  for (const t of TOOLS) {
    toolMap.set(t.slug, {
      slug: t.slug,
      name: t.name,
      views: 0,
      uploads: 0,
      successes: 0,
      failures: 0,
      downloads: 0,
    });
  }

  const blogStats = new Map<string, { slug: string; visits: number; totalReadSeconds: number }>();
  const recentErrors: Array<{ toolSlug: string; errorMessage: string; timestamp: string }> = [];

  for (const evt of store.analytics) {
    if (evt.toolSlug) {
      const bucket = toolMap.get(evt.toolSlug) ?? {
        slug: evt.toolSlug,
        name: evt.toolSlug,
        views: 0,
        uploads: 0,
        successes: 0,
        failures: 0,
        downloads: 0,
      };
      if (evt.eventType === "tool_view") bucket.views += 1;
      if (evt.eventType === "file_upload") bucket.uploads += 1;
      if (evt.eventType === "conversion_success") bucket.successes += 1;
      if (evt.eventType === "conversion_failed") {
        bucket.failures += 1;
        recentErrors.push({
          toolSlug: evt.toolSlug,
          errorMessage: evt.errorMessage || "Unknown error",
          timestamp: evt.timestamp,
        });
      }
      if (evt.eventType === "download") bucket.downloads += 1;
      toolMap.set(evt.toolSlug, bucket);
    }

    if (evt.blogSlug) {
      const b = blogStats.get(evt.blogSlug) ?? {
        slug: evt.blogSlug,
        visits: 0,
        totalReadSeconds: 0,
      };
      if (evt.eventType === "blog_visit") b.visits += 1;
      if (evt.eventType === "blog_engagement") {
        b.totalReadSeconds += evt.readSeconds ?? 0;
      }
      blogStats.set(evt.blogSlug, b);
    }
  }

  const toolUsage = Array.from(toolMap.values())
    .sort((a, b) => b.successes + b.views - (a.successes + a.views))
    .slice(0, 44);

  const popularTools = [...toolUsage]
    .sort((a, b) => b.successes + b.uploads + b.views - (a.successes + a.uploads + a.views))
    .slice(0, 10);

  const publishedCount = store.posts.filter((p) => p.status === "published").length;
  const draftCount = store.posts.filter((p) => p.status === "draft").length;
  const scheduledCount = store.posts.filter((p) => p.status === "scheduled").length;

  const totalUploads = store.analytics.filter((e) => e.eventType === "file_upload").length;
  const totalSuccesses = store.analytics.filter((e) => e.eventType === "conversion_success").length;
  const totalFailures = store.analytics.filter((e) => e.eventType === "conversion_failed").length;
  const totalDownloads = store.analytics.filter((e) => e.eventType === "download").length;
  const totalBlogVisits = store.analytics.filter((e) => e.eventType === "blog_visit").length;

  return NextResponse.json({
    ok: true,
    persistence,
    environment: {
      authSecretConfigured: isAuthSecretConfigured(),
      cloudAiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
      processingBackendConfigured: Boolean(
        store.settings.processingBackendUrl || process.env.PDF_PROCESSING_BACKEND_URL
      ),
    },
    totals: {
      users: store.users.length,
      proUsers: store.users.filter((u) => u.plan === "pro").length,
      toolsCount: TOOLS.length,
      postsTotal: store.posts.length,
      postsPublished: publishedCount,
      postsDraft: draftCount,
      postsScheduled: scheduledCount,
      keywordsCount: store.keywords.length,
      totalUploads,
      totalSuccesses,
      totalFailures,
      totalDownloads,
      totalBlogVisits,
      unreadContacts: store.contacts.filter((c) => c.status === "new").length,
    },
    popularTools,
    toolUsage,
    blogPerformance: Array.from(blogStats.values()).sort((a, b) => b.visits - a.visits),
    recentErrors: recentErrors.slice(-25).reverse(),
    contacts: [...store.contacts].reverse(),
  });
}
