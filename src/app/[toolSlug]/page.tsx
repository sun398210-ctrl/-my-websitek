import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";
import { getToolBySlug, TOOLS } from "@/lib/tools";

interface DynamicToolPageProps {
  params: Promise<{ toolSlug: string }>;
}

const LEGACY_EXPLICIT_SLUGS = new Set([
  "pdf-to-word",
  "word-to-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "pdf-to-excel",
  "pdf-to-text",
]);

export function generateStaticParams() {
  return TOOLS.filter((t) => !LEGACY_EXPLICIT_SLUGS.has(t.slug)).map((t) => ({
    toolSlug: t.slug,
  }));
}

export async function generateMetadata({
  params,
}: DynamicToolPageProps): Promise<Metadata> {
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }
  return getToolPageMetadata(tool.slug);
}

export default async function DynamicToolPage({ params }: DynamicToolPageProps) {
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool) {
    notFound();
  }
  return <ToolLandingPage slug={tool.slug} />;
}
