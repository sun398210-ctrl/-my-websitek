"use client";

import React from "react";
import Link from "next/link";
import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";

export function PricingCards() {
  const { plan, upgradeToProDemo, downgradeToFree, remainingFree, dailyLimit, hydrated } =
    useAppContext();

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto">
      {/* Free Plan */}
      <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-xs">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900">Free</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              No Signup Required
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Perfect for quick everyday document conversions right in your browser.
          </p>

          <div className="mt-6 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900">$0</span>
            <span className="text-sm font-medium text-slate-500">/ forever</span>
          </div>
          <p className="mt-1.5 text-xs font-semibold text-blue-700">
            2 files / day included free
          </p>

          <ul className="mt-7 space-y-3 text-sm text-slate-700">
            {[
              "2 file conversions per day",
              "Access to all 8 PDFMaster tools",
              "100% browser-side private processing",
              "No account or credit card required",
              "Zero watermarks on exported files",
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 space-y-2">
          {hydrated && plan === "free" ? (
            <div className="flex flex-col gap-2">
              <Link
                href="/tools/pdf-to-word"
                className="w-full text-center rounded-full border border-blue-600 bg-white py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
              >
                Start Converting Free ({remainingFree}/{dailyLimit} left today)
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={downgradeToFree}
              className="w-full rounded-full border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Switch to Free Plan
            </button>
          )}
        </div>
      </div>

      {/* Pro Plan */}
      <div className="relative flex flex-col justify-between rounded-3xl border-2 border-blue-600 bg-white p-7 sm:p-9 shadow-[0_20px_50px_-15px_rgba(26,115,232,0.22)]">
        <div className="absolute -top-3.5 right-6 rounded-full bg-blue-600 px-3.5 py-1 text-xs font-bold text-white shadow-sm">
          Most Popular
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900 inline-flex items-center gap-2">
              Pro
              <Crown className="w-5 h-5 text-blue-600" />
            </h2>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Unlimited
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Built for teams, students, and professionals handling daily PDFs.
          </p>

          <div className="mt-6 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900">$5</span>
            <span className="text-sm font-medium text-slate-500">/ month</span>
          </div>
          <p className="mt-1.5 text-xs font-semibold text-blue-700">
            Unlimited files &amp; batch workflows
          </p>

          <ul className="mt-7 space-y-3 text-sm text-slate-700">
            {[
              "Unlimited daily file conversions",
              "Unlimited Merge PDF & JPG to PDF queues",
              "High-resolution 216 DPI PDF to JPG export",
              "Batch Split PDF & ZIP archive downloads",
              "Zero server uploads — full local privacy",
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 space-y-2.5">
          {hydrated && plan === "pro" ? (
            <div className="w-full flex items-center justify-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 py-3 text-sm font-bold text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              Pro Unlimited Active
            </div>
          ) : (
            <button
              type="button"
              onClick={upgradeToProDemo}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Upgrade to Pro ($5/month)
            </button>
          )}
          <p className="text-center text-[11px] text-slate-400">
            Instant browser demo activation — cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
}
