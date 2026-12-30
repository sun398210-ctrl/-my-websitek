"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { TOOLS } from "@/lib/tools";

export function PricingCards() {
  const { maxFileMb, hydrated } = useApp();
  const displayMaxMb = hydrated ? maxFileMb : 150;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-3xl border-2 border-emerald-500 bg-white dark:bg-slate-900 p-7 sm:p-10 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-bold text-white">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Free Forever — Zero Paid Tiers
            </span>
            <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              All {TOOLS.length} Tools Unlocked
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="text-5xl font-extrabold text-slate-900 dark:text-white">
              $0
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              / forever · no subscription · no signup required
            </span>
          </div>

          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every PDF-Converter7 tool, Print HD (300 DPI) renderer, custom and target-size
            compressor, batch ZIP exporter, QPDF AES-256 encryptor, AcroForm filler, OCR
            engine, and local offline AI workspace is free for everyone without paywalls.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-slate-700 dark:text-slate-200">
            {[
              `All ${TOOLS.length} PDF tools unlocked with zero locked options`,
              "Full Print HD (300 DPI), High Res (216 DPI) & JPG quality sliders",
              "Custom, Lossless, Extreme & Target-KB compression profiles",
              "Multi-file batch merging, splitting & ZIP compression downloads",
              `Up to ${displayMaxMb} MB per file in browser RAM (device-memory guideline)`,
              "Zero promotional watermarks on every exported file",
              "Tesseract OCR, offline BM25 Q&A, summarizer & notes without API keys",
              "No credit card, no checkout, and no hidden daily lockout",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/tools"
            className="inline-flex flex-1 min-w-[200px] items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            Start Using All {TOOLS.length} Free Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 px-6 py-3.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Return Home
          </Link>
        </div>

        <p className="mt-5 text-[11px] text-center text-slate-500 dark:text-slate-400">
          Optional Cloud LLM mode (inside AI Summarizer, PDF to Notes, and Translator) uses
          your own Gemini/OpenAI key or a configured server key when you explicitly opt in;
          all local browser tools and offline AI features need no key and cost $0.
        </p>
      </div>
    </div>
  );
}
