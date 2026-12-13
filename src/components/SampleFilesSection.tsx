"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, Loader2, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp } from "@/contexts/AppContext";
import { isTopTranslatedTool } from "@/i18n/useToolTranslation";
import { fetchSampleAsFile, SAMPLE_FILES } from "@/lib/sample-files";
import type { ToolSlug } from "@/lib/tools";

export function SampleFilesSection() {
  const router = useRouter();
  const tDrop = useTranslations("dropzone");
  const tTools = useTranslations("tools");
  const { stageFilesForTool } = useApp();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleLoadSample = async (sampleId: string, toolSlug: string) => {
    const sample = SAMPLE_FILES.find((s) => s.id === sampleId);
    if (!sample) return;

    const key = `${sampleId}:${toolSlug}`;
    setLoadingKey(key);
    setError("");
    try {
      const file = await fetchSampleAsFile(sample);
      stageFilesForTool([file], toolSlug as ToolSlug);
      router.push(`/${toolSlug}`);
    } catch {
      setError(tDrop("sampleError"));
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {tDrop("samplesTitle")}
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {tDrop("samplesSubtitle")}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAMPLE_FILES.slice(0, 3).map((sample) => (
            <div
              key={sample.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {sample.name}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    {sample.typeLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {sample.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {sample.recommendedTools.slice(0, 3).map((rec) => {
                  const key = `${sample.id}:${rec.slug}`;
                  const busy = loadingKey === key;
                  const label = isTopTranslatedTool(rec.slug)
                    ? tTools(`${rec.slug}.shortName`)
                    : rec.label;
                  return (
                    <button
                      key={rec.slug}
                      type="button"
                      disabled={loadingKey !== null}
                      onClick={() => handleLoadSample(sample.id, rec.slug)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <>
                          {label}
                          <ArrowRight className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
