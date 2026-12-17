"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileCheck2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp } from "@/contexts/AppContext";
import { useTranslatedToolLabel } from "@/i18n/useToolTranslation";
import { formatBytes } from "@/lib/pdf-engine/types";
import { fetchSampleAsFile, SAMPLE_FILES } from "@/lib/sample-files";
import { getToolBySlug, type ToolDefinition, type ToolSlug } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";

function detectToolsForFiles(files: File[]): ToolSlug[] {
  if (files.length === 0) return [];
  const exts = files.map((f) => f.name.split(".").pop()?.toLowerCase() ?? "");
  const allPdf = exts.every((e) => e === "pdf");
  const allJpg = exts.every((e) => e === "jpg" || e === "jpeg");
  const allPng = exts.every((e) => e === "png");
  const allHeic = exts.every((e) => e === "heic" || e === "heif");
  const allImages = exts.every((e) =>
    ["jpg", "jpeg", "png", "heic", "heif", "webp", "gif", "bmp", "svg"].includes(e)
  );
  const allWordOrTxt = exts.every((e) => e === "docx" || e === "txt");
  const allExcelOrCsv = exts.every((e) => e === "xlsx" || e === "csv");
  const allPpt = exts.every((e) => e === "pptx");

  if (allPdf && files.length > 1) {
    return ["merge-pdf", "batch-compress-pdf", "split-pdf", "pdf-to-word"];
  }
  if (allPdf) {
    return [
      "pdf-to-word",
      "compress-pdf",
      "edit-pdf",
      "pdf-to-excel",
      "pdf-to-jpg",
      "split-pdf",
      "sign-pdf",
      "ocr-pdf",
    ];
  }
  if (allJpg) return ["jpg-to-pdf", "image-to-pdf", "image-to-text"];
  if (allPng) return ["png-to-pdf", "image-to-pdf", "image-to-text"];
  if (allHeic) return ["heic-to-pdf", "image-to-pdf"];
  if (allImages) return ["image-to-pdf", "image-to-text"];
  if (allWordOrTxt) return ["word-to-pdf"];
  if (allExcelOrCsv) return ["excel-to-pdf"];
  if (allPpt) return ["powerpoint-to-pdf"];

  return ["pdf-to-word", "merge-pdf", "image-to-pdf"];
}

function DropzoneRecommendedButton({
  tool,
  onLaunch,
}: {
  tool: ToolDefinition;
  onLaunch: (slug: ToolSlug) => void;
}) {
  const { name } = useTranslatedToolLabel(tool);
  return (
    <button
      type="button"
      onClick={() => onLaunch(tool.slug)}
      className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 p-3.5 text-left hover:border-blue-500 hover:bg-blue-50/60 dark:hover:bg-blue-950/50 transition-all cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} ${tool.iconColor}`}
        >
          <ToolIcon slug={tool.slug} className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {name}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {tool.fromLabel} → {tool.toLabel}
          </div>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
    </button>
  );
}

export function HeroDropzone() {
  const router = useRouter();
  const tDrop = useTranslations("dropzone");
  const inputRef = useRef<HTMLInputElement>(null);
  const { stageFilesForTool } = useApp();

  const [dragging, setDragging] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setError("");

    const invalid = files.find((f) => f.size === 0);
    if (invalid) {
      setError(`${invalid.name}: ${tDrop("emptyError")}`);
      return;
    }
    setDroppedFiles(files);
  };

  const launchTool = (slug: ToolSlug) => {
    stageFilesForTool(droppedFiles, slug);
    router.push(`/${slug}`);
  };

  const handleTrySample = async (sampleId: string) => {
    const sample = SAMPLE_FILES.find((s) => s.id === sampleId);
    if (!sample) return;
    setLoadingSample(sampleId);
    setError("");
    try {
      const file = await fetchSampleAsFile(sample);
      const targetSlug = (sample.recommendedTools[0]?.slug || "pdf-to-word") as ToolSlug;
      stageFilesForTool([file], targetSlug);
      router.push(`/${targetSlug}`);
    } catch {
      setError(tDrop("sampleError"));
    } finally {
      setLoadingSample(null);
    }
  };

  const suggestions = detectToolsForFiles(droppedFiles);
  const totalSize = formatBytes(droppedFiles.reduce((acc, f) => acc + f.size, 0));

  return (
    <div className="mx-auto max-w-3xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative rounded-3xl border-2 border-dashed p-6 sm:p-9 transition-all shadow-lg ${
          dragging
            ? "border-blue-500 bg-blue-50/90 dark:bg-blue-950/50 scale-[1.01]"
            : "border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 hover:border-blue-400"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.xlsx,.csv,.pptx,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.heic,.heif"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          aria-label={tDrop("selectFiles")}
        />

        {droppedFiles.length === 0 ? (
          <div className="text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md animate-float-slow">
              <Upload className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {tDrop("title")}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {tDrop("subtitlePrefix")}{" "}
                <strong className="text-slate-700 dark:text-slate-200">.pdf</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.docx</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.xlsx</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.pptx</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.jpg</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.png</strong>,{" "}
                <strong className="text-slate-700 dark:text-slate-200">.webp</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {tDrop("selectFiles")}
              </button>
              <button
                type="button"
                onClick={() => handleTrySample("quarterly-report")}
                disabled={loadingSample !== null}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-5 py-3.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingSample ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                )}
                {tDrop("trySample")}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              {tDrop("privacyNotice")}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {tDrop("filesStaged", { count: droppedFiles.length, size: totalSize })}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDroppedFiles([])}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
              >
                {tDrop("chooseDifferent")}
              </button>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                {tDrop("recommendedForFile")}
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {suggestions.map((slug) => {
                  const tool = getToolBySlug(slug);
                  if (!tool) return null;
                  return (
                    <DropzoneRecommendedButton
                      key={slug}
                      tool={tool}
                      onLaunch={launchTool}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-300 text-center"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
