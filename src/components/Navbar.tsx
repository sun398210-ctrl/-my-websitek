"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Crown,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog";
import { ToolIcon } from "./ToolIcon";
import { useAppContext } from "@/contexts/AppContext";

export function Navbar() {
  const pathname = usePathname();
  const {
    plan,
    user,
    remainingFree,
    dailyLimit,
    setAuthModalOpen,
    logout,
    hydrated,
  } = useAppContext();

  const [openMenu, setOpenMenu] = useState<"tools" | "blog" | "more" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const isToolRoute =
    pathname.startsWith("/tools") ||
    TOOLS.some((t) => pathname === `/${t.slug}`);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-2.5 group focus:outline-none shrink-0"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm group-hover:bg-blue-700 transition-colors">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path
                d="M6 3.5h7.5L18.5 8.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M13.5 3.5V8.5H18.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 13h7M8.5 16.5h4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            PDF<span className="text-blue-600">Master</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav ref={navRef} className="hidden lg:flex items-center gap-0.5">
          <Link
            href="/"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              pathname === "/"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            Home
          </Link>

          {/* Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "tools" ? null : "tools"))
              }
              aria-expanded={openMenu === "tools"}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isToolRoute
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Tools
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "tools" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "tools" && (
              <div className="absolute left-0 mt-2 w-[540px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    All {TOOLS.length} Browser PDF Tools
                  </span>
                  <Link
                    href="/tools"
                    onClick={closeMenus}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View All Tools →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TOOLS.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/${tool.slug}`}
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-blue-50/70 transition-colors group"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tool.iconBg} ${tool.iconColor}`}
                      >
                        <ToolIcon slug={tool.slug} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                          {tool.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {tool.fromLabel} → {tool.toLabel}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Blog Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "blog" ? null : "blog"))
              }
              aria-expanded={openMenu === "blog"}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                pathname.startsWith("/blog")
                  ? "bg-pink-50 text-purple-700"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Blog
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "blog" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "blog" && (
              <div className="absolute left-0 mt-2 w-[520px] rounded-2xl border border-pink-200 bg-white p-4 shadow-xl">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    11 Free PDF Guides &amp; Tutorials
                  </span>
                  <Link
                    href="/blog"
                    onClick={closeMenus}
                    className="text-xs font-semibold text-pink-600 hover:underline"
                  >
                    View All Guides →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                  {BLOG_POSTS.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      onClick={closeMenus}
                      className="rounded-xl p-2.5 hover:bg-gradient-to-r hover:from-pink-50 hover:to-purple-50 transition-colors group"
                    >
                      <div className="text-xs font-semibold text-slate-900 group-hover:text-purple-700 line-clamp-1">
                        {post.shortTitle}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {post.category}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/about"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              pathname === "/about"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            About Us
          </Link>

          <Link
            href="/contact"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              pathname === "/contact"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            Contact Us
          </Link>

          <Link
            href="/privacy-policy"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              pathname === "/privacy-policy" || pathname === "/privacy"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            Privacy Policy
          </Link>

          {/* More / Legal Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "more" ? null : "more"))
              }
              aria-expanded={openMenu === "more"}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                ["/terms-and-conditions", "/terms", "/disclaimer", "/sitemap", "/faq", "/pricing"].includes(
                  pathname
                )
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Pages
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "more" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "more" && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {[
                  { href: "/terms-and-conditions", label: "Terms & Conditions" },
                  { href: "/privacy-policy", label: "Privacy Policy" },
                  { href: "/faq", label: "FAQ" },
                  { href: "/pricing", label: "Pricing" },
                  { href: "/disclaimer", label: "Disclaimer" },
                  { href: "/sitemap", label: "HTML Sitemap" },
                  { href: "/tools", label: "All PDF Tools" },
                  { href: "/blog", label: "All Blog Posts" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenus}
                    className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {hydrated && (
            <Link
              href="/pricing"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                plan === "pro"
                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
              }`}
              title="Daily conversion status"
            >
              {plan === "pro" ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-blue-600" />
                  Pro Unlimited
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  {remainingFree}/{dailyLimit} Free Today
                </>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 pl-2.5 pr-3 py-1.5 text-xs font-medium text-slate-700">
                <UserIcon className="w-3.5 h-3.5 text-blue-600" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="lg:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                onClick={closeMenus}
                className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-semibold text-slate-800"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tool.iconBg} ${tool.iconColor}`}
                >
                  <ToolIcon slug={tool.slug} className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{tool.name}</span>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-3">
            {[
              { href: "/", label: "Home" },
              { href: "/tools", label: "All PDF Tools" },
              { href: "/blog", label: "Blog (11 Guides)" },
              { href: "/faq", label: "FAQ" },
              { href: "/pricing", label: "Pricing" },
              { href: "/about", label: "About Us" },
              { href: "/contact", label: "Contact Us" },
              { href: "/privacy-policy", label: "Privacy Policy" },
              { href: "/terms-and-conditions", label: "Terms & Conditions" },
              { href: "/disclaimer", label: "Disclaimer" },
              { href: "/sitemap", label: "HTML Sitemap" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-pink-50 hover:text-purple-700"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs font-medium text-slate-600">
              {plan === "pro"
                ? "Pro Unlimited Active"
                : `${remainingFree}/${dailyLimit} Free files left today`}
            </span>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700"
              >
                Sign out ({user.name})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAuthModalOpen(true);
                }}
                className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
