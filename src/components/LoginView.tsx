"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Crown, Sparkles } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";

export function LoginView() {
  const router = useRouter();
  const { user, plan, loginUser, upgradeToProDemo, logout } = useAppContext();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [tier, setTier] = useState<"free" | "pro">("pro");

  if (user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Signed in as {user.name}
        </h1>
        <p className="text-sm text-slate-600">{user.email}</p>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Crown className="w-3.5 h-3.5" />
          Current Plan: {plan === "pro" ? "Pro ($5/mo Unlimited)" : "Free (2 files/day)"}
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          <Link
            href="/tools"
            className="rounded-full bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to PDF Tools
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm">
      <div className="text-center mb-6">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white font-bold text-sm">
          PM
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Sign in to PDFMaster
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          No signup required for free use (2 files/day). Sign in for Pro Unlimited.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email.trim()) return;
          loginUser(email, name, tier);
          router.push("/tools");
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Name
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
            Email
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

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setTier("free")}
            className={`rounded-xl border p-3 text-left ${
              tier === "free"
                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                : "border-slate-200"
            }`}
          >
            <div className="text-xs font-bold text-slate-900">Free</div>
            <div className="text-[11px] text-slate-500">2 files/day</div>
          </button>
          <button
            type="button"
            onClick={() => setTier("pro")}
            className={`rounded-xl border p-3 text-left ${
              tier === "pro"
                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                : "border-slate-200"
            }`}
          >
            <div className="text-xs font-bold text-blue-700">Pro ($5/mo)</div>
            <div className="text-[11px] text-slate-500">Unlimited</div>
          </button>
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          Sign In
        </button>
      </form>

      <div className="mt-4 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => {
            upgradeToProDemo();
            loginUser("pro-demo@pdfmaster.app", "Pro Preview", "pro");
            router.push("/tools");
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-blue-200 bg-blue-50 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Quick Pro Demo Login
        </button>
      </div>
    </div>
  );
}
