import { NextResponse } from "next/server";
import { countPostWords, evaluateBlogPostQuality, type BlogPost, type BlogPostStatus } from "@/lib/blog";
import { readStore, writeStore } from "@/lib/db/store";
import { requireAdminSession } from "@/lib/security/admin-guard";
import { sanitizeTextInput } from "@/lib/security/validation";
import { TOOLS } from "@/lib/tools";

function normalizePostKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const store = await readStore();
  const posts = store.posts.map((post) => ({
    ...post,
    wordCount: countPostWords(post),
    quality: evaluateBlogPostQuality(post),
  }));

  return NextResponse.json({ ok: true, posts });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<BlogPost>;
    const slug = sanitizeTextInput(body.slug ?? "", 120)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const title = sanitizeTextInput(body.title ?? "", 180);

    if (!slug || !title) {
      return NextResponse.json(
        { ok: false, error: "Slug and title are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    if (store.posts.some((p) => p.slug === slug)) {
      return NextResponse.json(
        { ok: false, error: "A blog post with this slug already exists." },
        { status: 409 }
      );
    }

    const seoTitle = sanitizeTextInput(body.seoTitle ?? title, 160);
    const seoDescription = sanitizeTextInput(body.seoDescription ?? body.excerpt ?? "", 260);
    const titleKey = normalizePostKey(title);
    const seoTitleKey = normalizePostKey(seoTitle);
    const descKey = normalizePostKey(seoDescription);
    const conflictingPost = store.posts.find(
      (p) =>
        normalizePostKey(p.title) === titleKey ||
        normalizePostKey(p.seoTitle || p.title) === seoTitleKey ||
        (descKey.length >= 40 && normalizePostKey(p.seoDescription || "") === descKey)
    );
    if (conflictingPost) {
      return NextResponse.json(
        {
          ok: false,
          error: `Duplicate content blocked: matches existing article "${conflictingPost.title}" (/${conflictingPost.slug}).`,
        },
        { status: 409 }
      );
    }

    const validTool =
      TOOLS.find((t) => t.slug === body.relatedToolSlug)?.slug ?? "pdf-to-word";
    const validToolName =
      TOOLS.find((t) => t.slug === validTool)?.name ?? "PDF to Word";

    const today = new Date().toISOString().slice(0, 10);
    const status: BlogPostStatus =
      body.status === "published" || body.status === "scheduled" || body.status === "draft"
        ? body.status
        : "draft";

    const post: BlogPost = {
      id: `post_${Date.now()}`,
      slug,
      title,
      shortTitle: sanitizeTextInput(body.shortTitle ?? title, 90),
      category: sanitizeTextInput(body.category ?? "PDF Guides", 60),
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => sanitizeTextInput(String(t), 40)).filter(Boolean)
        : ["PDF Guide"],
      status,
      scheduledFor: body.scheduledFor ? sanitizeTextInput(body.scheduledFor, 20) : undefined,
      readTime: sanitizeTextInput(body.readTime ?? "6 min read", 30),
      publishedAt: body.publishedAt || today,
      updatedAt: today,
      seoTitle,
      seoDescription,
      keywords: Array.isArray(body.keywords)
        ? body.keywords.map((k) => sanitizeTextInput(String(k), 60)).filter(Boolean)
        : [slug.replace(/-/g, " ")],
      relatedToolSlug: validTool,
      relatedToolName: validToolName,
      featuredImage: sanitizeTextInput(body.featuredImage ?? "/og-image.png", 240),
      featuredImageAlt: sanitizeTextInput(
        body.featuredImageAlt ?? `${title} workflow illustration`,
        200
      ),
      author: body.author ?? {
        name: auth.session.name,
        role: "PDF-Converter7 Editorial Team",
        bio: "Document workflow specialists focused on client-side privacy and accurate file conversion.",
      },
      excerpt: sanitizeTextInput(body.excerpt ?? "", 400),
      intro: Array.isArray(body.intro) && body.intro.length > 0 ? body.intro : [title],
      sections: Array.isArray(body.sections) ? body.sections : [],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      references:
        Array.isArray(body.references) && body.references.length > 0
          ? body.references
          : [{ title: "PDF Reference (ISO 32000)", url: "https://www.iso.org/standard/75839.html" }],
      conclusion: Array.isArray(body.conclusion) ? body.conclusion : [],
      isCoreSeoArticle: false,
    };

    store.posts.unshift(post);
    await writeStore(store);

    return NextResponse.json({
      ok: true,
      post: {
        ...post,
        wordCount: countPostWords(post),
        quality: evaluateBlogPostQuality(post),
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid article payload." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<BlogPost> & { id?: string };
    if (!body.id && !body.slug) {
      return NextResponse.json({ ok: false, error: "Article id or slug is required." }, { status: 400 });
    }

    const store = await readStore();
    const idx = store.posts.findIndex(
      (p) => (body.id && p.id === body.id) || (body.slug && p.slug === body.slug)
    );
    if (idx === -1) {
      return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });
    }

    const existing = store.posts[idx];
    const nextTitle = body.title !== undefined ? sanitizeTextInput(body.title, 180) : existing.title;
    const nextSeoTitle =
      body.seoTitle !== undefined ? sanitizeTextInput(body.seoTitle, 160) : existing.seoTitle;

    const nextTitleKey = normalizePostKey(nextTitle);
    const nextSeoTitleKey = normalizePostKey(nextSeoTitle || nextTitle);
    const dup = store.posts.find(
      (p) =>
        p.id !== existing.id &&
        (normalizePostKey(p.title) === nextTitleKey ||
          normalizePostKey(p.seoTitle || p.title) === nextSeoTitleKey)
    );
    if (dup) {
      return NextResponse.json(
        {
          ok: false,
          error: `Duplicate title blocked: matches existing article "${dup.title}" (/${dup.slug}).`,
        },
        { status: 409 }
      );
    }

    const updated: BlogPost = {
      ...existing,
      title: nextTitle,
      shortTitle:
        body.shortTitle !== undefined ? sanitizeTextInput(body.shortTitle, 90) : existing.shortTitle,
      category:
        body.category !== undefined ? sanitizeTextInput(body.category, 60) : existing.category,
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => sanitizeTextInput(String(t), 40)).filter(Boolean)
        : existing.tags,
      status:
        body.status === "published" || body.status === "scheduled" || body.status === "draft"
          ? body.status
          : existing.status,
      scheduledFor: body.scheduledFor !== undefined ? body.scheduledFor : existing.scheduledFor,
      seoTitle: nextSeoTitle,
      seoDescription:
        body.seoDescription !== undefined
          ? sanitizeTextInput(body.seoDescription, 260)
          : existing.seoDescription,
      featuredImage:
        body.featuredImage !== undefined
          ? sanitizeTextInput(body.featuredImage, 240)
          : existing.featuredImage,
      featuredImageAlt:
        body.featuredImageAlt !== undefined
          ? sanitizeTextInput(body.featuredImageAlt, 200)
          : existing.featuredImageAlt,
      excerpt: body.excerpt !== undefined ? sanitizeTextInput(body.excerpt, 400) : existing.excerpt,
      intro: Array.isArray(body.intro) ? body.intro : existing.intro,
      sections: Array.isArray(body.sections) ? body.sections : existing.sections,
      faqs: Array.isArray(body.faqs) ? body.faqs : existing.faqs,
      conclusion: Array.isArray(body.conclusion) ? body.conclusion : existing.conclusion,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    store.posts[idx] = updated;
    await writeStore(store);

    return NextResponse.json({
      ok: true,
      post: {
        ...updated,
        wordCount: countPostWords(updated),
        quality: evaluateBlogPostQuality(updated),
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Article id is required." }, { status: 400 });
  }

  const store = await readStore();
  const target = store.posts.find((p) => p.id === id);
  if (!target) {
    return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });
  }
  if (target.isCoreSeoArticle) {
    return NextResponse.json(
      { ok: false, error: "Core 20 SEO articles cannot be deleted; unpublish or set to draft instead." },
      { status: 400 }
    );
  }

  store.posts = store.posts.filter((p) => p.id !== id);
  await writeStore(store);
  return NextResponse.json({ ok: true });
}
