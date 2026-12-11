"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  File as FileIcon,
  Loader2,
  RotateCcw,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";
import { fetchSampleAsFile, SAMPLE_FILES } from "@/lib/sample-files";
import { TOOLS, type ToolDefinition, type ToolSlug } from "@/lib/tools";
import {
  formatBytes,
  type ConversionResult,
} from "@/lib/pdf-engine";
import { runToolConversion, triggerBlobDownload } from "@/lib/pdf-engine/run-tool";
import { ToolIcon } from "./ToolIcon";

function detectToolsForFiles(files: File[]): ToolDefinition[] {
  if (files.length === 0) return [];
  const names = files.map((f) => f.name.toLowerCase());
  const allPdfs = names.every((n) => n.endsWith(".pdf"));
  const allImages = names.every((n) => /\.(jpe?g|png|webp)$/.test(n));
  const allWord = names.every((n) => /\.(docx|txt)$/.test(n));

  if (allPdfs) {
    if (files.length >= 2) {
      return TOOLS.filter((t) => t.slug === "merge-pdf");
    }
    return TOOLS.filter((t) =>
      [
        "pdf-to-word",
        "pdf-to-excel",
        "pdf-to-jpg",
        "compress-pdf",
        "split-pdf",
        "pdf-to-text",
      ].includes(t.slug)
    );
  }
  if (allImages) {
    return TOOLS.filter((t) => t.slug === "jpg-to-pdf");
  }
  if (allWord) {
    return TOOLS.filter((t) => t.slug === "word-to-pdf");
  }
  return TOOLS;
}

export function HeroDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    setStagedFiles,
    canConvert,
    recordConversion,
    remainingFree,
    dailyLimit,
    plan,
    upgradeToProDemo,
    resetDailyQuota,
  } = useAppContext();

  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<ToolSlug>("pdf-to-word");
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);

  const compatibleTools = useMemo(() => detectToolsForFiles(files), [files]);

  const activeSlug = useMemo<ToolSlug>(() => {
    if (
      compatibleTools.length > 0 &&
      compatibleTools.some((t) => t.slug === selectedSlug)
    ) {
      return selectedSlug;
    }
    return compatibleTools[0]?.slug ?? "pdf-to-word";
  }, [compatibleTools, selectedSlug]);

  useEffect(() => {
    return () => {
      result?.items?.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, [result]);

  const handleFilesSelected = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    if (arr.length === 0) return;
    setError("");
    setResult(null);
    setProgress(0);
    setStatusText("");
    setFiles(arr);
  };

  const handleLoadSample = async (sampleId: string) => {
    const sample = SAMPLE_FILES.find((s) => s.id === sampleId);
    if (!sample) return;
    setLoadingSample(sampleId);
    setError("");
    try {
      const file = await fetchSampleAsFile(sample);
      handleFilesSelected([file]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample.");
    } finally {
      setLoadingSample(null);
    }
  };

  const handleQuickConvert = async () => {
    if (files.length === 0) return;
    if (!canConvert) {
      setError(
        `Daily free limit reached (${dailyLimit} files/day). Upgrade to Pro ($5/mo) or enable Pro Demo to continue.`
      );
      return;
    }

    setConverting(true);
    setError("");
    setResult(null);
    setProgress(5);
    setStatusText("Starting browser converter...");

    try {
      const res = await runToolConversion(
        activeSlug,
        files,
        {
          splitPdf: { mode: "every-page" },
          compressPdf: { level: "recommended" },
          pdfToJpg: { scale: 2, quality: 0.88 },
          jpgToPdf: { pageSize: "a4", margin: "small" },
        },
        (pct, msg) => {
          setProgress(pct);
          setStatusText(msg);
        }
      );
      recordConversion();
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Conversion failed. Please try another file."
      );
    } finally {
      setConverting(false);
    }
  };

  const handleOpenFullTool = () => {
    if (files.length > 0) {
      setStagedFiles(files);
    }
    router.push(`/${activeSlug}`);
  };

  const resetAll = () => {
    setFiles([]);
    setResult(null);
    setProgress(0);
    setStatusText("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="mx-auto mt-8 max-w-3xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files?.length) {
            handleFilesSelected(e.dataTransfer.files);
          }
        }}
        className={`relative rounded-3xl border-2 border-dashed bg-white p-6 sm:p-9 shadow-[0_12px_40px_-12px_rgba(26,115,232,0.16)] transition-all ${
          dragging
            ? "border-blue-600 bg-blue-50/60 scale-[1.01]"
            : "border-blue-200 hover:border-blue-400"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp"
          onChange={(e) => {
            if (e.target.files) handleFilesSelected(e.target.files);
          }}
          className="hidden"
          aria-label="Upload PDF, Word, or image files"
        />

        {files.length === 0 ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-8 ring-blue-50/50">
              <UploadCloud className="h-8 w-8" />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Drag &amp; drop your PDF, Word, or JPG here
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Or click below to browse from your computer or phone.{" "}
              <span className="font-medium text-blue-700">
                100% browser private.
              </span>
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-all cursor-pointer"
              >
                <UploadCloud className="w-5 h-5" />
                Select Files
              </button>

              <Link
                href="/merge-pdf"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700 transition-colors"
              >
                Merge 2+ PDFs
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Quick sample triggers */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Try a sample:</span>
              {[
                { id: "quarterly-report", label: "Sample PDF (3 pages)" },
                { id: "proposal-docx", label: "Sample Word (.docx)" },
                { id: "product-jpg", label: "Sample JPG" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={loadingSample !== null}
                  onClick={() => handleLoadSample(s.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/40 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loadingSample === s.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-blue-600" />
                  )}
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5 text-left">
            {/* Selected files header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                {files.length} file{files.length === 1 ? "" : "s"} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Change file(s)
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
            </div>

            {/* File list */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <FileIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {f.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatBytes(f.size)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Picker */}
            {!result && (
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Choose conversion tool:
                </p>
                <div className="flex flex-wrap gap-2">
                  {compatibleTools.map((tool) => {
                    const active = activeSlug === tool.slug;
                    return (
                      <button
                        key={tool.slug}
                        type="button"
                        onClick={() => setSelectedSlug(tool.slug)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                        }`}
                      >
                        <ToolIcon slug={tool.slug} className="w-3.5 h-3.5" />
                        {tool.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progress bar */}
            {converting && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {statusText || "Converting in browser..."}
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 space-y-2">
                <div className="flex items-start gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {!canConvert && (
                  <div className="flex flex-wrap gap-2 pl-6">
                    <button
                      type="button"
                      onClick={() => {
                        upgradeToProDemo();
                        setError("");
                      }}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Enable Pro Demo ($5/mo Unlimited)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDailyQuota();
                        setError("");
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Reset Free Counter
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Result */}
            {result ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Conversion Complete!
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {result.summary}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        result.primaryBlob,
                        result.primaryFilename
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download {result.primaryFilename}
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Convert Another
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500">
                  {plan === "pro"
                    ? "Pro Unlimited active"
                    : `${remainingFree}/${dailyLimit} free conversions remaining today`}
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenFullTool}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    Open Tool Options →
                  </button>
                  <button
                    type="button"
                    disabled={converting}
                    onClick={handleQuickConvert}
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {converting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    Convert Now
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
