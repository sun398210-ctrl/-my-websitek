"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp } from "@/contexts/AppContext";
import { CORE_SEO_ARTICLES } from "@/lib/blog";
import {
  getToolBySlug,
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolSlug,
} from "@/lib/tools";

const MOBILE_POPULAR_SLUGS: ToolSlug[] = [
  "pdf-to-word",
  "merge-pdf",
  "compress-pdf",
  "split-pdf",
  "edit-pdf",
  "jpg-to-pdf",
];
import { useTranslatedToolLabel } from "@/i18n/useToolTranslation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ToolIcon } from "./ToolIcon";

function NavMegaToolLink({
  tool,
  onClick,
}: {
  tool: ToolDefinition;
  onClick: () => void;
}) {
  const { name } = useTranslatedToolLabel(tool);
  return (
    <Link
      href={`/${tool.slug}`}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tool.iconBg} ${tool.iconColor}`}
      >
        <ToolIcon slug={tool.slug} className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
          {name}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
          {tool.fromLabel} → {tool.toLabel}
        </div>
      </div>
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const tNav = useTranslations("nav");
  const tCat = useTranslations("categories");
  const {
    user,
    plan,
    theme,
    toggleTheme,
    remainingFree,
    dailyLimit,
    hydrated,
    setAuthModalOpen,
    logout,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"tools" | "blog" | "more" | null>(null);
  const [activeCategory, setActiveCategory] = useState<ToolCategoryId>("conversion");
  const [quickSearch, setQuickSearch] = useState("");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    closeMenus();
    router.push(q ? `/tools?q=${encodeURIComponent(q)}` : "/tools");
  };

  const activeCategoryTools = getToolsByCategory(activeCategory);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 dark:supports-[backdrop-filter]:bg-slate-950/85"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {tNav("skipToContent")}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-1.5 sm:gap-2.5 group min-w-0 shrink"
        >
          <Image
            src="/brand-icon.png"
            alt="PDF-Converter7"
            width={36}
            height={36}
            priority
            className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
            PDF-<span className="text-blue-600 dark:text-blue-400">Converter7</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {/* Tools Mega Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "tools" ? null : "tools"))
              }
              aria-expanded={openMenu === "tools"}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                pathname.startsWith("/tools") || openMenu === "tools"
                  ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                  : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {tNav("pdfTools")}
              <span className="rounded-full bg-blue-100 dark:bg-blue-900/70 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                {TOOLS.length}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "tools" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "tools" && (
              <div className="absolute left-0 mt-2 w-[700px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {TOOLS.length} Browser PDF Tools — Choose a Category
                  </span>
                  <Link
                    href="/tools"
                    onClick={closeMenus}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    {tNav("browseAllTools", { count: TOOLS.length })} →
                  </Link>
                </div>
                <div className="grid grid-cols-12 gap-4">
                  {/* Category Sidebar */}
                  <div className="col-span-4 border-r border-slate-100 dark:border-slate-800 pr-3 space-y-1">
                    {TOOL_CATEGORIES.map((cat) => {
                      const active = activeCategory === cat.id;
                      const count = getToolsByCategory(cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setActiveCategory(cat.id)}
                          onClick={() => setActiveCategory(cat.id)}
                          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? "bg-blue-600 text-white"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span>{tCat(cat.id)}</span>
                          <span
                            className={`text-[10px] rounded-full px-1.5 py-0.5 ${
                              active
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                    <Link
                      href="/tools"
                      onClick={closeMenus}
                      className="mt-2 block rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-3 py-2 text-center text-xs font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950"
                    >
                      {tNav("browseAllTools", { count: TOOLS.length })} →
                    </Link>
                  </div>

                  {/* Active Category Tools Grid */}
                  <div className="col-span-8">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {tCat(activeCategory)}
                      </span>
                      <Link
                        href={`/tools?category=${activeCategory}`}
                        onClick={closeMenus}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {tNav("viewCategory")} →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                      {activeCategoryTools.map((tool) => (
                        <NavMegaToolLink
                          key={tool.slug}
                          tool={tool}
                          onClick={closeMenus}
                        />
                      ))}
                    </div>
                  </div>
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
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                pathname.startsWith("/blog")
                  ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                  : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {tNav("guides")}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "blog" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "blog" && (
              <div className="absolute left-0 mt-2 w-[360px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 shadow-xl">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {tNav("popularGuidesHeader")}
                </div>
                <div className="mt-1 space-y-0.5 max-h-72 overflow-y-auto">
                  {CORE_SEO_ARTICLES.slice(0, 8).map((post) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      onClick={closeMenus}
                      className="block rounded-xl px-3 py-2 hover:bg-blue-50/70 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {post.shortTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {post.category} · {post.readTime}
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-2 border-t border-slate-100 dark:border-slate-800 pt-2">
                  <Link
                    href="/blog"
                    onClick={closeMenus}
                    className="block rounded-xl bg-slate-900 dark:bg-blue-600 px-3 py-2 text-center text-xs font-bold text-white hover:opacity-90"
                  >
                    {tNav("exploreBlogHub")} →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/pricing"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              pathname === "/pricing"
                ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {tNav("pricing")}
          </Link>

          <Link
            href="/about"
            onClick={closeMenus}
            className={`rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              pathname === "/about"
                ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {tNav("about")}
          </Link>

          {/* More / Legal Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "more" ? null : "more"))
              }
              aria-expanded={openMenu === "more"}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                openMenu === "more"
                  ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                  : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {tNav("more")}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === "more" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "more" && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-xl">
                {[
                  { href: "/faq", label: tNav("faq") },
                  { href: "/contact", label: tNav("contact") },
                  { href: "/privacy-policy", label: tNav("privacyPolicy") },
                  { href: "/terms-and-conditions", label: tNav("termsOfService") },
                  { href: "/cookie-policy", label: tNav("cookiePolicy") },
                  { href: "/data-deletion", label: tNav("dataDeletion") },
                  { href: "/disclaimer", label: tNav("disclaimer") },
                  { href: "/sitemap", label: tNav("htmlSitemap") },
                  { href: "/account", label: tNav("userDashboard") },
                  ...(user?.role === "admin"
                    ? [{ href: "/admin", label: tNav("adminConsole") }]
                    : []),
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenus}
                    className="block rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Compact Quick Search Bar */}
        <form
          onSubmit={handleQuickSearchSubmit}
          className="hidden xl:flex items-center relative w-44 2xl:w-52"
          role="search"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder={tNav("searchPlaceholder")}
            aria-label={tNav("searchPlaceholder")}
            className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </form>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <Link
            href="/tools"
            aria-label={tNav("browseAllTools", { count: TOOLS.length })}
            title={tNav("browseAllTools", { count: TOOLS.length })}
            className="inline-flex xl:hidden rounded-full border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>
          <LanguageSwitcher variant="desktop" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? tNav("lightMode") : tNav("darkMode")}
            title={theme === "dark" ? tNav("lightMode") : tNav("darkMode")}
            className="rounded-full border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {hydrated && theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {hydrated && (
            <Link
              href="/pricing"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                plan === "pro"
                  ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
              title={tNav("pricing")}
            >
              {plan === "pro" ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {tNav("proPlan")}
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {tNav("freeLeft", { remaining: remainingFree, limit: dailyLimit })}
                </>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-2.5 pr-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span className="max-w-[95px] truncate">{user.name}</span>
              </Link>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  title={tNav("adminConsole")}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-900 dark:bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  {tNav("admin")}
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                title={tNav("signOut")}
                aria-label={tNav("signOut")}
                className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-full bg-blue-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {tNav("signIn")}
            </button>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-1.5">
          <LanguageSwitcher variant="desktop" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? tNav("lightMode") : tNav("darkMode")}
            className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200"
          >
            {hydrated && theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <LanguageSwitcher variant="mobile" onSelectComplete={closeMenus} />

          <form onSubmit={handleQuickSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder={tNav("mobileSearchPlaceholder", { count: TOOLS.length })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </form>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Most Popular Tools
              </span>
              <Link
                href="/tools"
                onClick={closeMenus}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                All {TOOLS.length} →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {MOBILE_POPULAR_SLUGS.map((slug) => {
                const popTool = getToolBySlug(slug);
                if (!popTool) return null;
                return (
                  <NavMegaToolLink
                    key={popTool.slug}
                    tool={popTool}
                    onClick={closeMenus}
                  />
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            {TOOL_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/tools?category=${cat.id}`}
                onClick={closeMenus}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 text-xs font-bold text-slate-800 dark:text-slate-100"
              >
                <div>{tCat(cat.id)}</div>
                <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                  {tNav("toolsCount", { count: getToolsByCategory(cat.id).length })}
                </div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
            {[
              { href: "/", label: "PDF-Converter7" },
              { href: "/tools", label: tNav("browseAllTools", { count: TOOLS.length }) },
              { href: "/blog", label: tNav("guides") },
              { href: "/pricing", label: tNav("pricing") },
              { href: "/faq", label: tNav("faq") },
              { href: "/about", label: tNav("about") },
              { href: "/contact", label: tNav("contact") },
              { href: "/account", label: tNav("userDashboard") },
              ...(user?.role === "admin"
                ? [{ href: "/admin", label: tNav("adminConsole") }]
                : []),
              { href: "/privacy-policy", label: tNav("privacyPolicy") },
              { href: "/terms-and-conditions", label: tNav("termsOfService") },
              { href: "/cookie-policy", label: tNav("cookiePolicy") },
              { href: "/data-deletion", label: tNav("dataDeletion") },
              { href: "/sitemap", label: tNav("htmlSitemap") },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {plan === "pro"
                ? tNav("proUnlimitedActive")
                : tNav("freeLeftToday", { remaining: remainingFree, limit: dailyLimit })}
            </span>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {tNav("signOut")} ({user.name})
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
                {tNav("signIn")}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
