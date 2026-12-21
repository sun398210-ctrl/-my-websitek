"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileCheck2,
  HelpCircle,
  Lock,
  Shield,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { isTopTranslatedTool, useTranslatedToolLabel } from "@/i18n/useToolTranslation";
import {
  FEATURED_TOOL_SLUGS,
  POPULAR_TOOL_SLUGS,
  TOOLS,
  type ToolDefinition,
} from "@/lib/tools";
import { HeroDropzone } from "./HeroDropzone";
import { SampleFilesSection } from "./SampleFilesSection";
import { ToolIcon } from "./ToolIcon";
import { ToolsCatalogSection } from "./ToolsCatalogSection";

export interface SerializedHomePost {
  slug: string;
  category: string;
  readTime: string;
  shortTitle?: string;
  title: string;
  excerpt: string;
  relatedToolSlug: string;
  relatedToolName: string;
}

function PopularToolCard({ tool }: { tool: ToolDefinition }) {
  const { name, tagline } = useTranslatedToolLabel(tool);
  return (
    <Link
      href={`/${tool.slug}`}
      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 transition-all"
    >
      <div className="flex items-center justify-between mb-3.5">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor} group-hover:scale-105 transition-transform`}
        >
          <ToolIcon slug={tool.slug} className="w-5 h-5" />
        </div>
        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
          {tool.fromLabel} → {tool.toLabel}
        </span>
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
        {name}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
        {tagline}
      </p>
    </Link>
  );
}

function FeaturedToolCard({ tool }: { tool: ToolDefinition }) {
  const tHome = useTranslations("home");
  const { name, badgeText } = useTranslatedToolLabel(tool);
  return (
    <Link
      href={`/${tool.slug}`}
      className="group flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50/80 dark:from-slate-900 dark:to-slate-900/60 p-6 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-xl transition-all"
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.iconBg} ${tool.iconColor}`}
          >
            <ToolIcon slug={tool.slug} className="w-6 h-6" />
          </div>
          <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
            {badgeText}
          </span>
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
          {name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.description}
        </p>
      </div>
      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400">
        {tHome("launchWorkspace")}
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}

export function HomePageClient({
  publishedPosts,
}: {
  publishedPosts: SerializedHomePost[];
}) {
  const tHome = useTranslations("home");
  const tTools = useTranslations("tools");

  const popularTools = POPULAR_TOOL_SLUGS.map((slug) =>
    TOOLS.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const featuredTools = FEATURED_TOOL_SLUGS.map((slug) =>
    TOOLS.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const faqIndices = [0, 1, 2, 3, 4, 5] as const;

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/70 via-white to-slate-50/60 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[760px] rounded-full bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-cyan-400/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-white/90 dark:bg-slate-900/90 px-4 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 shadow-2xs mb-5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {tHome("heroPill")}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              {tHome("heroTitleLead")}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
                {" "}
                {tHome("heroTitleHighlight")}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {tHome("heroSubtitle")}
            </p>
          </div>

          <div className="mt-2 flex justify-center">
            <Image
              src="/images/hero-pdf-converter.webp"
              alt="Free Online PDF Converter"
              width={1200}
              height={528}
              priority
              className="h-[58px] sm:h-[76px] lg:h-[74px] w-auto max-w-full rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
            />
          </div>

          <div className="mt-9">
            <HeroDropzone />
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-center">
            {[
              { label: tHome("trust1Label"), sub: tHome("trust1Sub") },
              { label: tHome("trust2Label"), sub: tHome("trust2Sub") },
              { label: tHome("trust3Label"), sub: tHome("trust3Sub") },
              { label: tHome("trust4Label"), sub: tHome("trust4Sub") },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 py-3"
              >
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Sample Test Files Strip */}
      <SampleFilesSection />

      {/* 2. POPULAR PDF TOOLS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {tHome("popularEyebrow")}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {tHome("popularTitle")}
            </h2>
          </div>
          <Link
            href="#all-tools"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {tHome("jumpAllTools", { count: TOOLS.length })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <PopularToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* 3. ALL PDF TOOLS (INTERACTIVE SEARCH + 6 CATEGORY TABS) */}
      <div className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <ToolsCatalogSection maxInitialAll={12} />
      </div>

      {/* 4. FEATURED PDF TOOLS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {tHome("featuredEyebrow")}
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {tHome("featuredTitle")}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {tHome("featuredSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <FeaturedToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {tHome("howTitle")}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {tHome("howSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Upload,
                title: tHome("howStep1Title"),
                text: tHome("howStep1Text"),
              },
              {
                step: "02",
                icon: Cpu,
                title: tHome("howStep2Title"),
                text: tHome("howStep2Text"),
              },
              {
                step: "03",
                icon: FileCheck2,
                title: tHome("howStep3Title"),
                text: tHome("howStep3Text"),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="text-2xl font-black text-slate-200 dark:text-slate-800">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE PDF-CONVERTER7 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {tHome("whyTitle")}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {tHome("whySubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Lock, title: tHome("why1Title"), desc: tHome("why1Desc") },
            { icon: Zap, title: tHome("why2Title"), desc: tHome("why2Desc") },
            { icon: CheckCircle2, title: tHome("why3Title"), desc: tHome("why3Desc") },
            { icon: Shield, title: tHome("why4Title"), desc: tHome("why4Desc") },
            { icon: Sparkles, title: tHome("why5Title"), desc: tHome("why5Desc") },
            { icon: BookOpen, title: tHome("why6Title"), desc: tHome("why6Desc") },
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. LATEST EDUCATIONAL ARTICLES */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {tHome("blogEyebrow")}
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {tHome("blogTitle")}
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {tHome("readAllArticles")}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post) => {
              const displayToolName = isTopTranslatedTool(post.relatedToolSlug)
                ? tTools(`${post.relatedToolSlug}.shortName`)
                : post.relatedToolName;
              return (
                <article
                  key={post.slug}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                        {post.category}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {post.readTime}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {post.shortTitle || post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                    <Link
                      href={`/${post.relatedToolSlug}`}
                      className="text-slate-500 dark:text-slate-400 hover:text-blue-600"
                    >
                      {tHome("toolPrefix")} {displayToolName}
                    </Link>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {tHome("readGuide")}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <HelpCircle className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {tHome("faqTitle")}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {tHome("faqSubtitle")}
          </p>
        </div>

        <div className="space-y-4">
          {faqIndices.map((idx) => (
            <details
              key={idx}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-slate-900 dark:text-white">
                <span>{tHome(`faqs.${idx}.question`)}</span>
                <span className="text-blue-600 dark:text-blue-400 text-xl font-normal group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tHome(`faqs.${idx}.answer`)}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {tHome("viewAllFaqs")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 9. PRIVACY AND SECURITY INFORMATION + PLAN CTA */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-bold text-emerald-300">
                <Shield className="w-3.5 h-3.5" />
                {tHome("privacyPill")}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {tHome("privacyHeading")}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {tHome("privacyBody")}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/privacy-policy"
                  className="rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  {tHome("readPrivacyPolicy")}
                </Link>
                <Link
                  href="/data-deletion"
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors"
                >
                  {tHome("dataDeletionInfo")}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-white/5 backdrop-blur p-6 sm:p-7 space-y-4">
              <h3 className="text-lg font-extrabold">{tHome("planCardTitle")}</h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  {tHome("planBullet1")}
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  {tHome("planBullet2")}
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  {tHome("planBullet3")}
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-500 transition-colors"
                >
                  {tHome("comparePlans")}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10 transition-colors"
                >
                  {tHome("openDashboard")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
