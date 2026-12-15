import { BLOG_POSTS } from "@/lib/blog";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";
import {
  getToolBySlug,
  TOOLS,
  type ToolCategoryId,
  type ToolSlug,
} from "@/lib/tools";
import {
  ToolLandingBody,
  type SerializedRelatedPost,
} from "./ToolLandingBody";

const BLOG_CATEGORY_BY_TOOL_CATEGORY: Record<ToolCategoryId, string[]> = {
  conversion: ["Conversion Guides", "Core Guides", "Mobile Guides", "Mobile & iOS Guides"],
  organization: ["Organization Guides"],
  optimization: ["Optimization Guides"],
  editing: ["Editing Guides"],
  security: ["Security Guides"],
  ai: ["AI & OCR Guides", "AI & Language Guides"],
};

export function ToolLandingPage({ slug }: { slug: ToolSlug }) {
  const tool = getToolBySlug(slug);
  if (!tool) return null;

  const relatedTools = [
    ...tool.relatedSlugs
      .map((s) => getToolBySlug(s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    ...TOOLS.filter(
      (t) => t.slug !== tool.slug && !tool.relatedSlugs.includes(t.slug)
    ).slice(0, 4),
  ].slice(0, 8);

  const matchingPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug === tool.slug);
  const preferredBlogCats = new Set(BLOG_CATEGORY_BY_TOOL_CATEGORY[tool.category] ?? []);
  const sameCategorySlugs = new Set(
    TOOLS.filter((t) => t.category === tool.category).map((t) => t.slug)
  );
  const categoryPosts = BLOG_POSTS.filter(
    (p) =>
      p.relatedToolSlug !== tool.slug &&
      (preferredBlogCats.has(p.category) || sameCategorySlugs.has(p.relatedToolSlug))
  );
  const generalFallback = BLOG_POSTS.filter(
    (p) => p.relatedToolSlug !== tool.slug && !categoryPosts.includes(p)
  );

  const relatedPosts: SerializedRelatedPost[] = [
    ...matchingPosts,
    ...categoryPosts,
    ...generalFallback,
  ]
    .slice(0, 3)
    .map((p) => ({
      slug: p.slug,
      category: p.category,
      shortTitle: p.shortTitle,
      excerpt: p.excerpt,
    }));

  const webAppJsonLd = buildWebApplicationSchema({
    name: `${tool.name} — ${SITE_NAME}`,
    description: tool.seoDescription,
    path: `/${tool.slug}`,
    featureList: tool.seoSections.flatMap((s) => s.bullets ?? []).slice(0, 5),
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All PDF Tools", path: "/tools" },
    { name: tool.name, path: `/${tool.slug}` },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <ToolLandingBody
        tool={tool}
        relatedTools={relatedTools}
        relatedPosts={relatedPosts}
      />
    </div>
  );
}
