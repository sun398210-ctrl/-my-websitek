"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  Edit3,
  FileText,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import type { BlogPost, BlogPostStatus, BlogQualityReport } from "@/lib/blog-types";
import type { ContactMessage, PublicUser, SiteSettings } from "@/lib/db/store";
import type { KeywordStrategyEntry, SearchIntent, TrendDirection } from "@/lib/keywords";
import { TOOLS } from "@/lib/tools";

type AdminTab =
  | "overview"
  | "analytics"
  | "cms"
  | "keywords"
  | "users"
  | "inbox"
  | "settings";

interface OverviewResponse {
  ok: boolean;
  persistence: { mode: string; label: string };
  environment: {
    authSecretConfigured: boolean;
    cloudAiConfigured: boolean;
    processingBackendConfigured: boolean;
  };
  totals: {
    users: number;
    proUsers: number;
    toolsCount: number;
    postsTotal: number;
    postsPublished: number;
    postsDraft: number;
    postsScheduled: number;
    keywordsCount: number;
    totalUploads: number;
    totalSuccesses: number;
    totalFailures: number;
    totalDownloads: number;
    totalBlogVisits: number;
    unreadContacts: number;
  };
  popularTools: Array<{
    slug: string;
    name: string;
    views: number;
    uploads: number;
    successes: number;
    failures: number;
    downloads: number;
  }>;
  toolUsage: Array<{
    slug: string;
    name: string;
    views: number;
    uploads: number;
    successes: number;
    failures: number;
    downloads: number;
  }>;
  blogPerformance: Array<{
    slug: string;
    visits: number;
    totalReadSeconds: number;
  }>;
  recentErrors: Array<{
    toolSlug: string;
    errorMessage: string;
    timestamp: string;
  }>;
  contacts: ContactMessage[];
}

type CmsPostRow = BlogPost & {
  wordCount: number;
  quality: BlogQualityReport;
};

interface AdminDashboardClientProps {
  initialIsAdmin: boolean;
  initialAdminEmail: string | null;
  hasAdminAccount: boolean;
}

