import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lock,
  Smartphone,
  Zap,
} from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { HeroDropzone } from "@/components/HeroDropzone";
import { SampleFilesSection } from "@/components/SampleFilesSection";
import { ToolIcon } from "@/components/ToolIcon";

export const metadata: Metadata = {
  title: "PDFMaster — Convert PDF in Seconds | Free Online PDF Converter",
  description:
    "Convert PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, Merge, Split, Compress, and extract text in seconds. 100% browser-based, fast, and private.",
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PDFMaster",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free, fast, browser-based PDF converter tools including PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, Merge PDF, Split PDF, Compress PDF, and PDF to Text.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
            100% Browser-Based · No Signup for Free Use · Files Stay Private
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Convert PDF in <span className="text-blue-600">Seconds</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
            Every essential PDF tool in one fast workspace. Convert to Word or
            JPG, merge, split, compress, and extract text right inside your
            browser.
          </p>

          <HeroDropzone />

          {/* Quick Trust Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Free: 2 files/day, no account required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Zero server uploads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              Works on desktop &amp; mobile
            </span>
          </div>
        </div>
      </section>

      {/* Grid of All 8 Tools */}
      <section
        id="tools"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            All-in-One PDF Toolkit
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Pick a converter below to jump straight into a dedicated, clutter-free
            workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-400 hover:shadow-[0_12px_30px_-10px_rgba(26,115,232,0.2)] hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor} group-hover:scale-105 transition-transform`}
                  >
                    <ToolIcon slug={tool.slug} className="w-6 h-6" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                    {tool.fromLabel} → {tool.toLabel}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tool.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                <span>Open {tool.shortName}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why PDFMaster Strip */}
      <section className="border-y border-slate-200/80 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Lock,
                title: "100% Local Privacy",
                desc: "Your PDFs and Word files are processed right inside your browser—nothing is ever uploaded to any server.",
              },
              {
                icon: Zap,
                title: "Instant Conversion",
                desc: "Powered by pdf-lib and Mozilla PDF.js for near-instant merging, splitting, rendering, and text extraction.",
              },
              {
                icon: Smartphone,
                title: "Built for Phone & Desktop",
                desc: "Responsive drag-and-drop and tap-friendly controls work cleanly on iOS, Android, tablets, and laptops.",
              },
              {
                icon: Cpu,
                title: "Zero Watermarks",
                desc: "Every converted Word, JPG, TXT, and PDF output stays completely clean with zero branding overlays.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sample Files Section */}
      <SampleFilesSection />

      {/* Simple Pricing CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-10 sm:px-12 sm:py-12 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50">
                Simple, Transparent Pricing
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
                Start Free Today — Upgrade Anytime for $5/month
              </h2>
              <p className="mt-2 text-sm sm:text-base text-blue-100">
                Free includes 2 conversions per day with zero signup. Need more?
                Go Pro for unlimited daily conversions across every tool.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/pricing"
                className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
              >
                View Pricing Plans
              </Link>
              <Link
                href="/tools/pdf-to-word"
                className="rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Try Free Converter
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
