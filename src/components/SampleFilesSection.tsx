"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Download,
  FileCheck2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";
import {
  fetchSampleAsFile,
  SAMPLE_FILES,
  type SampleFileItem,
} from "@/lib/sample-files";

export function SampleFilesSection() {
  const router = useRouter();
  const { setStagedFiles } = useAppContext();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const openSampleInTool = async (sample: SampleFileItem, slug: string) => {
    const key = `${sample.id}:${slug}`;
    setLoadingKey(key);
    try {
      if (slug === "merge-pdf") {
        const s1 = SAMPLE_FILES.find((s) => s.id === "quarterly-report");
        const s2 = SAMPLE_FILES.find((s) => s.id === "appendix-pdf");
        if (s1 && s2) {
          const [f1, f2] = await Promise.all([
            fetchSampleAsFile(s1),
            fetchSampleAsFile(s2),
          ]);
          setStagedFiles([f1, f2]);
          router.push(`/tools/${slug}`);
          return;
        }
      }
      const file = await fetchSampleAsFile(sample);
      setStagedFiles([file]);
      router.push(`/tools/${slug}`);
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <section
      id="samples"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
            Try Immediately — No Files Needed
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Test with Ready-Made Sample Files
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Don&apos;t have a document handy? Load any sample straight into a
            converter with one click, or download it to test drag-and-drop.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SAMPLE_FILES.map((sample) => (
          <div
            key={sample.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {sample.typeLabel}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {sample.sizeLabel}
                </span>
              </div>

              <h3 className="mt-3.5 text-base font-bold text-slate-900">
                {sample.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {sample.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {sample.recommendedTools.map((rec) => {
                  const key = `${sample.id}:${rec.slug}`;
                  const busy = loadingKey === key;
                  return (
                    <button
                      key={rec.slug}
                      type="button"
                      disabled={loadingKey !== null}
                      onClick={() => openSampleInTool(sample, rec.slug)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600/10 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ArrowUpRight className="w-3 h-3" />
                      )}
                      {rec.label}
                    </button>
                  );
                })}
              </div>

              <a
                href={sample.path}
                download={sample.filename}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download {sample.filename}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
