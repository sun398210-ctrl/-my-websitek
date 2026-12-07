import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { ToolIcon } from "@/components/ToolIcon";

export const metadata: Metadata = {
  title: "All PDF Tools — Free Browser PDF Converters",
  description:
    "Explore all 8 browser-based PDF tools on PDFMaster: PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, Merge PDF, Split PDF, Compress PDF, and PDF to Text.",
};

export default function ToolsDirectoryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
          8 Browser PDF Tools
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Every PDF Tool You Need
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Fast, private, and 100% client-side. No signup needed for free daily
          conversions.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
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
