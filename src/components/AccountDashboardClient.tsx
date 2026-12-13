"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  LayoutDashboard,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { LoginView } from "@/components/LoginView";
import { POPULAR_TOOL_SLUGS, TOOLS } from "@/lib/tools";

export function AccountDashboardClient() {
  const {
    user,
    plan,
    theme,
    toggleTheme,
    dailyLimit,
    maxFileMb,
    conversionsUsedToday,
    remainingFree,
    upgradeToProDemo,
    downgradeToFree,
    resetDailyQuota,
    refreshServerSession,
    logout,
    hydrated,
  } = useApp();

  const [displayNameDraft, setDisplayNameDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const displayName = displayNameDraft ?? user?.name ?? "";

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !user?.id || user.id === "demo-local") return;
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: displayName.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setSaveMsg(data.error || "Could not update profile.");
      } else {
        setDisplayNameDraft(null);
        await refreshServerSession();
        setSaveMsg("Account profile updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl py-16 px-4 text-center text-sm text-slate-500">
        Loading workspace preferences...
      </div>
    );
  }

  const quickTools = TOOLS.filter((t) =>
    POPULAR_TOOL_SLUGS.slice(0, 6).includes(t.slug)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            User Dashboard &amp; Workspace Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            View your plan limits, switch theme, or manage optional PDF-Converter7
            account settings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                Dark Mode
              </>
            )}
          </button>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-blue-600 px-4 py-2 text-xs font-bold text-white"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Admin Console
            </Link>
          )}
        </div>
      </div>

      {/* Quota & Plan Status Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Plan
          </div>
          <div className="mt-2 flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {plan === "pro" ? (
              <>
                <Crown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Pro Preview
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Free Plan
              </>
            )}
          </div>
          <div className="mt-4">
            {plan === "pro" ? (
              <button
                type="button"
                onClick={downgradeToFree}
                className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
              >
                Switch back to Free tier →
              </button>
            ) : (
              <button
                type="button"
                onClick={upgradeToProDemo}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Activate Pro Preview ($0, no card) →
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Daily Conversions Today
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {plan === "pro"
              ? `${conversionsUsedToday} used (Unlimited)`
              : `${remainingFree} / ${dailyLimit} remaining`}
          </div>
          {plan === "free" && (
            <button
              type="button"
              onClick={resetDailyQuota}
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset local counter
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Per-File Processing Cap
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            Up to {maxFileMb} MB
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Processed locally inside your device browser memory.
          </p>
        </div>
      </div>

      {/* Account Settings or Sign-In */}
      {user ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {user.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {user.email} · Role: <strong className="uppercase">{user.role}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>

          {user.id && user.id !== "demo-local" && user.id !== "env-admin" ? (
            <form onSubmit={handleSaveName} className="max-w-md space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Display Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayNameDraft(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Update"}
                </button>
              </div>
              {saveMsg && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saveMsg}
                </p>
              )}
            </form>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.id === "env-admin"
                ? "Signed in using Vercel environment administrator credentials."
                : "Running local browser session preview."}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-6 sm:p-8">
          <LoginView />
        </div>
      )}

      {/* Privacy Reminder + Quick Launch */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
          Document History Policy
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
          By design, PDF-Converter7 does not save your uploaded PDFs or outputs on server
          storage—keeping client processing zero-retention. Launch any tool below to start
          working locally:
        </p>
        <div className="flex flex-wrap gap-2">
          {quickTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600"
            >
              {tool.name}
              <ArrowRight className="w-3 h-3" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
