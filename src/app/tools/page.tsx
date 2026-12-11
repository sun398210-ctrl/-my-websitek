import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { ToolIcon } from "@/components/ToolIcon";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "All Free Online PDF Converter Tools",
  description:
    "Explore all 9 browser-based PDF tools on PDFMaster: PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, Compress PDF, Merge PDF, Split PDF, PDF to Excel, and PDF to Text.",
  path: "/tools",
  keywords: [
    "all PDF tools",
    "free online PDF converter",
    "PDF to Word",
    "PDF to Excel",
    "Compress PDF",
    "Merge PDF",
  ],
});

export default function ToolsDirectoryPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All PDF Tools", path: "/tools" },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
            {TOOLS.length} Free Browser PDF Tools
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            All Free Online PDF Converter Tools
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Fast, private, and 100% client-side. Convert PDF to Word, Excel, JPG,
            or merge, split, and compress files with zero uploads or watermarks.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Back to Homepage
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            href={`/${tool.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-400 hover:shadow-lg transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor}`}
                >
                  <ToolIcon slug={tool.slug} className="w-6 h-6" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-700">
                  {tool.fromLabel} → {tool.toLabel}
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-blue-600">
                {tool.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {tool.description}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>Launch {tool.shortName}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
