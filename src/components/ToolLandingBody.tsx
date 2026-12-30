"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Home,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useI18n } from "@/i18n/I18nProvider";
import {
  useTranslatedTool,
  useTranslatedToolLabel,
} from "@/i18n/useToolTranslation";
import { SITE_NAME } from "@/lib/seo";
import { TOOLS, type ToolDefinition } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";
import { ToolWorkspace } from "./ToolWorkspace";
import { AdSlot } from "./AdSlot";

export interface SerializedRelatedPost {
  slug: string;
  category: string;
  shortTitle: string;
  excerpt: string;
}

function RelatedToolCard({ rel }: { rel: ToolDefinition }) {
  const { name } = useTranslatedToolLabel(rel);
  return (
    <Link
      href={`/${rel.slug}`}
      className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rel.iconBg} ${rel.iconColor}`}
        >
          <ToolIcon slug={rel.slug} className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 truncate">
            {name}
          </div>
          <div className="text-[11px] text-slate-500">
            {rel.fromLabel} → {rel.toLabel}
          </div>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
    </Link>
  );
}

export function ToolLandingBody({
  tool,
  relatedTools,
  relatedPosts,
}: {
  tool: ToolDefinition;
  relatedTools: ToolDefinition[];
  relatedPosts: SerializedRelatedPost[];
}) {
  const { locale } = useI18n();
  const translated = useTranslatedTool(tool);
  const tPage = useTranslations("toolPage");
  const tCat = useTranslations("categories");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          {tPage("home")}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/tools" className="hover:text-blue-600 transition-colors">
          {tPage("allTools")}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/tools?category=${tool.category}`}
          className="hover:text-blue-600 transition-colors"
        >
          {tCat(tool.category)}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-900 dark:text-white">
          {translated.name}
        </span>
      </nav>

      {locale !== "en" && !translated.isTranslated && (
        <div
          role="note"
          className="mb-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300"
        >
          {tPage("partialToolNotice")}
        </div>
      )}

      {/* Interactive Tool Workspace (renders the page H1) */}
      <ToolWorkspace tool={tool} />

      {/* Technical Specifications, Limits & Troubleshooting Summary */}
      <section
        aria-label={`${translated.name} technical specifications`}
        className="mx-auto mt-10 max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3.5">
            <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-[10px]">
              Supported Formats
            </div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white">
              {translated.acceptLabel}
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3.5">
            <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-[10px]">
              Output Format
            </div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white">
              {tool.toLabel} {tool.multiple ? "· Multi-file batch" : "· Single document"}
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3.5">
            <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-[10px]">
              Access &amp; File Guideline
            </div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white">
              {tool.processingMode === "browser-only"
                ? "100% Free · Unlimited · Up to 150 MB RAM"
                : "100% Free · Local AI + Optional BYOK"}
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3.5">
            <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-[10px]">
              Processing Architecture
            </div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white">
              {tool.processingMode === "hybrid-ai"
                ? "Local RAM + Optional AI"
                : "100% Browser RAM (No Upload)"}
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Technical limitations:</strong> Encrypted PDFs require valid authorized decryption via{" "}
            <Link href="/unlock-pdf" className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              Unlock PDF
            </Link>{" "}
            first; image-only scans need{" "}
            <Link href="/ocr-pdf" className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              OCR PDF
            </Link>{" "}
            to extract editable text.
          </span>
          <Link
            href="/faq#troubleshooting"
            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
          >
            Troubleshooting Guide →
          </Link>
        </p>
      </section>

      {/* How It Works */}
      <section className="mx-auto mt-16 max-w-4xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-center">
          {tPage("howItWorks", { name: translated.name })}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {translated.steps.map((step, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Rich SEO Content Sections */}
      <section className="mx-auto mt-14 max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xs space-y-8">
        {translated.seoSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 rounded-2xl border border-blue-100 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/30 p-4 sm:p-5">
                {section.bullets.map((bullet, bIdx) => (
                  <li
                    key={bIdx}
                    className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {/* Privacy Guarantee Box */}
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 p-5 flex items-start gap-3">
          {tool.processingMode === "hybrid-ai" ? (
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white">
              {tPage("privacyHeading")}
            </p>
            <p>{translated.privacyNote}</p>
            <p>
              {tPage("reviewOur")}{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {tPage("privacyPolicy")}
              </Link>{" "}
              {tPage("and")}{" "}
              <Link
                href="/data-deletion"
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {tPage("dataDeletion")}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Tool FAQs */}
      <section className="mx-auto mt-14 max-w-4xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-5">
          {tPage("faqsHeading", { name: translated.name })}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {translated.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {faq.question}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Policy-Safe Editorial Ad Container (below instructions & FAQs, far from upload/download controls) */}
      <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL} />

      {/* Related Blog Guides */}
      {relatedPosts.length > 0 && (
        <section className="mx-auto mt-14 max-w-5xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              {tPage("guidesHeading", { name: translated.name })}
            </h2>
            <Link
              href="/blog"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {tPage("viewAllGuides")} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {post.category}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  {post.shortTitle}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related & More Tools */}
      <section className="mx-auto mt-16 max-w-6xl border-t border-slate-200 dark:border-slate-800 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {tPage("relatedTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {tPage("relatedSubtitle")} ({SITE_NAME}):{" "}
              <Link
                href="/tools"
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {tPage("allToolsCount", { count: TOOLS.length })}
              </Link>
              .
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 px-4 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors"
          >
            {tPage("allToolsCount", { count: TOOLS.length })}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((rel) => (
            <RelatedToolCard key={rel.slug} rel={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}
