"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Sparkles, X } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginUser, upgradeToProDemo } =
    useAppContext();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<"free" | "pro">("pro");
  const [error, setError] = useState("");

  if (!authModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    loginUser(email, name, selectedPlan);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close login modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            PM
          </div>
          <div>
            <h2
              id="auth-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              Sign in to PDFMaster
            </h2>
            <p className="text-xs text-slate-500">
              Free tools work without an account (2 files/day)
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Full Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setSelectedPlan("free")}
              className={`rounded-xl border p-3 text-left transition-all ${
                selectedPlan === "free"
                  ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="text-xs font-semibold text-slate-900">Free</div>
              <div className="text-[11px] text-slate-500 mt-0.5">2 files / day</div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedPlan("pro")}
              className={`rounded-xl border p-3 text-left transition-all ${
                selectedPlan === "pro"
                  ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-700">Pro</span>
                <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  $5/mo
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Unlimited files
              </div>
            </button>
          </div>

          {error && (
            <p className="text-xs text-red-600 font-medium">{error}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Continue to PDFMaster
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              upgradeToProDemo();
              loginUser("pro-demo@pdfmaster.app", "Pro Preview", "pro");
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            1-Click Pro Demo Access (Unlimited Conversions)
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" />
              Local browser session only
            </span>
            <Link
              href="/pricing"
              onClick={() => setAuthModalOpen(false)}
              className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" />
              Compare Plans
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
