"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  File as FileIcon,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";
import { fetchSampleAsFile, SAMPLE_FILES } from "@/lib/sample-files";
import type { ToolDefinition } from "@/lib/tools";
import {
  formatBytes,
  getPdfPageCount,
  renderPdfThumbnails,
  type CompressionLevel,
  type ConversionResult,
  type PageThumbnail,
  type SplitMode,
} from "@/lib/pdf-engine";
import { runToolConversion, triggerBlobDownload } from "@/lib/pdf-engine/run-tool";
import { ToolIcon } from "./ToolIcon";

interface QueuedFileItem {
  id: string;
  file: File;
  pageCount?: number;
}

function fileMatchesTool(file: File, tool: ToolDefinition): boolean {
  const lower = file.name.toLowerCase();
  if (tool.slug === "word-to-pdf") {
    return /\.(docx|txt)$/.test(lower);
  }
  if (tool.slug === "jpg-to-pdf") {
    return /\.(jpe?g|png|webp)$/.test(lower);
  }
  return lower.endsWith(".pdf");
}

export function ToolWorkspace({ tool }: { tool: ToolDefinition }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    stagedFiles,
    clearStagedFiles,
    canConvert,
    recordConversion,
    remainingFree,
    dailyLimit,
    plan,
    upgradeToProDemo,
    resetDailyQuota,
    setAuthModalOpen,
    hydrated,
  } = useAppContext();

  const [queue, setQueue] = useState<QueuedFileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  // Tool-specific options
  const [jpgDpiScale, setJpgDpiScale] = useState<number>(2);
  const [jpgToPdfSize, setJpgToPdfSize] = useState<"fit" | "a4" | "letter">("a4");
  const [jpgToPdfMargin, setJpgToPdfMargin] = useState<"none" | "small" | "medium">("small");
  const [compressLevel, setCompressLevel] = useState<CompressionLevel>("recommended");
  const [includePageHeaders, setIncludePageHeaders] = useState<boolean>(true);

  // Split PDF state
  const [splitMode, setSplitMode] = useState<SplitMode>("extract");
  const [splitRangeText, setSplitRangeText] = useState<string>("1");
  const [splitChunkSize, setSplitChunkSize] = useState<number>(1);
  const [splitSelectedPages, setSplitSelectedPages] = useState<number[]>([1]);
  const [splitThumbnails, setSplitThumbnails] = useState<PageThumbnail[]>([]);
  const [splitTotalPages, setSplitTotalPages] = useState<number>(0);
  const [loadingThumbs, setLoadingThumbs] = useState<boolean>(false);

  const enqueueFiles = useCallback(
    async (incoming: File[], append = false) => {
      const valid = incoming.filter((f) => fileMatchesTool(f, tool));
      if (valid.length === 0) {
        setError(`Please select a valid file for ${tool.name} (${tool.acceptLabel}).`);
        return;
      }

      setError("");
      setResult(null);
      setProgress(0);
      setStatusText("");

      const selected = tool.multiple ? valid : [valid[0]];
      const items: QueuedFileItem[] = await Promise.all(
        selected.map(async (f, idx) => {
          let pageCount: number | undefined;
          if (f.name.toLowerCase().endsWith(".pdf")) {
            try {
              pageCount = await getPdfPageCount(f);
            } catch {
              pageCount = undefined;
            }
          }
          return {
            id: `${Date.now()}-${idx}-${f.name}`,
            file: f,
            pageCount,
          };
        })
      );

      setQueue((prev) => (append && tool.multiple ? [...prev, ...items] : items));

      // Load visual page thumbnails when using Split PDF
      if (tool.slug === "split-pdf" && items[0]) {
        setLoadingThumbs(true);
        setSplitThumbnails([]);
        try {
          const { totalPages, thumbnails } = await renderPdfThumbnails(items[0].file);
          setSplitTotalPages(totalPages);
          setSplitThumbnails(thumbnails);
          setSplitSelectedPages([1]);
          setSplitRangeText(totalPages > 1 ? "1-2" : "1");
        } catch {
          setSplitThumbnails([]);
        } finally {
          setLoadingThumbs(false);
        }
      }
    },
    [tool]
  );

  // Pick up files staged from Hero or Sample Files section
  useEffect(() => {
    if (stagedFiles.length === 0) return;
    const matching = stagedFiles.filter((f) => fileMatchesTool(f, tool));
    if (matching.length === 0) return;

    let cancelled = false;
    void Promise.resolve().then(async () => {
      if (cancelled) return;
      await enqueueFiles(matching, false);
      clearStagedFiles();
    });
    return () => {
      cancelled = true;
    };
  }, [stagedFiles, tool, enqueueFiles, clearStagedFiles]);

  // Cleanup generated object URLs on unmount or new conversion
  useEffect(() => {
    return () => {
      result?.items?.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, [result]);

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setError("");
    try {
      if (tool.slug === "merge-pdf") {
        const s1 = SAMPLE_FILES.find((s) => s.id === "quarterly-report");
        const s2 = SAMPLE_FILES.find((s) => s.id === "appendix-pdf");
        if (s1 && s2) {
          const [f1, f2] = await Promise.all([
            fetchSampleAsFile(s1),
            fetchSampleAsFile(s2),
          ]);
          await enqueueFiles([f1, f2], false);
          return;
        }
      }
      const sample = SAMPLE_FILES.find((s) => tool.sampleIds.includes(s.id));
      if (sample) {
        const file = await fetchSampleAsFile(sample);
        await enqueueFiles([file], false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load sample file.");
    } finally {
      setLoadingSample(false);
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setQueue((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleSplitPage = (pageNum: number) => {
    setSplitSelectedPages((prev) => {
      const next = prev.includes(pageNum)
        ? prev.filter((p) => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b);
      setSplitRangeText(next.join(", "));
      return next;
    });
  };

  const handleConvert = async () => {
    if (queue.length < tool.minFiles) {
      setError(
        tool.minFiles > 1
          ? `Please upload at least ${tool.minFiles} files for ${tool.name}.`
          : `Please upload a file first.`
      );
      return;
    }

    if (!canConvert) {
      setError(
        `You have used your ${dailyLimit} free conversions for today. Upgrade to Pro ($5/month unlimited) or enable Pro Demo below.`
      );
      return;
    }

    setConverting(true);
    setError("");
    setResult(null);
    setProgress(4);
    setStatusText("Preparing files in browser...");

    try {
      const files = queue.map((q) => q.file);
      const output = await runToolConversion(
        tool.slug,
        files,
        {
          pdfToJpg: { scale: jpgDpiScale, quality: jpgDpiScale === 1 ? 0.8 : 0.9 },
          jpgToPdf: { pageSize: jpgToPdfSize, margin: jpgToPdfMargin },
          splitPdf: {
            mode: splitMode,
            selectedPages: splitSelectedPages,
            rangeText: splitMode === "extract" ? splitRangeText : undefined,
            chunkSize: splitChunkSize,
          },
          compressPdf: { level: compressLevel },
          pdfToText: { includePageHeaders },
        },
        (pct, msg) => {
          setProgress(pct);
          setStatusText(msg);
        }
      );
      recordConversion();
      setResult(output);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Conversion failed. Please check the file and retry."
      );
    } finally {
      setConverting(false);
    }
  };

  const handleCopyText = async () => {
    if (!result?.textPreview) return;
    await navigator.clipboard.writeText(result.textPreview);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleReset = () => {
    setQueue([]);
    setResult(null);
    setProgress(0);
    setStatusText("");
    setError("");
    setSplitThumbnails([]);
    setSplitTotalPages(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Tool Header */}
      <div className="text-center mb-8">
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${tool.iconBg} ${tool.iconColor} shadow-xs`}
        >
          <ToolIcon slug={tool.slug} className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
          <span>
            {tool.fromLabel} → {tool.toLabel}
          </span>
          <span>•</span>
          <span>100% Browser Private</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          {tool.h1}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
          {tool.tagline}
        </p>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-[0_14px_45px_-15px_rgba(15,23,42,0.1)]">
        {/* Quota Bar */}
        {hydrated && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-2.5 text-xs">
            <span className="font-medium text-slate-600">
              {plan === "pro" ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
                  <Crown className="w-4 h-4" />
                  Pro Plan Active — Unlimited conversions
                </span>
              ) : (
                <>
                  Free Plan (No signup needed):{" "}
                  <strong className="text-slate-900">
                    {remainingFree} of {dailyLimit}
                  </strong>{" "}
                  conversions left today
                </>
              )}
            </span>
            {plan === "free" && (
              <div className="flex items-center gap-3">
                <Link
                  href="/pricing"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Go Unlimited ($5/mo)
                </Link>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Login
                </button>
              </div>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple={tool.multiple}
          accept={tool.accept}
          onChange={(e) => {
            if (e.target.files) {
              enqueueFiles(Array.from(e.target.files), queue.length > 0 && tool.multiple);
            }
          }}
          className="hidden"
          aria-label={`Upload files for ${tool.name}`}
        />

        {/* Dropzone when empty */}
        {queue.length === 0 ? (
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
                enqueueFiles(Array.from(e.dataTransfer.files), false);
              }
            }}
            className={`rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all ${
              dragging
                ? "border-blue-600 bg-blue-50/70 scale-[1.01]"
                : "border-blue-200 bg-blue-50/20 hover:border-blue-400"
            }`}
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Drop {tool.multiple ? "your files" : "your file"} here
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Accepted format: {tool.acceptLabel}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-all cursor-pointer"
              >
                <UploadCloud className="w-5 h-5" />
                Select {tool.multiple ? "Files" : "File"}
              </button>

              <button
                type="button"
                disabled={loadingSample}
                onClick={handleLoadSample}
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-5 py-3.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingSample ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {tool.slug === "merge-pdf"
                  ? "Load 2 Sample PDFs"
                  : "Load Sample File"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Queued Files List */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Selected File{queue.length === 1 ? "" : "s"} ({queue.length})
                </h2>
                <div className="flex items-center gap-3">
                  {tool.multiple && (
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add More Files
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {queue.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 font-bold text-xs">
                        {tool.multiple ? `#${idx + 1}` : <FileIcon className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatBytes(item.file.size)}
                          {item.pageCount !== undefined &&
                            ` · ${item.pageCount} page${item.pageCount === 1 ? "" : "s"}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {tool.multiple && queue.length > 1 && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            title="Move up"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === queue.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            title="Move down"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        title="Remove file"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tool-specific Options */}
            {!result && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-4">
                {tool.slug === "pdf-to-jpg" && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                      Image Resolution &amp; Quality
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { scale: 1, title: "Compact (72 DPI)", desc: "Smaller JPG files" },
                        { scale: 2, title: "Standard (144 DPI)", desc: "Recommended clarity" },
                        { scale: 3, title: "High Res (216 DPI)", desc: "Crisp print detail" },
                      ].map((opt) => (
                        <button
                          key={opt.scale}
                          type="button"
                          onClick={() => setJpgDpiScale(opt.scale)}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            jpgDpiScale === opt.scale
                              ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="text-sm font-semibold text-slate-900">
                            {opt.title}
                          </div>
                          <div className="text-xs text-slate-500">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tool.slug === "jpg-to-pdf" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Page Size
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["a4", "letter", "fit"] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setJpgToPdfSize(sz)}
                            className={`rounded-xl border py-2 text-xs font-semibold uppercase transition-all cursor-pointer ${
                              jpgToPdfSize === sz
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                            }`}
                          >
                            {sz === "fit" ? "Fit Image" : sz}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Page Margin
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["none", "small", "medium"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setJpgToPdfMargin(m)}
                            className={`rounded-xl border py-2 text-xs font-semibold capitalize transition-all cursor-pointer ${
                              jpgToPdfMargin === m
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tool.slug === "compress-pdf" && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                      Compression Level
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          id: "recommended" as const,
                          title: "Recommended",
                          desc: "Best balance of clarity & size",
                        },
                        {
                          id: "extreme" as const,
                          title: "Maximum",
                          desc: "Smallest file size for email",
                        },
                        {
                          id: "lossless" as const,
                          title: "Lossless",
                          desc: "Repack PDF streams, zero quality loss",
                        },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setCompressLevel(lvl.id)}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            compressLevel === lvl.id
                              ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="text-sm font-semibold text-slate-900">
                            {lvl.title}
                          </div>
                          <div className="text-xs text-slate-500">{lvl.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tool.slug === "pdf-to-text" && (
                  <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includePageHeaders}
                      onChange={(e) => setIncludePageHeaders(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    Include page separators (=== Page 1 ===)
                  </label>
                )}

                {tool.slug === "split-pdf" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "extract" as const, label: "Select Specific Pages" },
                        { id: "every-page" as const, label: "Burst Every Page (ZIP)" },
                        { id: "chunks" as const, label: "Split Every N Pages" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSplitMode(m.id)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                            splitMode === m.id
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {splitMode === "extract" && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            Pages or ranges (e.g. 1-2, 4)
                            {splitTotalPages > 0 && ` — Total ${splitTotalPages} pages`}
                          </label>
                          <input
                            type="text"
                            value={splitRangeText}
                            onChange={(e) => setSplitRangeText(e.target.value)}
                            placeholder="1-3, 5"
                            className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                          />
                        </div>

                        {loadingThumbs ? (
                          <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            Rendering page previews...
                          </div>
                        ) : (
                          splitThumbnails.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-slate-500 mb-2">
                                Or click pages to include/exclude:
                              </p>
                              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                                {splitThumbnails.map((thumb) => {
                                  const selected = splitSelectedPages.includes(
                                    thumb.pageNumber
                                  );
                                  return (
                                    <button
                                      key={thumb.pageNumber}
                                      type="button"
                                      onClick={() => toggleSplitPage(thumb.pageNumber)}
                                      className={`group relative overflow-hidden rounded-xl border-2 bg-white p-1 transition-all cursor-pointer ${
                                        selected
                                          ? "border-blue-600 ring-2 ring-blue-600/20"
                                          : "border-slate-200 opacity-70 hover:opacity-100"
                                      }`}
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={thumb.dataUrl}
                                        alt={`Page ${thumb.pageNumber}`}
                                        className="w-full h-24 object-contain bg-white rounded-lg"
                                      />
                                      <div
                                        className={`mt-1 text-[11px] font-bold ${
                                          selected ? "text-blue-700" : "text-slate-500"
                                        }`}
                                      >
                                        Page {thumb.pageNumber}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {splitMode === "chunks" && (
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold text-slate-700">
                          Pages per output PDF:
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, splitTotalPages || 100)}
                          value={splitChunkSize}
                          onChange={(e) =>
                            setSplitChunkSize(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                        />
                      </div>
                    )}
                  </div>
                )}

                {tool.slug === "merge-pdf" && queue.length < 2 && (
                  <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Add at least 1 more PDF file using &ldquo;Add More Files&rdquo; above to merge 2+ PDFs.
                  </p>
                )}

                {["pdf-to-word", "word-to-pdf"].includes(tool.slug) && (
                  <p className="text-xs text-slate-600">
                    Ready to process locally in your browser. Headings, paragraphs,
                    lists, and spacing are preserved automatically.
                  </p>
                )}

                {tool.slug === "pdf-to-excel" && (
                  <p className="text-xs text-slate-600">
                    Ready to extract tabular rows and numeric columns locally into a
                    native Excel (.xlsx) workbook plus a bonus CSV export.
                  </p>
                )}
              </div>
            )}

            {/* Progress Bar */}
            {converting && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-blue-900">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    {statusText || "Processing..."}
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 space-y-2.5">
                <div className="flex items-start gap-2.5 font-medium">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {!canConvert && (
                  <div className="flex flex-wrap gap-2 pl-7">
                    <button
                      type="button"
                      onClick={() => {
                        upgradeToProDemo();
                        setError("");
                      }}
                      className="rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Enable Pro Demo ($5/mo Unlimited)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDailyQuota();
                        setError("");
                      }}
                      className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Reset Free Daily Counter
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Result Card */}
            {result ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 sm:p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Ready to Download!
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {result.summary}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div
                  className={`grid grid-cols-1 gap-3 ${
                    result.stats.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"
                  }`}
                >
                  {result.stats.map((st) => (
                    <div
                      key={st.label}
                      className="rounded-xl border border-emerald-200/70 bg-white px-4 py-3"
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {st.label}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-slate-900">
                        {st.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Primary Download & Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        result.primaryBlob,
                        result.primaryFilename
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    Download {result.primaryFilename}
                  </button>

                  {result.textPreview && (
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {copiedText ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Text
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Convert Another
                  </button>
                </div>

                {/* Per-page output items (PDF to JPG / Split PDF / PDF to Excel CSV) */}
                {result.items && result.items.length >= 1 && (
                  <div className="pt-3 border-t border-emerald-200/70">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      Individual Generated Files ({result.items.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {result.items.map((item) => (
                        <div
                          key={item.name}
                          className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 gap-2.5"
                        >
                          {item.previewUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.previewUrl}
                              alt={item.name}
                              className="h-36 w-full object-contain rounded-lg bg-slate-50 border border-slate-100"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {item.name}
                            </p>
                            {item.meta && (
                              <p className="text-[11px] text-slate-500">
                                {item.meta}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => triggerBlobDownload(item.blob, item.name)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extracted Text Preview */}
                {result.textPreview && (
                  <div className="pt-3 border-t border-emerald-200/70">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Extracted Text Preview
                      </span>
                    </div>
                    <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800">
                      {result.textPreview}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={converting || queue.length < tool.minFiles}
                  onClick={handleConvert}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {converting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  {tool.name} Now
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
