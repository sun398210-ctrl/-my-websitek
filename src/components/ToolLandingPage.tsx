import { BLOG_POSTS } from "@/lib/blog";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildWebApplicationSchema,
  SITE_NAME,
} from "@/lib/seo";
import {
  getToolBySlug,
  TOOLS,
  type ToolSlug,
} from "@/lib/tools";
import {
  ToolLandingBody,
  type SerializedRelatedPost,
} from "./ToolLandingBody";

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
  const extraPosts = BLOG_POSTS.filter((p) => p.relatedToolSlug !== tool.slug).slice(
    0,
    Math.max(0, 3 - matchingPosts.length)
  );
  const relatedPosts: SerializedRelatedPost[] = [...matchingPosts, ...extraPosts]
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

  const faqJsonLd = buildFaqSchema(tool.faqs);

  const howToJsonLd = buildHowToSchema({
    name: `How to use ${tool.name} online`,
    description: tool.tagline,
    steps: tool.steps,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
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
