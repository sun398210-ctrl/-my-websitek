"use client";

import { useTranslations } from "next-intl";
import type { ToolDefinition } from "@/lib/tools-types";
import type { TopTranslatedToolSlug } from "./messages/en";

export const TOP_TRANSLATED_TOOL_SLUGS: ReadonlySet<TopTranslatedToolSlug> = new Set([
  "pdf-to-word",
  "word-to-pdf",
  "merge-pdf",
  "compress-pdf",
  "split-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "pdf-to-excel",
]);

export function isTopTranslatedTool(slug: string): slug is TopTranslatedToolSlug {
  return TOP_TRANSLATED_TOOL_SLUGS.has(slug as TopTranslatedToolSlug);
}

export interface TranslatedToolFields {
  isTranslated: boolean;
  name: string;
  shortName: string;
  h1: string;
  tagline: string;
  badgeText: string;
  acceptLabel: string;
  privacyNote: string;
  steps: { title: string; detail: string }[];
  seoSections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faqs: { question: string; answer: string }[];
}

export function useTranslatedToolLabel(
  tool: Pick<ToolDefinition, "slug" | "name" | "shortName" | "tagline" | "badgeText">
) {
  const tTools = useTranslations("tools");

  if (!isTopTranslatedTool(tool.slug)) {
    return {
      name: tool.name,
      shortName: tool.shortName,
      tagline: tool.tagline,
      badgeText: tool.badgeText,
    };
  }

  const key = tool.slug;
  return {
    name: tTools(`${key}.name`),
    shortName: tTools(`${key}.shortName`),
    tagline: tTools(`${key}.tagline`),
    badgeText: tTools(`${key}.badgeText`),
  };
}

export function useTranslatedTool(tool: ToolDefinition): TranslatedToolFields {
  const tTools = useTranslations("tools");

  if (!isTopTranslatedTool(tool.slug)) {
    return {
      isTranslated: false,
      name: tool.name,
      shortName: tool.shortName,
      h1: tool.h1,
      tagline: tool.tagline,
      badgeText: tool.badgeText,
      acceptLabel: tool.acceptLabel,
      privacyNote: tool.privacyNote,
      steps: tool.steps,
      seoSections: tool.seoSections,
      faqs: tool.faqs,
    };
  }

  const key = tool.slug;
  return {
    isTranslated: true,
    name: tTools(`${key}.name`),
    shortName: tTools(`${key}.shortName`),
    h1: tTools(`${key}.h1`),
    tagline: tTools(`${key}.tagline`),
    badgeText: tTools(`${key}.badgeText`),
    acceptLabel: tTools(`${key}.acceptLabel`),
    privacyNote: tTools(`${key}.privacyNote`),
    steps: [
      {
        title: tTools(`${key}.steps.0.title`),
        detail: tTools(`${key}.steps.0.detail`),
      },
      {
        title: tTools(`${key}.steps.1.title`),
        detail: tTools(`${key}.steps.1.detail`),
      },
      {
        title: tTools(`${key}.steps.2.title`),
        detail: tTools(`${key}.steps.2.detail`),
      },
    ],
    seoSections: [
      {
        heading: tTools(`${key}.seoHeading`),
        paragraphs: [
          tTools(`${key}.seoParagraphs.0`),
          tTools(`${key}.seoParagraphs.1`),
        ],
        bullets: [
          tTools(`${key}.seoBullets.0`),
          tTools(`${key}.seoBullets.1`),
          tTools(`${key}.seoBullets.2`),
        ],
      },
    ],
    faqs: [
      {
        question: tTools(`${key}.faqs.0.question`),
        answer: tTools(`${key}.faqs.0.answer`),
      },
      {
        question: tTools(`${key}.faqs.1.question`),
        answer: tTools(`${key}.faqs.1.answer`),
      },
    ],
  };
}
