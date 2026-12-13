import type { ToolCategoryId, ToolDefinition, ToolSlug } from "./tools-types";
import { TOOL_CATEGORIES } from "./tools-types";
import { CONVERSION_TOOLS } from "./tools-data/conversion";
import { ORGANIZATION_TOOLS } from "./tools-data/organization";
import { OPTIMIZATION_TOOLS } from "./tools-data/optimization";
import { EDITING_TOOLS } from "./tools-data/editing";
import { SECURITY_TOOLS } from "./tools-data/security";
import { AI_TOOLS } from "./tools-data/ai";

export * from "./tools-types";

export const TOOLS: ToolDefinition[] = [
  ...CONVERSION_TOOLS,
  ...ORGANIZATION_TOOLS,
  ...OPTIMIZATION_TOOLS,
  ...EDITING_TOOLS,
  ...SECURITY_TOOLS,
  ...AI_TOOLS,
];

export const PRIMARY_TOOL_SLUGS: ToolSlug[] = [
  "pdf-to-word",
  "word-to-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "pdf-to-excel",
];

export const POPULAR_TOOL_SLUGS: ToolSlug[] = [
  "pdf-to-word",
  "merge-pdf",
  "compress-pdf",
  "word-to-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "edit-pdf",
  "pdf-to-excel",
  "split-pdf",
  "pdf-to-png",
  "pdf-to-ppt",
  "sign-pdf",
];

export const FEATURED_TOOL_SLUGS: ToolSlug[] = [
  "ai-pdf-summarizer",
  "edit-pdf",
  "ocr-pdf",
  "sign-pdf",
  "organize-pdf",
  "chat-with-pdf",
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}

export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter((tool) => {
    const haystack = [
      tool.name,
      tool.shortName,
      tool.slug,
      tool.tagline,
      tool.description,
      tool.fromLabel,
      tool.toLabel,
      ...tool.keywords,
      ...tool.searchAliases,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getCategoryMeta(category: ToolCategoryId) {
  return TOOL_CATEGORIES.find((c) => c.id === category);
}
