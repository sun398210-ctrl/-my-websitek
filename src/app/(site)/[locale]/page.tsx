import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";
import { getToolBySlug, TOOLS } from "@/lib/tools";

interface DynamicToolPageProps {
  params: Promise<{ locale: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({
    locale: t.slug,
  }));
}

export async function generateMetadata({
  params,
}: DynamicToolPageProps): Promise<Metadata> {
  const { locale: toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }
  return getToolPageMetadata(tool.slug);
}

export default async function DynamicToolPage({ params }: DynamicToolPageProps) {
  const { locale: toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool) {
    notFound();
  }
  return <ToolLandingPage slug={tool.slug} />;
}
