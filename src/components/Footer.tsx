"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp } from "@/contexts/AppContext";
import { useTranslatedToolLabel } from "@/i18n/useToolTranslation";
import { CORE_SEO_ARTICLES } from "@/lib/blog";
import { SUPPORT_EMAIL } from "@/lib/seo";
import {
  POPULAR_TOOL_SLUGS,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolDefinition,
} from "@/lib/tools";

function FooterToolLink({ tool }: { tool: ToolDefinition }) {
  const { name } = useTranslatedToolLabel(tool);
  return (
    <Link
      href={`/${tool.slug}`}
      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
    >
      {name}
    </Link>
  );
}

export function Footer() {
  const tFooter = useTranslations("footer");
  const tCat = useTranslations("categories");
  const tNav = useTranslations("nav");
  const { user, hydrated } = useApp();

  const popularTools = TOOLS.filter((t) =>
    POPULAR_TOOL_SLUGS.slice(0, 9).includes(t.slug)
  );
  const topGuides = CORE_SEO_ARTICLES.slice(0, 7);

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-6">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/brand-icon.png"
                alt="PDF-Converter7"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
              />
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                PDF-<span className="text-blue-600 dark:text-blue-400">Converter7</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              {tFooter("tagline")}
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                <Lock className="w-3.5 h-3.5" />
                {tFooter("ramBadge")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 font-semibold text-blue-700 dark:text-blue-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                {tFooter("httpsBadge")}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {tFooter("supportLabel")}{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          {/* Popular Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tFooter("popularTitle")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <FooterToolLink tool={tool} />
                </li>
              ))}
            </ul>
          </div>

          {/* Tool Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tFooter("categoriesTitle")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/tools"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {tFooter("allToolsLink", { count: TOOLS.length })}
                </Link>
              </li>
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/tools?category=${cat.id}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {tCat(cat.id)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/ocr-pdf"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  OCR PDF Online
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-pdf"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Sign PDF Online
                </Link>
              </li>
            </ul>
          </div>

          {/* Educational Guides */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tFooter("guidesTitle")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/blog"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {tFooter("blogHubLink")}
                </Link>
              </li>
              <li>
                <Link
                  href="/ur/blog"
                  hrefLang="ur"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Urdu PDF Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/ar/blog"
                  hrefLang="ar"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Arabic PDF Guides
                </Link>
              </li>
              {topGuides.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {post.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tFooter("companyTitle")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("pricing")}
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("userDashboard")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("contact")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("faq")}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("privacyPolicy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {tNav("termsOfService")}
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("cookiePolicy")}
                </Link>
              </li>
              <li>
                <Link href="/data-deletion" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("dataDeletion")}
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("disclaimer")}
                </Link>
              </li>
              <li>
                <Link href="/sitemap" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {tNav("htmlSitemap")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} PDF-Converter7. {tFooter("copyright")}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white">
              {tNav("privacyPolicy")}
            </Link>
            <Link
              href="/terms-and-conditions"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              {tNav("termsOfService")}
            </Link>
            <Link href="/cookie-policy" className="hover:text-slate-900 dark:hover:text-white">
              {tNav("cookiePolicy")}
            </Link>
            <Link href="/data-deletion" className="hover:text-slate-900 dark:hover:text-white">
              {tNav("dataDeletion")}
            </Link>
            {hydrated && user?.role === "admin" && (
              <Link href="/admin" className="hover:text-slate-900 dark:hover:text-white">
                {tNav("admin")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
