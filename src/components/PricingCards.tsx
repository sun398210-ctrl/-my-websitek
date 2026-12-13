"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, ShieldCheck } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { TOOLS } from "@/lib/tools";

export function PricingCards() {
  const {
    plan,
    remainingFree,
    dailyLimit,
    maxFileMb,
    upgradeToProDemo,
    downgradeToFree,
    hydrated,
  } = useApp();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
      {/* Free Plan */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-bold text-slate-700 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Free Plan
            </span>
            {hydrated && plan === "free" && (
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                Active ({remainingFree}/{dailyLimit} left today)
              </span>
            )}
          </div>

          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
              $0
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              / forever · no signup needed
            </span>
          </div>

          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
            Immediate browser access to every core conversion, edit, organize, OCR, and
            security workflow.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {[
              `Access to all ${TOOLS.length} PDF-Converter7 tools`,
              `Up to ${dailyLimit} daily local conversions tracked per browser`,
              "Up to 25 MB per file in local browser memory",
              "Zero promotional watermarks on any download",
              "100% client-side processing for core tools",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          {hydrated && plan === "pro" ? (
            <button
              type="button"
              onClick={downgradeToFree}
              className="w-full rounded-full border border-slate-300 dark:border-slate-700 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Switch Back to Free Plan
            </button>
          ) : (
            <Link
              href="/tools"
              className="block w-full rounded-full border border-slate-300 dark:border-slate-700 py-3 text-center text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Use Free Tools Now
            </Link>
          )}
        </div>
      </div>

      {/* Pro Workspace Preview */}
      <div className="relative rounded-3xl border-2 border-blue-500 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
              <Crown className="w-3.5 h-3.5" />
              Pro Workspace Preview
            </span>
            {hydrated && plan === "pro" && (
              <span className="rounded-full bg-blue-50 dark:bg-blue-950 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                Active (Up to {maxFileMb} MB)
              </span>
            )}
          </div>

          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
              $5
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              / month (planned — currently $0 preview)
            </span>
          </div>

          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
            Designed for power users running heavy batch compression, large scans, and
            optional server backend integration.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {[
              "Unlimited daily local conversions",
              "Higher per-file budget (up to 150 MB+ in-browser / configured worker)",
              "Large multi-file batch PDF compression & merging",
              "Optional account synchronization & dashboard settings",
              "Zero card charges — billing disabled until payment integration is configured",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 space-y-2">
          <button
            type="button"
            onClick={upgradeToProDemo}
            className="w-full rounded-full bg-blue-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
          >
            {hydrated && plan === "pro"
              ? "Pro Preview Active — Browse Tools"
              : "Activate Free Pro Preview (No Payment Collected)"}
          </button>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            Note: Real paid checkout is intentionally offline until a verified payment
            processor (e.g. Stripe) is connected.
          </p>
        </div>
      </div>
    </div>
  );
}
