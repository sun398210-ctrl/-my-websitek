import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { ToolsCatalogSection } from "@/components/ToolsCatalogSection";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { TOOL_CATEGORIES, TOOLS, type ToolCategoryId } from "@/lib/tools";

export const metadata = buildPageMetadata({
  title: "All Free Online PDF Tools — Convert, Organize, Compress, Edit & AI",
  description:
    "Explore all 44 browser-based PDF tools on PDF-Converter7: convert PDF to Word, Excel, PowerPoint, JPG, PNG, merge, split, compress, edit, sign, OCR, protect, unlock, and translate PDFs.",
  path: "/tools",
  keywords: [
    "All PDF tools",
    "PDF Converter",
    "free online PDF tools",
    "PDF editor free",
    "AI PDF tools",
  ],
});

interface ToolsPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function ToolsDirectoryPage({ searchParams }: ToolsPageProps) {
  const params = await searchParams;
  const initialQuery = typeof params.q === "string" ? params.q : "";
  const validCategories = new Set<string>(TOOL_CATEGORIES.map((c) => c.id));
  const initialCategory: ToolCategoryId | "all" =
    typeof params.category === "string" && validCategories.has(params.category)
      ? (params.category as ToolCategoryId)
      : "all";

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All PDF Tools", path: "/tools" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Directory Header */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              All PDF Tools
            </span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            All {TOOLS.length} Online PDF Tools
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            Every PDF-Converter7 utility is free to try, works across desktop and mobile
            browsers, and keeps core document processing local inside browser RAM—never
            stamping hidden watermarks onto your downloads.
          </p>
        </div>
      </section>

      <ToolsCatalogSection
        initialQuery={initialQuery}
        initialCategory={initialCategory}
        heading="Browse & Filter Tools"
        subtitle="Filter across 6 categories or type any format, task, or workflow keyword."
      />
    </div>
  );
}
