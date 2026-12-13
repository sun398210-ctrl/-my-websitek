import { NextResponse } from "next/server";
import { countPostWords } from "@/lib/blog";
import { readStore } from "@/lib/db/store";

export async function GET() {
  const store = await readStore();
  const nowIso = new Date().toISOString().slice(0, 10);

  const published = store.posts
    .filter((p) => {
      if (p.status === "published") return true;
      if (p.status === "scheduled" && p.scheduledFor && p.scheduledFor <= nowIso) {
        return true;
      }
      return false;
    })
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      shortTitle: p.shortTitle,
      category: p.category,
      tags: p.tags,
      readTime: p.readTime,
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
      excerpt: p.excerpt,
      featuredImage: p.featuredImage,
      featuredImageAlt: p.featuredImageAlt,
      relatedToolSlug: p.relatedToolSlug,
      relatedToolName: p.relatedToolName,
      wordCount: countPostWords(p),
    }));

  return NextResponse.json({ ok: true, posts: published });
}
