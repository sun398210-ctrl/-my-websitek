import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Main Pages */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-xs">
                PM
              </div>
              <span className="text-lg font-bold text-slate-900">
                PDF<span className="text-blue-600">Master</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Fast, modern PDF conversion tools running 100% locally inside your
              browser. Zero server uploads, zero waiting.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Client-Side Private
            </div>
          </div>

          {/* All 8 PDF Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              PDF Tools
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/tools"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  All PDF Tools List
                </Link>
              </li>
              {TOOLS.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company, Support & Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Company &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Home — PDFMaster
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-600 hover:text-blue-600 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-slate-600 hover:text-pink-600 transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-600 hover:text-pink-600 transition-colors">
                  FAQ Page
                </Link>
              </li>
              <li>
                <Link href="/sitemap" className="text-slate-600 hover:text-pink-600 transition-colors">
                  Sitemap Page
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Blog Guides Col 1 */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              PDF Blog Guides
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/blog"
                  className="font-semibold text-purple-700 hover:underline"
                >
                  All PDF Guides
                </Link>
              </li>
              {BLOG_POSTS.slice(0, 5).map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-slate-600 hover:text-pink-600 transition-colors"
                  >
                    {post.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Blog Guides Col 2 */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              More Tutorials
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {BLOG_POSTS.slice(5).map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-slate-600 hover:text-pink-600 transition-colors"
                  >
                    {post.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 PDFMaster. Built for fast, private PDF workflows.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/about" className="hover:text-blue-600 transition-colors">
              About Us
            </Link>
            <Link href="/privacy-policy" className="hover:text-blue-600 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="hover:text-blue-600 transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/contact" className="hover:text-blue-600 transition-colors">
              Contact Us
            </Link>
            <Link href="/disclaimer" className="hover:text-blue-600 transition-colors">
              Disclaimer
            </Link>
            <Link href="/faq" className="hover:text-blue-600 transition-colors">
              FAQ
            </Link>
            <Link href="/sitemap" className="hover:text-blue-600 transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
