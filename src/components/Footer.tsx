import React from "react";
import Link from "next/link";
import { FileText, Lock, ShieldCheck } from "lucide-react";
import { CORE_SEO_ARTICLES } from "@/lib/blog";
import { SUPPORT_EMAIL } from "@/lib/seo";
import { POPULAR_TOOL_SLUGS, TOOL_CATEGORIES, TOOLS } from "@/lib/tools";

export function Footer() {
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
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
                <FileText className="w-5 h-5" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                PDF-<span className="text-blue-600 dark:text-blue-400">Converter7</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              Privacy-first PDF conversion, editing, signing, OCR, and document
              analysis running in your browser. Core tools execute locally in device
              memory without uploading sensitive files to external storage.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                <Lock className="w-3.5 h-3.5" />
                Client-Side RAM Processing
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 font-semibold text-blue-700 dark:text-blue-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                HTTPS &amp; Security Headers
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              Support:{" "}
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
              Popular PDF Tools
            </h3>
            <ul className="space-y-2.5 text-sm">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tool Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Tool Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/tools"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  All {TOOLS.length} PDF Tools
                </Link>
              </li>
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/tools?category=${cat.id}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {cat.label}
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
              Educational Guides
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/blog"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Blog Hub (20+ Guides)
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
              Company &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Plans &amp; Pricing
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-blue-600 dark:hover:text-blue-400">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-blue-600 dark:hover:text-blue-400">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/data-deletion" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Data Deletion
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/sitemap" className="hover:text-blue-600 dark:hover:text-blue-400">
                  HTML Sitemap
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} PDF-Converter7. All rights reserved. Built with
            privacy-first document engineering.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white">
              Privacy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Terms
            </Link>
            <Link href="/cookie-policy" className="hover:text-slate-900 dark:hover:text-white">
              Cookies
            </Link>
            <Link href="/data-deletion" className="hover:text-slate-900 dark:hover:text-white">
              Data Deletion
            </Link>
            <Link href="/admin" className="hover:text-slate-900 dark:hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