export function AdminDashboardClient({
  initialIsAdmin,
  initialAdminEmail,
  hasAdminAccount: initialHasAdmin,
}: AdminDashboardClientProps) {
  const { loginWithPassword, logoutServer, refreshServerSession } = useApp();

  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [hasAdminAccount, setHasAdminAccount] = useState(initialHasAdmin);

  // Auth / Setup Form State
  const [authName, setAuthName] = useState("Site Administrator");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard Data
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [posts, setPosts] = useState<CmsPostRow[]>([]);
  const [keywords, setKeywords] = useState<KeywordStrategyEntry[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // CMS Filters & Editor
  const [cmsFilter, setCmsFilter] = useState<"all" | BlogPostStatus>("all");
  const [cmsSearch, setCmsSearch] = useState("");
  const [editingPost, setEditingPost] = useState<CmsPostRow | null>(null);
  const [creatingNewPost, setCreatingNewPost] = useState(false);
  const [postDraft, setPostDraft] = useState({
    slug: "",
    title: "",
    shortTitle: "",
    category: "PDF Guides",
    tagsText: "PDF Guide, Workflow",
    status: "draft" as BlogPostStatus,
    scheduledFor: "",
    seoTitle: "",
    seoDescription: "",
    featuredImage: "/og-image.png",
    featuredImageAlt: "",
    relatedToolSlug: "pdf-to-word",
    excerpt: "",
    introText: "",
    conclusionText: "",
  });

  // Keyword Form
  const [newKw, setNewKw] = useState({
    keyword: "",
    searchIntent: "Informational / How-To" as SearchIntent,
    estimatedMonthlyRange: "",
    locationLanguage: "Global / English",
    trendDirection: "Rising" as TrendDirection,
    keywordDifficulty: "Medium (35-50 est.)",
    suggestedArticleTitle: "",
    researchSource: "Google Trends / Search Console",
    targetToolPath: "/tools",
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [ovRes, postRes, kwRes, usrRes, setRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/posts", { cache: "no-store" }),
        fetch("/api/admin/keywords", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);

      if (ovRes.status === 401 || ovRes.status === 403) {
        setIsAdmin(false);
        return;
      }

      const [ovJson, postJson, kwJson, usrJson, setJson] = (await Promise.all([
        ovRes.json(),
        postRes.json(),
        kwRes.json(),
        usrRes.json(),
        setRes.json(),
      ])) as [
        OverviewResponse,
        { ok: boolean; posts: CmsPostRow[] },
        { ok: boolean; keywords: KeywordStrategyEntry[] },
        { ok: boolean; users: PublicUser[] },
        { ok: boolean; settings: SiteSettings }
      ];

      if (ovJson.ok) setOverview(ovJson);
      if (postJson.ok) setPosts(postJson.posts);
      if (kwJson.ok) setKeywords(kwJson.keywords);
      if (usrJson.ok) setUsers(usrJson.users);
      if (setJson.ok) setSettings(setJson.settings);
    } catch {
      setErrorMsg("Failed to fetch admin telemetry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadAllAdminData();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, loadAllAdminData]);

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (authPassword.length < 10) {
      setAuthError("Administrator password must be at least 10 characters.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/setup-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          setupToken: setupToken || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { email: string };
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Administrator initialization failed.");
        return;
      }
      setHasAdminAccount(true);
      setIsAdmin(true);
      setAdminEmail(data.user?.email || authEmail);
      setAuthPassword("");
      await refreshServerSession();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await loginWithPassword(authEmail, authPassword);
      if (!res.ok) {
        setAuthError(res.error || "Sign-in failed.");
        return;
      }
      if (res.role !== "admin") {
        setAuthError("This account does not hold Administrator permissions.");
        return;
      }
      setIsAdmin(true);
      setAdminEmail(authEmail);
      setAuthPassword("");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await logoutServer();
    setIsAdmin(false);
    setAdminEmail(null);
    setOverview(null);
  };

  // Start Editing existing post
  const openEditPost = (post: CmsPostRow) => {
    setCreatingNewPost(false);
    setEditingPost(post);
    setPostDraft({
      slug: post.slug,
      title: post.title,
      shortTitle: post.shortTitle,
      category: post.category,
      tagsText: post.tags.join(", "),
      status: post.status,
      scheduledFor: post.scheduledFor || "",
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      featuredImage: post.featuredImage || "/og-image.png",
      featuredImageAlt: post.featuredImageAlt || "",
      relatedToolSlug: post.relatedToolSlug,
      excerpt: post.excerpt,
      introText: post.intro.join("\n\n"),
      conclusionText: post.conclusion.join("\n\n"),
    });
  };

  const openCreatePost = () => {
    setEditingPost(null);
    setCreatingNewPost(true);
    setPostDraft({
      slug: "",
      title: "",
      shortTitle: "",
      category: "Conversion Guides",
      tagsText: "PDF Guide",
      status: "draft",
      scheduledFor: "",
      seoTitle: "",
      seoDescription: "",
      featuredImage: "/og-image.png",
      featuredImageAlt: "",
      relatedToolSlug: "pdf-to-word",
      excerpt: "",
      introText: "",
      conclusionText: "",
    });
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const tags = postDraft.tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const intro = postDraft.introText
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    const conclusion = postDraft.conclusionText
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingPost) {
      const res = await fetch("/api/admin/posts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPost.id,
          title: postDraft.title,
          shortTitle: postDraft.shortTitle,
          category: postDraft.category,
          tags,
          status: postDraft.status,
          scheduledFor: postDraft.scheduledFor || undefined,
          seoTitle: postDraft.seoTitle,
          seoDescription: postDraft.seoDescription,
          featuredImage: postDraft.featuredImage,
          featuredImageAlt: postDraft.featuredImageAlt,
          excerpt: postDraft.excerpt,
          intro,
          conclusion,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Failed to update article.");
        return;
      }
      setEditingPost(null);
      notify("Article updated successfully.");
      await loadAllAdminData();
    } else if (creatingNewPost) {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: postDraft.slug,
          title: postDraft.title,
          shortTitle: postDraft.shortTitle || postDraft.title,
          category: postDraft.category,
          tags,
          status: postDraft.status,
          scheduledFor: postDraft.scheduledFor || undefined,
          seoTitle: postDraft.seoTitle || postDraft.title,
          seoDescription: postDraft.seoDescription || postDraft.excerpt,
          featuredImage: postDraft.featuredImage,
          featuredImageAlt: postDraft.featuredImageAlt,
          relatedToolSlug: postDraft.relatedToolSlug,
          excerpt: postDraft.excerpt,
          intro,
          sections: [
            {
              heading: "Step-by-Step Workflow",
              paragraphs: [
                postDraft.excerpt ||
                  "Follow the browser steps carefully inside PDF-Converter7.",
              ],
            },
          ],
          conclusion,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Failed to create article.");
        return;
      }
      setCreatingNewPost(false);
      notify("New blog article created.");
      await loadAllAdminData();
    }
  };

  const quickTogglePostStatus = async (post: CmsPostRow, nextStatus: BlogPostStatus) => {
    const res = await fetch("/api/admin/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, status: nextStatus }),
    });
    if (res.ok) {
      notify(`"${post.shortTitle}" status set to ${nextStatus}.`);
      await loadAllAdminData();
    }
  };

  const handleDeletePost = async (post: CmsPostRow) => {
    const res = await fetch(`/api/admin/posts?id=${encodeURIComponent(post.id)}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Could not delete article.");
      return;
    }
    notify("Article deleted.");
    await loadAllAdminData();
  };

  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKw.keyword.trim()) return;
    const res = await fetch("/api/admin/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newKw),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Failed to add keyword.");
      return;
    }
    setNewKw({
      ...newKw,
      keyword: "",
      estimatedMonthlyRange: "",
      suggestedArticleTitle: "",
    });
    notify("Trending topic added to research tracker.");
    await loadAllAdminData();
  };

  const handleUpdateUser = async (
    id: string,
    patch: { plan?: "free" | "pro"; role?: "user" | "editor" | "admin"; active?: boolean }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      notify("User permissions/subscription updated.");
      await loadAllAdminData();
    }
  };

  const handleMarkContact = async (contactId: string, contactStatus: "new" | "reviewed") => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contactId, contactStatus }),
    });
    if (res.ok) {
      notify("Message status updated.");
      await loadAllAdminData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setErrorMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Could not save settings.");
      return;
    }
    notify("Site settings saved.");
    await refreshServerSession();
  };

  // RENDER UNAUTHENTICATED GATE
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md py-16 px-4">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 dark:bg-blue-600 text-white">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {hasAdminAccount
                  ? "Administrator Sign-In"
                  : "Initialize Site Administrator"}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Protected Role-Based CMS &amp; Analytics Console
              </p>
            </div>
          </div>

          {hasAdminAccount ? (
            <form onSubmit={handleAdminSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@yourdomain.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              {authError && (
                <p className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full rounded-full bg-slate-900 dark:bg-blue-600 py-3 text-sm font-bold text-white hover:opacity-90 cursor-pointer disabled:opacity-60"
              >
                {authBusy ? "Verifying..." : "Sign In to Admin Console"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSetupAdmin} className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed rounded-xl bg-blue-50/70 dark:bg-blue-950/40 p-3">
                No administrator exists yet. Create your primary admin account below (or
                configure <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> in
                Vercel Environment Variables).
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Strong Password (min. 10 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Setup Token (required in production if ADMIN_SETUP_TOKEN set)
                </label>
                <input
                  type="password"
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  placeholder="Optional in local dev"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              {authError && (
                <p className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full rounded-full bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60"
              >
                {authBusy ? "Initializing..." : "Create Admin Account"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter((p) => {
    if (cmsFilter !== "all" && p.status !== cmsFilter) return false;
    if (!cmsSearch.trim()) return true;
    const q = cmsSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "cms", label: `Blog CMS (${posts.length})`, icon: FileText },
    { id: "keywords", label: `Keywords (${keywords.length})`, icon: TrendingUp },
    { id: "users", label: `Users (${users.length})`, icon: Users },
    {
      id: "inbox",
      label: `Inbox (${overview?.totals.unreadContacts ?? 0})`,
      icon: Mail,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
            <Shield className="w-4 h-4" />
            PDF-Converter7 Admin Console
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            Platform Control Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Signed in as <strong>{adminEmail}</strong>
            {overview?.persistence && (
              <> · Store: {overview.persistence.label}</>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAllAdminData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {navItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {toast && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-xs font-bold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {loading && !overview ? (
        <div className="py-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Loading platform metrics...
        </div>
      ) : null}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Tools", value: overview.totals.toolsCount },
              {
                label: "Published Posts",
                value: `${overview.totals.postsPublished}/${overview.totals.postsTotal}`,
              },
              { label: "Tracked Keywords", value: overview.totals.keywordsCount },
              { label: "Total Users", value: overview.totals.users },
              { label: "Conversions OK", value: overview.totals.totalSuccesses },
              { label: "Blog Visits", value: overview.totals.totalBlogVisits },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {stat.label}
                </div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Environment Health */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Infrastructure &amp; Environment Checks
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                  <span className="font-semibold">Persistence Mode</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {overview.persistence.label}
                  </span>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                  <span className="font-semibold">AUTH_SECRET configured</span>
                  <span
                    className={`font-bold ${
                      overview.environment.authSecretConfigured
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  >
                    {overview.environment.authSecretConfigured
                      ? "Configured"
                      : "Using runtime fallback — set AUTH_SECRET in Vercel"}
                  </span>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                  <span className="font-semibold">Server AI Key (GEMINI/OPENAI)</span>
                  <span className="font-bold">
                    {overview.environment.cloudAiConfigured
                      ? "Active"
                      : "Optional (Local Offline & BYOK active)"}
                  </span>
                </li>
              </ul>
            </div>

            {/* Error Monitoring */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Recent Tool Errors ({overview.totals.totalFailures})
                </h2>
              </div>
              {overview.recentErrors.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  No tool conversion errors logged recently.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {overview.recentErrors.map((err, i) => (
                    <div
                      key={`${err.timestamp}-${i}`}
                      className="rounded-xl border border-red-100 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/30 p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-red-700 dark:text-red-300">
                        <span>/{err.toolSlug}</span>
                        <span>{err.timestamp.slice(0, 19).replace("T", " ")}</span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">
                        {err.errorMessage}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS */}
      {activeTab === "analytics" && overview && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-4">
              Tool Performance &amp; Conversion Funnel
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
                    <th className="py-2.5 pr-4">Tool</th>
                    <th className="py-2.5 px-3">Views</th>
                    <th className="py-2.5 px-3">Uploads</th>
                    <th className="py-2.5 px-3">Success</th>
                    <th className="py-2.5 px-3">Failed</th>
                    <th className="py-2.5 px-3">Downloads</th>
                    <th className="py-2.5 pl-3">Success Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overview.toolUsage.map((row) => {
                    const attempts = row.successes + row.failures;
                    const rate =
                      attempts > 0 ? `${Math.round((row.successes / attempts) * 100)}%` : "—";
                    return (
                      <tr key={row.slug}>
                        <td className="py-2.5 pr-4 font-bold text-slate-900 dark:text-white">
                          <Link href={`/${row.slug}`} className="hover:text-blue-600">
                            {row.name}
                          </Link>
                        </td>
                        <td className="py-2.5 px-3">{row.views}</td>
                        <td className="py-2.5 px-3">{row.uploads}</td>
                        <td className="py-2.5 px-3 text-emerald-600 font-bold">
                          {row.successes}
                        </td>
                        <td className="py-2.5 px-3 text-rose-600">{row.failures}</td>
                        <td className="py-2.5 px-3">{row.downloads}</td>
                        <td className="py-2.5 pl-3 font-semibold">{rate}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-4">
              Blog Article Traffic &amp; Reading Engagement
            </h2>
            {overview.blogPerformance.length === 0 ? (
              <p className="text-xs text-slate-500">
                No blog article visits recorded in this store yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {overview.blogPerformance.map((b) => (
                  <div
                    key={b.slug}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-xs"
                  >
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      /blog/{b.slug}
                    </div>
                    <div className="mt-1 text-slate-500">
                      Visits: <strong>{b.visits}</strong> · Avg Read:{" "}
                      <strong>
                        {b.visits > 0
                          ? `${Math.round(b.totalReadSeconds / b.visits)}s`
                          : "0s"}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BLOG CMS */}
      {activeTab === "cms" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(["all", "published", "draft", "scheduled"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setCmsFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                    cmsFilter === status
                      ? "bg-slate-900 dark:bg-blue-600 text-white"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={cmsSearch}
                  onChange={(e) => setCmsSearch(e.target.value)}
                  placeholder="Filter articles..."
                  className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={openCreatePost}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Article
              </button>
            </div>
          </div>

          {/* Inline Create / Edit Drawer */}
          {(editingPost || creatingNewPost) && (
            <form
              onSubmit={handleSavePost}
              className="rounded-3xl border-2 border-blue-500 bg-white dark:bg-slate-900 p-6 shadow-lg space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {editingPost ? `Editing: ${editingPost.shortTitle}` : "Create New Blog Post"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPost(null);
                    setCreatingNewPost(false);
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {creatingNewPost && (
                  <div>
                    <label className="block font-bold mb-1">URL Slug</label>
                    <input
                      type="text"
                      required
                      value={postDraft.slug}
                      onChange={(e) => setPostDraft({ ...postDraft, slug: e.target.value })}
                      placeholder="how-to-ocr-pdf-online"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold mb-1">Article Title (H1)</label>
                  <input
                    type="text"
                    required
                    value={postDraft.title}
                    onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Short Card Title</label>
                  <input
                    type="text"
                    value={postDraft.shortTitle}
                    onChange={(e) => setPostDraft({ ...postDraft, shortTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <input
                    type="text"
                    value={postDraft.category}
                    onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={postDraft.status}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, status: e.target.value as BlogPostStatus })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Scheduled Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    value={postDraft.scheduledFor}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, scheduledFor: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={postDraft.seoTitle}
                    onChange={(e) => setPostDraft({ ...postDraft, seoTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={postDraft.tagsText}
                    onChange={(e) => setPostDraft({ ...postDraft, tagsText: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Featured Image URL</label>
                  <input
                    type="text"
                    value={postDraft.featuredImage}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, featuredImage: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Image Alt Text</label>
                  <input
                    type="text"
                    value={postDraft.featuredImageAlt}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, featuredImageAlt: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                {creatingNewPost && (
                  <div>
                    <label className="block font-bold mb-1">Related PDF Tool</label>
                    <select
                      value={postDraft.relatedToolSlug}
                      onChange={(e) =>
                        setPostDraft({ ...postDraft, relatedToolSlug: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    >
                      {TOOLS.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="text-xs space-y-3">
                <div>
                  <label className="block font-bold mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={postDraft.seoDescription}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, seoDescription: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Excerpt</label>
                  <textarea
                    rows={2}
                    value={postDraft.excerpt}
                    onChange={(e) => setPostDraft({ ...postDraft, excerpt: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Intro Paragraphs (separate paragraphs with blank line)
                  </label>
                  <textarea
                    rows={3}
                    value={postDraft.introText}
                    onChange={(e) => setPostDraft({ ...postDraft, introText: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Conclusion Paragraphs (separate with blank line)
                  </label>
                  <textarea
                    rows={2}
                    value={postDraft.conclusionText}
                    onChange={(e) =>
                      setPostDraft({ ...postDraft, conclusionText: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-full bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                Save Article Changes
              </button>
            </form>
          )}

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                    <th className="py-3 px-4">Article</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Words</th>
                    <th className="py-3 px-3">SEO Check</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPosts.map((post) => (
                    <tr key={post.id}>
                      <td className="py-3 px-4">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-blue-600"
                        >
                          {post.shortTitle}
                        </Link>
                        <div className="text-[11px] text-slate-500">/blog/{post.slug}</div>
                      </td>
                      <td className="py-3 px-3">{post.category}</td>
                      <td className="py-3 px-3 font-semibold">{post.wordCount}</td>
                      <td className="py-3 px-3">
                        {post.quality.passed ? (
                          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            Pass
                          </span>
                        ) : (
                          <span
                            title={post.quality.issues.join("; ")}
                            className="rounded-full bg-amber-50 dark:bg-amber-950 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300"
                          >
                            {post.quality.issues.length} note(s)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={post.status}
                          onChange={(e) =>
                            void quickTogglePostStatus(post, e.target.value as BlogPostStatus)
                          }
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[11px] font-semibold"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="scheduled">Scheduled</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openEditPost(post)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          Edit
                        </button>
                        {!post.isCoreSeoArticle && (
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: KEYWORD RESEARCH & TRENDING TOPICS */}
      {activeTab === "keywords" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddKeyword}
            className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Add Trending PDF Topic to SEO Pipeline
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Note: Owner-provided daily estimates are explicitly preserved as unverified;
              update verified ranges from Google Keyword Planner and Search Console below.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                required
                value={newKw.keyword}
                onChange={(e) => setNewKw({ ...newKw, keyword: e.target.value })}
                placeholder="Topic / Keyword (e.g. Sign PDF iPhone)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <select
                value={newKw.searchIntent}
                onChange={(e) =>
                  setNewKw({ ...newKw, searchIntent: e.target.value as SearchIntent })
                }
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              >
                <option>Transactional / Utility</option>
                <option>Informational / How-To</option>
                <option>Commercial / Comparison</option>
                <option>Mixed (Transactional + Informational)</option>
              </select>
              <select
                value={newKw.trendDirection}
                onChange={(e) =>
                  setNewKw({ ...newKw, trendDirection: e.target.value as TrendDirection })
                }
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              >
                <option>Rising</option>
                <option>Stable High</option>
                <option>Seasonal Peak</option>
                <option>Breakout</option>
              </select>
              <input
                type="text"
                value={newKw.estimatedMonthlyRange}
                onChange={(e) =>
                  setNewKw({ ...newKw, estimatedMonthlyRange: e.target.value })
                }
                placeholder="Est. monthly range (e.g. 10K-50K)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <input
                type="text"
                value={newKw.suggestedArticleTitle}
                onChange={(e) =>
                  setNewKw({ ...newKw, suggestedArticleTitle: e.target.value })
                }
                placeholder="Suggested article title"
                className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <input
                type="text"
                value={newKw.researchSource}
                onChange={(e) => setNewKw({ ...newKw, researchSource: e.target.value })}
                placeholder="Research source (GSC / Trends / Planner)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                Add Topic
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                    <th className="py-3 px-4">Keyword</th>
                    <th className="py-3 px-3">Intent &amp; Geo</th>
                    <th className="py-3 px-3">Est. Search Volume</th>
                    <th className="py-3 px-3">Trend / KD</th>
                    <th className="py-3 px-3">Suggested Article</th>
                    <th className="py-3 px-4">Source / Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {keywords.map((kw) => (
                    <tr key={kw.id}>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {kw.keyword}
                        </div>
                        {kw.isTrendingTopic && (
                          <span className="mt-1 inline-block rounded-full bg-cyan-50 dark:bg-cyan-950 px-2 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                            Trending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold">{kw.searchIntent}</div>
                        <div className="text-[11px] text-slate-500">{kw.locationLanguage}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div>{kw.estimatedMonthlyRange}</div>
                        {kw.ownerDailyEstimate !== null && (
                          <div className="text-[11px] text-amber-600 dark:text-amber-400">
                            Owner brief: {kw.ownerDailyEstimate.toLocaleString()}/day (unverified)
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold">{kw.trendDirection}</div>
                        <div className="text-[11px] text-slate-500">{kw.keywordDifficulty}</div>
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="font-medium line-clamp-2">
                          {kw.suggestedArticleTitle}
                        </div>
                        <Link
                          href={kw.targetBlogPath}
                          className="text-[11px] text-blue-600 hover:underline"
                        >
                          {kw.targetBlogPath}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <div>{kw.researchSource}</div>
                        <div className="text-[11px] text-slate-500">{kw.lastUpdated}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: USERS & SUBSCRIPTIONS */}
      {activeTab === "users" && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Registered Users &amp; Plans
            </h2>
          </div>
          {users.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              No database-registered user accounts yet. Users can register optionally via{" "}
              <Link href="/login" className="text-blue-600 underline">
                /login
              </Link>
              .
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Plan</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            void handleUpdateUser(u.id, {
                              role: e.target.value as "user" | "editor" | "admin",
                            })
                          }
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                        >
                          <option value="user">user</option>
                          <option value="editor">editor</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.plan}
                          onChange={(e) =>
                            void handleUpdateUser(u.id, {
                              plan: e.target.value as "free" | "pro",
                            })
                          }
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                        >
                          <option value="free">free</option>
                          <option value="pro">pro</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => void handleUpdateUser(u.id, { active: !u.active })}
                          className={`rounded-full px-2.5 py-0.5 font-bold cursor-pointer ${
                            u.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {u.active ? "Active" : "Disabled"}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {u.lastLoginAt.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: CONTACT INBOX */}
      {activeTab === "inbox" && overview && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Support Contact Submissions ({overview.contacts.length})
          </h2>
          {overview.contacts.length === 0 ? (
            <p className="text-xs text-slate-500">No contact inquiries received yet.</p>
          ) : (
            <div className="space-y-3">
              {overview.contacts.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{c.name}</span>{" "}
                      <span className="text-slate-500">({c.email})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleMarkContact(c.id, c.status === "new" ? "reviewed" : "new")
                      }
                      className={`rounded-full px-2.5 py-0.5 font-bold cursor-pointer ${
                        c.status === "new"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {c.status}
                    </button>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{c.message}</p>
                  <div className="text-[10px] text-slate-400">{c.createdAt}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: WEBSITE & SEO SETTINGS */}
      {activeTab === "settings" && settings && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-4 text-xs"
          >
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Site Limits, Analytics &amp; SEO Integration Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">Site Brand Name</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Free Daily Conversions Limit</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={settings.freeDailyLimit}
                  onChange={(e) =>
                    setSettings({ ...settings, freeDailyLimit: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Free Max File Size (MB)</label>
                <input
                  type="number"
                  min={1}
                  max={250}
                  value={settings.freeMaxFileMb}
                  onChange={(e) =>
                    setSettings({ ...settings, freeMaxFileMb: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Pro Max File Size (MB)</label>
                <input
                  type="number"
                  min={10}
                  max={1024}
                  value={settings.proMaxFileMb}
                  onChange={(e) =>
                    setSettings({ ...settings, proMaxFileMb: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  Google Analytics 4 ID (e.g. G-XXXXXXXXXX)
                </label>
                <input
                  type="text"
                  value={settings.gaMeasurementId}
                  onChange={(e) =>
                    setSettings({ ...settings, gaMeasurementId: e.target.value })
                  }
                  placeholder="Leave blank if unset"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  Google Tag Manager ID (e.g. GTM-XXXXXXX)
                </label>
                <input
                  type="text"
                  value={settings.gtmId}
                  onChange={(e) => setSettings({ ...settings, gtmId: e.target.value })}
                  placeholder="Leave blank if unset"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  Bing Webmaster Verification Code
                </label>
                <input
                  type="text"
                  value={settings.bingVerificationCode}
                  onChange={(e) =>
                    setSettings({ ...settings, bingVerificationCode: e.target.value })
                  }
                  placeholder="Leave blank if unset"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Google AdSense Client ID</label>
                <input
                  type="text"
                  value={settings.adsenseClientId}
                  onChange={(e) =>
                    setSettings({ ...settings, adsenseClientId: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">
                Optional Dedicated Heavy Processing Backend URL (e.g. LibreOffice Worker)
              </label>
              <input
                type="url"
                value={settings.processingBackendUrl}
                onChange={(e) =>
                  setSettings({ ...settings, processingBackendUrl: e.target.value })
                }
                placeholder="https://worker.yourdomain.com (optional)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="rounded-full bg-blue-600 px-6 py-2.5 font-bold text-white hover:bg-blue-700 cursor-pointer"
            >
              Save Settings
            </button>
          </form>

          {/* Owner Setup Guide */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Production Environment Checklist (Vercel)
              </h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Add these environment variables inside Vercel Project Settings so secrets stay
              server-side only and CMS/User data persists across serverless instances:
            </p>
            <ul className="space-y-2 font-mono text-[11px] bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl">
              <li>AUTH_SECRET=&lt;32-char random hex&gt;</li>
              <li>ADMIN_EMAIL=you@yourdomain.com</li>
              <li>ADMIN_PASSWORD=&lt;strong passphrase&gt;</li>
              <li>UPSTASH_REDIS_REST_URL=https://...</li>
              <li>UPSTASH_REDIS_REST_TOKEN=...</li>
              <li>GEMINI_API_KEY=... (optional Cloud AI)</li>
              <li>OPENAI_API_KEY=... (optional fallback)</li>
            </ul>
            <p className="text-[11px] text-slate-500">
              Google Search Console verification file (<code>googlef7449ba9e06c555b.html</code>)
              and AdSense <code>ads.txt</code> are preserved intact in <code>/public</code>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
