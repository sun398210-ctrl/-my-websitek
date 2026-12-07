import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getToolBySlug, TOOLS } from "@/lib/tools";
import { ToolWorkspace } from "@/components/ToolWorkspace";
import { ToolIcon } from "@/components/ToolIcon";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return {
      title: "Tool Not Found",
    };
  }
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      type: "website",
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const relatedTools = TOOLS.filter((t) => t.slug !== tool.slug).slice(0, 4);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/tools" className="hover:text-blue-600 transition-colors">
            Tools
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-900">{tool.name}</span>
        </nav>

        {/* Interactive Tool Workspace */}
        <ToolWorkspace tool={tool} />

        {/* How It Works */}
        <section className="mx-auto mt-16 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 text-center">
            How {tool.name} Works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tool.steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Tool FAQs */}
        <section className="mx-auto mt-14 max-w-4xl">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tool.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Tools */}
        <section className="mx-auto mt-16 max-w-5xl border-t border-slate-200 pt-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Explore More PDFMaster Tools
            </h2>
            <Link
              href="/tools"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all 8 →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/tools/${rel.slug}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rel.iconBg} ${rel.iconColor}`}
                >
                  <ToolIcon slug={rel.slug} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {rel.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {rel.fromLabel} → {rel.toLabel}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
