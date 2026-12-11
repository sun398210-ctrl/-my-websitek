import type { Metadata } from "next";
import { getToolBySlug, type ToolSlug } from "./tools";
import { buildPageMetadata } from "./seo";

export function getToolPageMetadata(slug: ToolSlug, pathOverride?: string): Metadata {
  const tool = getToolBySlug(slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }
  return buildPageMetadata({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: pathOverride ?? `/${tool.slug}`,
    keywords: tool.keywords,
  });
}
