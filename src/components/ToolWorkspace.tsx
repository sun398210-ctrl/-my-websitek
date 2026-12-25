"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Eye,
  EyeOff,
  File as FileIcon,
  GripVertical,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppContext } from "@/contexts/AppContext";
import { useTranslatedTool } from "@/i18n/useToolTranslation";
import { trackAnalyticsEvent } from "@/lib/analytics-client";
import type { CompressionLevel } from "@/lib/pdf-engine/compress-pdf";
import type { PdfOverlayAnnotation } from "@/lib/pdf-engine/edit-bake";
import type { OrganizedPageSpec } from "@/lib/pdf-engine/organize-pdf";
import type { PageThumbnail, SplitMode } from "@/lib/pdf-engine/split-pdf";
import {
  formatBytes,
  OperationCancelledError,
  type ConversionResult,
} from "@/lib/pdf-engine/types";
import { runToolConversion, triggerBlobDownload } from "@/lib/pdf-engine/run-tool";
import { fetchSampleAsFile, SAMPLE_FILES } from "@/lib/sample-files";
import { inspectMagicBytes } from "@/lib/security/validation";
import { getToolBySlug, type ToolDefinition, type ToolSlug } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";

const WorkspaceLoaderFallback = () => (
  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
    Loading interactive workspace...
  </div>
);

const ChatWithPdfWorkspace = dynamic(
  () => import("./workspaces/ChatWithPdfWorkspace").then((m) => m.ChatWithPdfWorkspace),
  { ssr: false, loading: WorkspaceLoaderFallback }
);
const InteractivePdfCanvasWorkspace = dynamic(
  () =>
    import("./workspaces/InteractivePdfCanvasWorkspace").then(
      (m) => m.InteractivePdfCanvasWorkspace
    ),
  { ssr: false, loading: WorkspaceLoaderFallback }
);
const PageOrganizerWorkspace = dynamic(
  () => import("./workspaces/PageOrganizerWorkspace").then((m) => m.PageOrganizerWorkspace),
  { ssr: false, loading: WorkspaceLoaderFallback }
);
const PdfFormFillerWorkspace = dynamic(
  () => import("./workspaces/PdfFormFillerWorkspace").then((m) => m.PdfFormFillerWorkspace),
  { ssr: false, loading: WorkspaceLoaderFallback }
);

interface QueuedFileItem {
  id: string;
  file: File;
  pageCount?: number;
}

const IMAGE_TOOLS = new Set(["jpg-to-pdf", "png-to-pdf", "image-to-pdf", "heic-to-pdf", "image-to-text"]);
const ORGANIZER_TOOLS = new Set([
  "organize-pdf",
  "rotate-pdf",
  "extract-pdf-pages",
  "delete-pdf-pages",
  "reorder-pdf-pages",
  "duplicate-pdf-pages",
]);
const CANVAS_EDITOR_TOOLS = new Set([
  "edit-pdf",
  "add-text-to-pdf",
  "add-images-to-pdf",
  "annotate-pdf",
  "highlight-pdf",
  "draw-on-pdf",
  "sign-pdf",
  "redact-pdf",
]);

function fileMatchesTool(file: File, tool: ToolDefinition): boolean {
  const lower = file.name.toLowerCase();
  if (tool.slug === "word-to-pdf") return /\.(docx|txt)$/.test(lower);
  if (tool.slug === "excel-to-pdf") return /\.(xlsx|csv)$/.test(lower);
  if (tool.slug === "powerpoint-to-pdf") return /\.(pptx)$/.test(lower);
  if (tool.slug === "jpg-to-pdf") return /\.(jpe?g)$/.test(lower);
  if (tool.slug === "png-to-pdf") return /\.png$/.test(lower);
  if (tool.slug === "heic-to-pdf") return /\.(heic|heif)$/.test(lower);
  if (tool.slug === "image-to-pdf") return /\.(jpe?g|png|webp|gif|bmp|svg|heic|heif)$/.test(lower);
  if (tool.slug === "image-to-text") return /\.(jpe?g|png|webp|bmp)$/.test(lower);
  return lower.endsWith(".pdf");
}

function detectSuggestedToolForFile(file: File, currentSlug: ToolSlug): ToolDefinition | null {
  const lower = file.name.toLowerCase();
  let candidateSlug: ToolSlug | null = null;
  if (/\.(docx|txt)$/.test(lower)) candidateSlug = "word-to-pdf";
  else if (/\.(xlsx|csv)$/.test(lower)) candidateSlug = "excel-to-pdf";
  else if (/\.pptx$/.test(lower)) candidateSlug = "powerpoint-to-pdf";
  else if (/\.png$/.test(lower)) candidateSlug = "png-to-pdf";
  else if (/\.(jpe?g)$/.test(lower)) candidateSlug = "jpg-to-pdf";
  else if (/\.(heic|heif)$/.test(lower)) candidateSlug = "heic-to-pdf";
  else if (/\.(webp|gif|bmp|svg)$/.test(lower)) candidateSlug = "image-to-pdf";
  else if (/\.pdf$/.test(lower)) candidateSlug = "pdf-to-word";
  if (!candidateSlug || candidateSlug === currentSlug) return null;
  return getToolBySlug(candidateSlug) ?? null;
}

function getPasswordStrength(pw: string): { label: string; pct: number; color: string } {
  if (!pw) return { label: "", pct: 0, color: "bg-slate-200" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: "Weak", pct: 25, color: "bg-red-500" };
  if (score === 2) return { label: "Fair", pct: 50, color: "bg-amber-500" };
  if (score === 3) return { label: "Good", pct: 75, color: "bg-blue-500" };
  return { label: "Strong", pct: 100, color: "bg-emerald-500" };
}

const OCR_LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "por", label: "Portuguese" },
  { code: "ara", label: "Arabic" },
  { code: "urd", label: "Urdu" },
  { code: "hin", label: "Hindi" },
  { code: "chi_sim", label: "Chinese (Simplified)" },
];

const TRANSLATE_LANGUAGES = [
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "ar", name: "Arabic" },
  { code: "ur", name: "Urdu" },
  { code: "hi", name: "Hindi" },
  { code: "pt", name: "Portuguese" },
  { code: "zh", name: "Chinese (Simplified)" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "it", name: "Italian" },
  { code: "tr", name: "Turkish" },
  { code: "en", name: "English" },
];

const RTL_SCRIPT_REGEX = /[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function ToolWorkspace({ tool }: { tool: ToolDefinition }) {
  const router = useRouter();
  const tWork = useTranslations("workspace");
  const translatedTool = useTranslatedTool(tool);
  const inputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const {
    stagedFiles,
    stageFilesForTool,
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
  const queuedFiles = useMemo(() => queue.map((q) => q.file), [queue]);
  const totalQueueBytes = useMemo(
    () => queue.reduce((sum, item) => sum + item.file.size, 0),
    [queue]
  );
  const totalQueuePages = useMemo(() => {
    const known = queue.filter((item) => typeof item.pageCount === "number");
    if (known.length !== queue.length || queue.length === 0) return null;
    return known.reduce((sum, item) => sum + (item.pageCount ?? 0), 0);
  }, [queue]);
  const [dragging, setDragging] = useState(false);
  const [dragFileIdx, setDragFileIdx] = useState<number | null>(null);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [suggestedTool, setSuggestedTool] = useState<ToolDefinition | null>(null);
  const [lastRejectedFiles, setLastRejectedFiles] = useState<File[]>([]);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [showProtectUserPw, setShowProtectUserPw] = useState(false);
  const [showProtectOwnerPw, setShowProtectOwnerPw] = useState(false);
  const [showUnlockPw, setShowUnlockPw] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Image / PDF conversion options
  const [jpgDpiScale, setJpgDpiScale] = useState<number>(2);
  const [jpgQuality, setJpgQuality] = useState<number>(0.9);
  const [pageRangeFilter, setPageRangeFilter] = useState<string>("");
  const [pngTransparent, setPngTransparent] = useState<boolean>(false);
  const [pdfToImageMode, setPdfToImageMode] = useState<"embedded" | "pages">("embedded");
  const [pdfToImageFmt, setPdfToImageFmt] = useState<"png" | "jpg" | "webp">("png");
  const [pdfToWordImages, setPdfToWordImages] = useState<boolean>(true);
  const [pdfToWordTables, setPdfToWordTables] = useState<boolean>(true);
  const [wordPageSize, setWordPageSize] = useState<"a4" | "letter">("a4");
  const [pdfToTextFormat, setPdfToTextFormat] = useState<"txt" | "md">("txt");
  const [imgToPdfSize, setImgToPdfSize] = useState<"fit" | "a4" | "letter">("a4");
  const [imgToPdfMargin, setImgToPdfMargin] = useState<"none" | "small" | "medium">("small");
  const [imgGridLayout, setImgGridLayout] = useState<"1-up" | "2-up" | "4-up">("1-up");
  const [pptMode, setPptMode] = useState<"editable" | "visual">("editable");
  const [excelOrientation, setExcelOrientation] = useState<"landscape" | "portrait">("landscape");
  const [compressLevel, setCompressLevel] = useState<CompressionLevel>("recommended");
  const [targetMaxKb, setTargetMaxKb] = useState<number>(200);
  const [compressCustomQuality, setCompressCustomQuality] = useState<number>(0.72);
  const [compressMaxDim, setCompressMaxDim] = useState<number>(1400);
  const [compressStripMeta, setCompressStripMeta] = useState<boolean>(true);
  const [compressPreserveVectors, setCompressPreserveVectors] = useState<boolean>(true);
  const [cropTopPct, setCropTopPct] = useState<number>(6);
  const [cropRightPct, setCropRightPct] = useState<number>(6);
  const [cropBottomPct, setCropBottomPct] = useState<number>(6);
  const [cropLeftPct, setCropLeftPct] = useState<number>(6);
  const [cropRangeText, setCropRangeText] = useState<string>("");
  const [cropPreviewThumb, setCropPreviewThumb] = useState<string>("");
  const [includePageHeaders, setIncludePageHeaders] = useState<boolean>(true);

  // Split PDF state
  const [splitMode, setSplitMode] = useState<SplitMode>("extract");
  const [splitRangeText, setSplitRangeText] = useState<string>("1");
  const [splitChunkSize, setSplitChunkSize] = useState<number>(1);
  const [splitSeparateFiles, setSplitSeparateFiles] = useState<boolean>(false);
  const [splitSelectedPages, setSplitSelectedPages] = useState<number[]>([1]);
  const [splitThumbnails, setSplitThumbnails] = useState<PageThumbnail[]>([]);
  const [splitTotalPages, setSplitTotalPages] = useState<number>(0);
  const [loadingThumbs, setLoadingThumbs] = useState<boolean>(false);

  // Organizer state
  const [orgSpecs, setOrgSpecs] = useState<OrganizedPageSpec[]>([]);
  const [orgSelectedPages, setOrgSelectedPages] = useState<number[]>([1]);
  const [orgRotations, setOrgRotations] = useState<Record<number, number>>({});
  const [orgOrder, setOrgOrder] = useState<number[]>([1]);
  const [orgRangeOverride, setOrgRangeOverride] = useState<string>("");
  const [extractSeparateFiles, setExtractSeparateFiles] = useState<boolean>(false);

  // Canvas / Form state
  const [annotations, setAnnotations] = useState<PdfOverlayAnnotation[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string | boolean | string[]>>({});
  const [formFlatten, setFormFlatten] = useState<boolean>(false);

  // Page numbers & watermark options
  const [numPosition, setNumPosition] = useState<
    "bottom-center" | "bottom-right" | "bottom-left" | "top-center" | "top-right" | "top-left"
  >("bottom-center");
  const [numFormat, setNumFormat] = useState<"number" | "slash" | "page-of">("page-of");
  const [numStart, setNumStart] = useState<number>(1);
  const [numSkipFirst, setNumSkipFirst] = useState<boolean>(false);
  const [numFontSize, setNumFontSize] = useState<number>(10);
  const [numColorHex, setNumColorHex] = useState<string>("#475569");
  const [numRangeText, setNumRangeText] = useState<string>("");
  const [watermarkText, setWatermarkText] = useState<string>("CONFIDENTIAL");
  const [watermarkLogoDataUrl, setWatermarkLogoDataUrl] = useState<string>("");
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.28);
  const [watermarkFontSize, setWatermarkFontSize] = useState<number>(44);
  const [watermarkAngle, setWatermarkAngle] = useState<number>(45);
  const [watermarkColor, setWatermarkColor] = useState<string>("#dc2626");
  const [watermarkTiled, setWatermarkTiled] = useState<boolean>(false);
  const [watermarkRangeText, setWatermarkRangeText] = useState<string>("");

  // Security options
  const [protectUserPw, setProtectUserPw] = useState("");
  const [protectOwnerPw, setProtectOwnerPw] = useState("");
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowModify, setAllowModify] = useState(false);
  const [allowAnnotate, setAllowAnnotate] = useState(false);
  const [unlockPw, setUnlockPw] = useState("");
  const [unlockAuthorized, setUnlockAuthorized] = useState(false);

  // AI & OCR options
  const [ocrLang, setOcrLang] = useState("eng");
  const [ocrEnhance, setOcrEnhance] = useState(true);
  const [summaryMode, setSummaryMode] = useState<"concise" | "detailed" | "bullets">("detailed");
  const [aiEngine, setAiEngine] = useState<"local" | "cloud">("local");
  const [aiCloudConsent, setAiCloudConsent] = useState(false);
  const [byokApiKey, setByokApiKey] = useState("");
  const [targetLang, setTargetLang] = useState("es");
  const [translateSourceLang, setTranslateSourceLang] = useState("auto");
  const [serverAiReady, setServerAiReady] = useState<boolean | null>(null);
  const hasChromeTranslator =
    hydrated &&
    typeof (globalThis as unknown as { Translator?: { create?: unknown } }).Translator
      ?.create === "function";

  useEffect(() => {
    if (tool.slug !== "pdf-translator") return;
    let active = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { cloudAiConfigured?: boolean } | null) => {
        if (active && data && typeof data.cloudAiConfigured === "boolean") {
          setServerAiReady(data.cloudAiConfigured);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tool.slug]);

  // Track tool page view once per slug
  useEffect(() => {
    trackAnalyticsEvent({ eventType: "tool_view", toolSlug: tool.slug });
  }, [tool.slug]);

  const enqueueFiles = useCallback(
    async (incoming: File[], append = false) => {
      const valid = incoming.filter((f) => fileMatchesTool(f, tool));
      if (valid.length === 0) {
        const match = incoming[0]
          ? detectSuggestedToolForFile(incoming[0], tool.slug)
          : null;
        setSuggestedTool(match);
        setLastRejectedFiles(match ? incoming : []);
        setError(
          `Please select a valid file for ${tool.name} (${tool.acceptLabel}).`
        );
        return;
      }

      setError("");
      setSuggestedTool(null);
      setLastRejectedFiles([]);
      setResult(null);
      setProgress(0);
      setStatusText("");
      setAnnotations([]);

      const maxBytes = (plan === "pro" ? 150 : 25) * 1024 * 1024;
      const oversized = valid.find((f) => f.size > maxBytes);
      if (oversized) {
        setError(
          `"${oversized.name}" exceeds the ${plan === "pro" ? 150 : 25} MB per-file limit for your ${plan.toUpperCase()} plan.`
        );
        return;
      }

      const emptyFile = valid.find((f) => f.size === 0);
      if (emptyFile) {
        setError(`"${emptyFile.name}" is empty (0 bytes). Please choose a non-empty file.`);
        return;
      }

      const selected = tool.multiple ? valid : [valid[0]];
      for (const f of selected) {
        const headBytes = new Uint8Array(await f.slice(0, 1024).arrayBuffer());
        const sig = inspectMagicBytes(headBytes, f.name);
        if (!sig.valid) {
          setError(
            sig.reason || `Invalid or corrupted file signature for "${f.name}".`
          );
          return;
        }
      }

      const needsPdfPageCount = selected.some(
        (f) => f.name.toLowerCase().endsWith(".pdf") && tool.slug !== "unlock-pdf"
      );
      const getPdfPageCountFn = needsPdfPageCount
        ? (await import("@/lib/pdf-engine/merge-pdf")).getPdfPageCount
        : null;

      const items: QueuedFileItem[] = await Promise.all(
        selected.map(async (f, idx) => {
          let pageCount: number | undefined;
          if (getPdfPageCountFn && f.name.toLowerCase().endsWith(".pdf")) {
            try {
              pageCount = await getPdfPageCountFn(f);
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

      for (const item of items) {
        trackAnalyticsEvent({
          eventType: "file_upload",
          toolSlug: tool.slug,
          fileSizeBytes: item.file.size,
        });
      }

      setQueue((prev) => (append && tool.multiple ? [...prev, ...items] : items));

      if (tool.slug === "split-pdf" && items[0]) {
        setLoadingThumbs(true);
        setSplitThumbnails([]);
        try {
          const { renderPdfThumbnails } = await import("@/lib/pdf-engine/split-pdf");
          const { totalPages, thumbnails } = await renderPdfThumbnails(items[0].file, 36, 1);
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

      if (tool.slug === "crop-pdf" && items[0]) {
        setCropPreviewThumb("");
        try {
          const { renderPdfThumbnails } = await import("@/lib/pdf-engine/split-pdf");
          const { thumbnails } = await renderPdfThumbnails(items[0].file, 1, 1);
          if (thumbnails[0]?.dataUrl) setCropPreviewThumb(thumbnails[0].dataUrl);
        } catch {
          setCropPreviewThumb("");
        }
      }
    },
    [tool, plan]
  );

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

  useEffect(() => {
    return () => {
      result?.items?.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, [result]);

  useEffect(() => {
    if (converting) {
      progressRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [converting]);

  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [result]);

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setError("");
    try {
      if (tool.slug === "merge-pdf" || tool.slug === "batch-compress-pdf") {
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

  const reorderQueue = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    setQueue((prev) => {
      if (fromIndex >= prev.length || toIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const loadMoreSplitThumbs = async () => {
    if (!queue[0] || loadingThumbs) return;
    setLoadingThumbs(true);
    try {
      const { renderPdfThumbnails } = await import("@/lib/pdf-engine/split-pdf");
      const startPage = splitThumbnails.length + 1;
      const { thumbnails } = await renderPdfThumbnails(queue[0].file, 36, startPage);
      setSplitThumbnails((prev) => [...prev, ...thumbnails]);
    } catch {
      // ignore thumbnail load error
    } finally {
      setLoadingThumbs(false);
    }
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

  const handleFormStateChange = useCallback(
    (values: Record<string, string | boolean | string[]>, flatten: boolean) => {
      setFormValues(values);
      setFormFlatten(flatten);
    },
    []
  );

  const handleCancelConversion = () => {
    abortControllerRef.current?.abort();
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

    // Never block 100% browser-only tools when billing is offline
    if (tool.processingMode === "hybrid-ai" && !canConvert) {
      setError(
        `You have reached your ${dailyLimit} daily Cloud AI quota. Switch to Pro Demo or enter your own API key.`
      );
      return;
    }

    if (
      ((tool.slug === "ai-pdf-summarizer" || tool.slug === "pdf-to-notes") &&
        aiEngine === "cloud" &&
        !aiCloudConsent) ||
      (tool.slug === "pdf-translator" && !hasChromeTranslator && !aiCloudConsent)
    ) {
      setError(
        "Please confirm consent to send extracted document text to the selected Cloud AI provider before starting."
      );
      return;
    }

    if (tool.slug === "protect-pdf" && !protectUserPw.trim()) {
      setError("Please enter an open password to encrypt this PDF.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setConverting(true);
    setError("");
    setResult(null);
    setProgress(4);
    setStatusText("Preparing files in browser...");
    const startedAt = Date.now();

    try {
      const files = queue.map((q) => q.file);
      const langObj = TRANSLATE_LANGUAGES.find((l) => l.code === targetLang);
      const srcLangObj = TRANSLATE_LANGUAGES.find((l) => l.code === translateSourceLang);

      const output = await runToolConversion(
        tool.slug,
        files,
        {
          pdfToWord: {
            includeImages: pdfToWordImages,
            detectTables: pdfToWordTables,
          },
          wordToPdf: { pageSize: wordPageSize },
          pdfToJpg: {
            scale: jpgDpiScale,
            quality: jpgQuality,
            pageRange: pageRangeFilter.trim() || undefined,
          },
          pdfToPng: {
            scale: jpgDpiScale,
            transparent: pngTransparent,
            pageRange: pageRangeFilter.trim() || undefined,
          },
          pdfToImage: {
            extractEmbeddedOnly: pdfToImageMode === "embedded",
            format: pdfToImageFmt,
            scale: jpgDpiScale,
            quality: jpgQuality,
            pageRange: pageRangeFilter.trim() || undefined,
          },
          jpgToPdf: {
            pageSize: imgToPdfSize,
            margin: imgToPdfMargin,
            gridLayout: tool.slug === "image-to-pdf" ? imgGridLayout : "1-up",
          },
          pdfToPpt: { mode: pptMode },
          excelToPdf: { orientation: excelOrientation },
          splitPdf: {
            mode: splitMode,
            selectedPages: splitSelectedPages,
            rangeText: splitMode === "extract" ? splitRangeText : undefined,
            chunkSize: splitChunkSize,
            separateFiles: splitMode === "extract" ? splitSeparateFiles : undefined,
          },
          compressPdf: {
            level: compressLevel,
            targetMaxKb: compressLevel === "target" ? targetMaxKb : undefined,
            customQuality: compressLevel === "custom" ? compressCustomQuality : undefined,
            customMaxDim: compressLevel === "custom" ? compressMaxDim : undefined,
            stripMetadata: compressStripMeta,
            preserveVectorText: compressPreserveVectors,
          },
          cropPdf: {
            topPct: cropTopPct,
            rightPct: cropRightPct,
            bottomPct: cropBottomPct,
            leftPct: cropLeftPct,
            rangeText: cropRangeText.trim() || undefined,
          },
          pdfToText: { includePageHeaders, format: pdfToTextFormat },
          organizePages: { specs: orgSpecs },
          rotatePdf: { pageRotations: orgRotations },
          extractPages: {
            selectedPages: orgSelectedPages,
            rangeText: orgRangeOverride || undefined,
            separateFiles: extractSeparateFiles,
          },
          deletePages: {
            selectedPages: orgSelectedPages,
            rangeText: orgRangeOverride || undefined,
          },
          reorderPages: { order: orgOrder },
          duplicatePages: { order: orgOrder },
          pageNumbers: {
            position: numPosition,
            format: numFormat,
            startNumber: numStart,
            skipFirstPage: numSkipFirst,
            fontSize: numFontSize,
            colorHex: numColorHex,
            rangeText: numRangeText.trim() || undefined,
          },
          watermark: {
            text: watermarkText,
            imageDataUrl: watermarkLogoDataUrl || undefined,
            opacity: watermarkOpacity,
            fontSize: watermarkFontSize,
            rotationDeg: watermarkAngle,
            colorHex: watermarkColor,
            tiled: watermarkTiled,
            rangeText: watermarkRangeText.trim() || undefined,
          },
          annotations,
          fillForm: { values: formValues, flatten: formFlatten },
          protectPdf: {
            userPassword: protectUserPw,
            ownerPassword: protectOwnerPw || undefined,
            allowPrinting: allowPrint,
            allowCopying: allowCopy,
            allowModifying: allowModify,
            allowAnnotating: allowAnnotate,
          },
          unlockPdf: {
            password: unlockPw,
            authorizedConfirmed: unlockAuthorized,
          },
          ocr: { language: ocrLang, enhanceContrast: ocrEnhance },
          summarize: {
            mode: summaryMode,
            engine: aiEngine,
            apiKey: byokApiKey.trim() || undefined,
            cloudConsent: aiEngine === "cloud" ? aiCloudConsent : false,
          },
          notes: {
            engine: aiEngine,
            apiKey: byokApiKey.trim() || undefined,
            cloudConsent: aiEngine === "cloud" ? aiCloudConsent : false,
          },
          translate: {
            targetLanguage: targetLang,
            targetLanguageName: langObj?.name ?? targetLang,
            sourceLanguage:
              translateSourceLang === "auto"
                ? undefined
                : srcLangObj?.name ?? translateSourceLang,
            apiKey: byokApiKey.trim() || undefined,
            cloudConsent: aiCloudConsent,
          },
        },
        (pct, msg) => {
          setProgress(pct);
          setStatusText(msg);
        },
        controller.signal
      );

      recordConversion();
      setResult(output);
      trackAnalyticsEvent({
        eventType: "conversion_success",
        toolSlug: tool.slug,
        durationMs: Date.now() - startedAt,
        fileSizeBytes: files.reduce((a, b) => a + b.size, 0),
      });
    } catch (err) {
      if (err instanceof OperationCancelledError) {
        setError("Processing cancelled.");
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "Conversion failed. Please check the file and retry.";
      setError(message);
      trackAnalyticsEvent({
        eventType: "conversion_failed",
        toolSlug: tool.slug,
        durationMs: Date.now() - startedAt,
        errorMessage: message.slice(0, 200),
      });
    } finally {
      abortControllerRef.current = null;
      setConverting(false);
    }
  };

  const handleCopyText = async () => {
    if (!result?.textPreview) return;
    await navigator.clipboard.writeText(result.textPreview);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleDownload = (blob: Blob, filename: string) => {
    triggerBlobDownload(blob, filename);
    trackAnalyticsEvent({
      eventType: "download",
      toolSlug: tool.slug,
      fileSizeBytes: blob.size,
    });
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    setQueue([]);
    setResult(null);
    setProgress(0);
    setStatusText("");
    setError("");
    setSuggestedTool(null);
    setLastRejectedFiles([]);
    setSplitThumbnails([]);
    setSplitTotalPages(0);
    setCropPreviewThumb("");
    setWatermarkLogoDataUrl("");
    setAnnotations([]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleRerunWithSettings = () => {
    setResult(null);
    setError("");
    setProgress(0);
    setStatusText("");
  };

  const handleWorkflowHandoff = (targetSlug: ToolSlug) => {
    if (!result) return;
    const handoffFile = new File([result.primaryBlob], result.primaryFilename, {
      type: result.primaryBlob.type || "application/pdf",
    });
    stageFilesForTool([handoffFile], targetSlug);
    router.push(`/${targetSlug}`);
  };

  const hasSample = tool.sampleIds.length > 0;

  return (
    <div className="mx-auto max-w-5xl">
      {/* Tool Header */}
      <div className="text-center mb-8">
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${tool.iconBg} ${tool.iconColor} shadow-xs`}
        >
          <ToolIcon slug={tool.slug} className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 mb-3">
          <span>
            {tool.fromLabel} → {tool.toLabel}
          </span>
          <span>•</span>
          <span>
            {tool.processingMode === "hybrid-ai"
              ? tWork("hybridAiBadge")
              : tWork("browserPrivateBadge")}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {translatedTool.h1}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          {translatedTool.tagline}
        </p>
      </div>

      {/* Main Workspace Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 shadow-[0_14px_45px_-15px_rgba(15,23,42,0.1)]">
        {/* Quota Bar */}
        {hydrated && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-4 py-2.5 text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {tool.processingMode === "browser-only" ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  <Lock className="w-3.5 h-3.5" />
                  Unlimited Free Local Browser Processing (Up to {plan === "pro" ? 150 : 25} MB/file)
                </span>
              ) : plan === "pro" ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-300">
                  <Crown className="w-4 h-4" />
                  {tWork("proActiveBar")}
                </span>
              ) : (
                <>
                  {tWork("freeBarLead")}{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {remainingFree} {tWork("of")} {dailyLimit}
                  </strong>{" "}
                  {tWork("freeBarTail")}
                </>
              )}
            </span>
            {plan === "free" && (
              <div className="flex items-center gap-3">
                <Link
                  href="/pricing"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {tWork("upgradeToPro")}
                </Link>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {tWork("signIn")}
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
              void enqueueFiles(Array.from(e.target.files), queue.length > 0 && tool.multiple);
            }
            e.target.value = "";
          }}
          className="hidden"
          aria-label={translatedTool.name}
        />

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
                void enqueueFiles(Array.from(e.dataTransfer.files), false);
              }
            }}
            className={`rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all ${
              dragging
                ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 scale-[1.01]"
                : "border-blue-200 dark:border-slate-700 bg-blue-50/20 dark:bg-slate-800/30 hover:border-blue-400"
            }`}
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tool.multiple ? tWork("dropMultiple") : tWork("dropSingle")}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {tWork("acceptedFormat")} {translatedTool.acceptLabel}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-all cursor-pointer"
              >
                <UploadCloud className="w-5 h-5" />
                {tool.multiple ? tWork("selectFiles") : tWork("selectFile")}
              </button>

              {hasSample && (
                <button
                  type="button"
                  disabled={loadingSample}
                  onClick={handleLoadSample}
                  className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-800 px-5 py-3.5 text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loadingSample ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {tool.slug === "merge-pdf" || tool.slug === "batch-compress-pdf"
                    ? tWork("loadSampleTwo")
                    : tWork("loadSampleOne")}
                </button>
              )}
            </div>

            {error && (
              <div className="mt-5 mx-auto max-w-lg rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/90 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300 space-y-2.5 text-left">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {suggestedTool && lastRejectedFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      stageFilesForTool(lastRejectedFiles, suggestedTool.slug);
                      router.push(`/${suggestedTool.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Open {suggestedTool.name} with this file
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Queued Files List */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {queue.length === 1
                      ? tWork("selectedFileHeading")
                      : tWork("selectedFilesHeading")}{" "}
                    ({queue.length})
                  </h2>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {totalQueuePages !== null
                      ? `· ${totalQueuePages} page${totalQueuePages === 1 ? "" : "s"} `
                      : ""}
                    · {formatBytes(totalQueueBytes)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {tool.multiple && (
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {tWork("addMoreFiles")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    {tWork("clearAll")}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 max-h-72 sm:max-h-64 overflow-y-auto pr-1">
                {queue.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable={tool.multiple && queue.length > 1}
                    onDragStart={() => setDragFileIdx(idx)}
                    onDragOver={(e) => {
                      if (tool.multiple && queue.length > 1) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragFileIdx !== null) reorderQueue(dragFileIdx, idx);
                      setDragFileIdx(null);
                    }}
                    onDragEnd={() => setDragFileIdx(null)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                      dragFileIdx === idx
                        ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40"
                        : "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {tool.multiple && queue.length > 1 && (
                        <span
                          title="Drag to reorder"
                          className="cursor-grab text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                      )}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs">
                        {tool.multiple ? `#${idx + 1}` : <FileIcon className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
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
                            aria-label={`Move ${item.file.name} up`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === queue.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            title="Move down"
                            aria-label={`Move ${item.file.name} down`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        title="Remove file"
                        aria-label={`Remove ${item.file.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Chat With PDF Dedicated Workspace */}
            {tool.slug === "chat-with-pdf" && queue[0] && (
              <ChatWithPdfWorkspace file={queue[0].file} />
            )}

            {/* Specialized Interactive Workspaces when not yet finished */}
            {!result && tool.slug !== "chat-with-pdf" && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5 space-y-4">
                {ORGANIZER_TOOLS.has(tool.slug) && (
                  <div className="space-y-3">
                    {(tool.slug === "extract-pdf-pages" || tool.slug === "delete-pdf-pages") && (
                      <div className="flex flex-wrap items-end gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Optional page range override (e.g., 1-2, 4) — or click thumbnails below:
                          </label>
                          <input
                            type="text"
                            value={orgRangeOverride}
                            onChange={(e) => setOrgRangeOverride(e.target.value)}
                            placeholder="Leave blank to use visual selection"
                            className="w-full sm:w-80 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                        {tool.slug === "extract-pdf-pages" && (
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer pb-1.5">
                            <input
                              type="checkbox"
                              checked={extractSeparateFiles}
                              onChange={(e) => setExtractSeparateFiles(e.target.checked)}
                            />
                            Save each page as separate PDF (ZIP)
                          </label>
                        )}
                      </div>
                    )}
                    <PageOrganizerWorkspace
                      slug={tool.slug}
                      files={queuedFiles}
                      rangeOverride={orgRangeOverride}
                      onSpecsChange={setOrgSpecs}
                      onSelectedPagesChange={setOrgSelectedPages}
                      onPageRotationsChange={setOrgRotations}
                      onOrderChange={setOrgOrder}
                    />
                  </div>
                )}

                {CANVAS_EDITOR_TOOLS.has(tool.slug) && queue[0] && (
                  <InteractivePdfCanvasWorkspace
                    slug={tool.slug}
                    file={queue[0].file}
                    onAnnotationsChange={setAnnotations}
                  />
                )}

                {tool.slug === "fill-pdf-forms" && queue[0] && (
                  <PdfFormFillerWorkspace
                    file={queue[0].file}
                    onFormStateChange={handleFormStateChange}
                    onFallbackAnnotationsChange={setAnnotations}
                  />
                )}

                {tool.slug === "pdf-to-word" && (
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pdfToWordTables}
                        onChange={(e) => setPdfToWordTables(e.target.checked)}
                      />
                      Detect &amp; rebuild bordered Word tables
                    </label>
                    <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pdfToWordImages}
                        onChange={(e) => setPdfToWordImages(e.target.checked)}
                      />
                      Extract &amp; embed PDF images
                    </label>
                  </div>
                )}

                {tool.slug === "word-to-pdf" && (
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-bold uppercase tracking-wider text-slate-500">
                      Target Page Size:
                    </span>
                    {(["a4", "letter"] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setWordPageSize(sz)}
                        className={`rounded-xl border px-4 py-1.5 font-semibold uppercase cursor-pointer ${
                          wordPageSize === sz
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

                {(tool.slug === "pdf-to-jpg" || tool.slug === "pdf-to-png") && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {tWork("dpiResolutionLabel")}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { scale: 1, title: "Compact (72 DPI)", desc: "Lightweight web size" },
                        { scale: 2, title: "Standard (144 DPI)", desc: "Recommended clarity" },
                        { scale: 3, title: "High Res (216 DPI)", desc: "Crisp print detail" },
                        { scale: 4.17, title: "Print HD (300 DPI)", desc: "Maximum detail" },
                      ].map((opt) => (
                        <button
                          key={opt.scale}
                          type="button"
                          onClick={() => setJpgDpiScale(opt.scale)}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            jpgDpiScale === opt.scale
                              ? "border-blue-600 bg-blue-50 dark:bg-blue-950/60 ring-1 ring-blue-600"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          }`}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {opt.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                        Page Range (optional):
                        <input
                          type="text"
                          value={pageRangeFilter}
                          onChange={(e) => setPageRangeFilter(e.target.value)}
                          placeholder="e.g. 1-3, 5 (blank = all)"
                          className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1"
                        />
                      </label>
                      {tool.slug === "pdf-to-jpg" && (
                        <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                          JPEG Quality ({Math.round(jpgQuality * 100)}%):
                          <input
                            type="range"
                            min={0.6}
                            max={0.95}
                            step={0.05}
                            value={jpgQuality}
                            onChange={(e) => setJpgQuality(Number(e.target.value))}
                          />
                        </label>
                      )}
                      {tool.slug === "pdf-to-png" && (
                        <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pngTransparent}
                            onChange={(e) => setPngTransparent(e.target.checked)}
                          />
                          Preserve transparent background (for vector PDFs without solid fills)
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {tool.slug === "pdf-to-image" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Extraction Mode
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: "embedded" as const, label: "Extract Embedded Images" },
                            { id: "pages" as const, label: "Render Full Pages" },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPdfToImageMode(m.id)}
                              className={`rounded-xl border py-2 px-2.5 text-xs font-semibold cursor-pointer ${
                                pdfToImageMode === m.id
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Output Image Format
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["png", "jpg", "webp"] as const).map((fmt) => (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() => setPdfToImageFmt(fmt)}
                              className={`rounded-xl border py-2 text-xs font-semibold uppercase cursor-pointer ${
                                pdfToImageFmt === fmt
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {fmt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                        Resolution Scale:
                        <select
                          value={jpgDpiScale}
                          onChange={(e) => setJpgDpiScale(Number(e.target.value))}
                          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1"
                        >
                          <option value={1}>72 DPI (Compact)</option>
                          <option value={2}>144 DPI (Standard)</option>
                          <option value={3}>216 DPI (High Res)</option>
                          <option value={4.17}>300 DPI (Print HD)</option>
                        </select>
                      </label>
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                        Page Range:
                        <input
                          type="text"
                          value={pageRangeFilter}
                          onChange={(e) => setPageRangeFilter(e.target.value)}
                          placeholder="All pages"
                          className="w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {IMAGE_TOOLS.has(tool.slug) && tool.slug !== "image-to-text" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        {tWork("pageSizeLabel")}
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["a4", "letter", "fit"] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setImgToPdfSize(sz)}
                            className={`rounded-xl border py-2 text-xs font-semibold uppercase cursor-pointer ${
                              imgToPdfSize === sz
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {sz === "fit" ? "Fit" : sz}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        {tWork("marginsLabel")}
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["none", "small", "medium"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setImgToPdfMargin(m)}
                            className={`rounded-xl border py-2 text-xs font-semibold capitalize cursor-pointer ${
                              imgToPdfMargin === m
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                    {tool.slug === "image-to-pdf" && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Images Per Page Layout
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "1-up" as const, label: "1 per Page" },
                            { id: "2-up" as const, label: "2-Up Vertical" },
                            { id: "4-up" as const, label: "4-Up Contact Grid" },
                          ].map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => setImgGridLayout(g.id)}
                              className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                                imgGridLayout === g.id
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {tool.slug === "pdf-to-ppt" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "editable" as const,
                        title: "Editable Text Slides",
                        desc: "Rebuilds headings & bullet points as PowerPoint text boxes",
                      },
                      {
                        id: "visual" as const,
                        title: "Exact Visual Slides",
                        desc: "Renders each page as a crisp high-DPI slide graphic",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPptMode(opt.id)}
                        className={`rounded-xl border p-3 text-left cursor-pointer ${
                          pptMode === opt.id
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/60 ring-1 ring-blue-600"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        }`}
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {opt.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                )}

                {tool.slug === "excel-to-pdf" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Page Orientation:
                    </span>
                    {(["landscape", "portrait"] as const).map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => setExcelOrientation(o)}
                        className={`rounded-xl border px-4 py-2 text-xs font-semibold capitalize cursor-pointer ${
                          excelOrientation === o
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                )}

                {(tool.slug === "compress-pdf" || tool.slug === "batch-compress-pdf") && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {tWork("compressionLevelLabel")}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {[
                        { id: "low" as const, title: "Low (High Quality)", desc: "Minimal loss, sharp images + vector text" },
                        { id: "recommended" as const, title: tWork("levelRecommended"), desc: "Balanced quality & file reduction" },
                        { id: "extreme" as const, title: tWork("levelMaximum"), desc: "Smallest output size" },
                        { id: "lossless" as const, title: tWork("levelLossless"), desc: "100% vector & object compaction" },
                        { id: "custom" as const, title: "Custom Profile", desc: "Choose JPEG quality & image resolution" },
                        { id: "target" as const, title: "Target File Size", desc: "Fit under portal KB/MB cap" },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setCompressLevel(lvl.id)}
                          className={`rounded-xl border p-3 text-left cursor-pointer ${
                            compressLevel === lvl.id
                              ? "border-blue-600 bg-blue-50 dark:bg-blue-950/60 ring-1 ring-blue-600"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {lvl.title}
                            </span>
                            {lvl.id === "recommended" && (
                              <span className="rounded-full bg-blue-100 dark:bg-blue-900/70 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 shrink-0">
                                Best Balance
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{lvl.desc}</div>
                        </button>
                      ))}
                    </div>

                    {compressLevel === "custom" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 p-3.5 text-xs">
                        <label className="font-semibold text-slate-700 dark:text-slate-200">
                          Image JPEG Quality ({Math.round(compressCustomQuality * 100)}%)
                          <input
                            type="range"
                            min={0.25}
                            max={0.95}
                            step={0.05}
                            value={compressCustomQuality}
                            onChange={(e) => setCompressCustomQuality(Number(e.target.value))}
                            className="w-full mt-1"
                          />
                        </label>
                        <label className="font-semibold text-slate-700 dark:text-slate-200">
                          Max Embedded Image Dimension ({compressMaxDim} px)
                          <input
                            type="range"
                            min={600}
                            max={2400}
                            step={100}
                            value={compressMaxDim}
                            onChange={(e) => setCompressMaxDim(Number(e.target.value))}
                            className="w-full mt-1"
                          />
                        </label>
                      </div>
                    )}

                    {compressLevel === "target" && (
                      <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 p-3.5 space-y-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            Select Portal Size Cap (KB):
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { kb: 100, label: "100 KB" },
                              { kb: 200, label: "200 KB" },
                              { kb: 500, label: "500 KB" },
                              { kb: 1024, label: "1 MB" },
                              { kb: 2048, label: "2 MB" },
                            ].map((p) => (
                              <button
                                key={p.kb}
                                type="button"
                                onClick={() => setTargetMaxKb(p.kb)}
                                className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer ${
                                  targetMaxKb === p.kb
                                    ? "border-blue-600 bg-blue-600 text-white"
                                    : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                                }`}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <label htmlFor="target-kb-input" className="font-semibold text-slate-700 dark:text-slate-200">
                            Custom Target (KB):
                          </label>
                          <input
                            id="target-kb-input"
                            type="number"
                            min={20}
                            max={50000}
                            value={targetMaxKb}
                            onChange={(e) => setTargetMaxKb(Math.max(20, Number(e.target.value) || 200))}
                            className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs"
                          />
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          Note: Image-heavy scans compress dramatically. Pure digital vector PDFs are often already near their minimum size.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={compressPreserveVectors}
                          onChange={(e) => setCompressPreserveVectors(e.target.checked)}
                        />
                        Preserve sharp vector text &amp; graphics
                      </label>
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={compressStripMeta}
                          onChange={(e) => setCompressStripMeta(e.target.checked)}
                        />
                        Strip redundant document metadata
                      </label>
                    </div>
                  </div>
                )}

                {tool.slug === "crop-pdf" && (
                  <div className="space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Crop Margins (% of Page Width/Height)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCropTopPct(6);
                            setCropRightPct(6);
                            setCropBottomPct(6);
                            setCropLeftPct(6);
                          }}
                          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-semibold hover:border-blue-500 cursor-pointer"
                        >
                          Trim Borders (6%)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCropTopPct(10);
                            setCropRightPct(2);
                            setCropBottomPct(10);
                            setCropLeftPct(2);
                          }}
                          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-semibold hover:border-blue-500 cursor-pointer"
                        >
                          Remove Headers &amp; Footers
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-4 items-center">
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: "Top (%)", val: cropTopPct, set: setCropTopPct },
                            { label: "Right (%)", val: cropRightPct, set: setCropRightPct },
                            { label: "Bottom (%)", val: cropBottomPct, set: setCropBottomPct },
                            { label: "Left (%)", val: cropLeftPct, set: setCropLeftPct },
                          ].map((edge) => (
                            <label key={edge.label} className="block font-semibold text-slate-700 dark:text-slate-200">
                              {edge.label}
                              <input
                                type="number"
                                min={0}
                                max={45}
                                value={edge.val}
                                onChange={(e) => edge.set(Math.max(0, Math.min(45, Number(e.target.value) || 0)))}
                                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-white"
                              />
                            </label>
                          ))}
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Optional Page Range (leave blank to crop every page):
                          </label>
                          <input
                            type="text"
                            value={cropRangeText}
                            onChange={(e) => setCropRangeText(e.target.value)}
                            placeholder="e.g. 1-3, 5"
                            className="w-full sm:w-64 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
                          />
                        </div>
                      </div>

                      <div className="mx-auto text-center">
                        <div className="relative w-36 h-48 mx-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white overflow-hidden shadow-xs">
                          {cropPreviewThumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cropPreviewThumb}
                              alt="Page 1 crop preview"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[11px] text-slate-400">
                              Page 1 Preview
                            </div>
                          )}
                          <div
                            className="absolute border-2 border-blue-600 shadow-[0_0_0_9999px_rgba(15,23,42,0.42)] pointer-events-none"
                            style={{
                              top: `${cropTopPct}%`,
                              right: `${cropRightPct}%`,
                              bottom: `${cropBottomPct}%`,
                              left: `${cropLeftPct}%`,
                            }}
                          />
                        </div>
                        <span className="block mt-1.5 text-[11px] text-slate-500">
                          Blue frame = kept area
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {tool.slug === "pdf-to-text" && (
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-bold uppercase tracking-wider text-slate-500 mr-1">
                        Output Format:
                      </span>
                      {(
                        [
                          { id: "txt", label: "Plain Text (.txt)" },
                          { id: "md", label: "Markdown (.md)" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setPdfToTextFormat(f.id)}
                          className={`rounded-xl border px-3 py-1.5 font-semibold cursor-pointer ${
                            pdfToTextFormat === f.id
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includePageHeaders}
                        onChange={(e) => setIncludePageHeaders(e.target.checked)}
                      />
                      Include page separators
                    </label>
                  </div>
                )}

                {tool.slug === "split-pdf" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        {tWork("splitModeLabel")}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: "extract" as const, label: tWork("splitExtract") },
                          { id: "every-page" as const, label: tWork("splitBurst") },
                          { id: "chunks" as const, label: tWork("splitChunks") },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSplitMode(m.id)}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                              splitMode === m.id
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {splitMode === "extract" && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-4">
                          <input
                            type="text"
                            value={splitRangeText}
                            onChange={(e) => setSplitRangeText(e.target.value)}
                            placeholder="1-3, 5"
                            className="w-full sm:w-72 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                          />
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={splitSeparateFiles}
                              onChange={(e) => setSplitSeparateFiles(e.target.checked)}
                            />
                            Save each selected page as a separate PDF (ZIP)
                          </label>
                        </div>
                        {loadingThumbs ? (
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            Rendering page previews...
                          </div>
                        ) : (
                          splitThumbnails.length > 0 && (
                            <div className="space-y-3">
                              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                                {splitThumbnails.map((thumb) => {
                                  const selected = splitSelectedPages.includes(thumb.pageNumber);
                                  return (
                                    <button
                                      key={thumb.pageNumber}
                                      type="button"
                                      onClick={() => toggleSplitPage(thumb.pageNumber)}
                                      className={`rounded-xl border-2 bg-white p-1 cursor-pointer ${
                                        selected ? "border-blue-600 ring-2 ring-blue-600/20" : "border-slate-200 opacity-70"
                                      }`}
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={thumb.dataUrl}
                                        alt={`Page ${thumb.pageNumber}`}
                                        className="w-full h-24 object-contain bg-white rounded-lg"
                                      />
                                      <div className="mt-1 text-[11px] font-bold text-slate-700">
                                        Page {thumb.pageNumber}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                              {splitThumbnails.length < splitTotalPages && (
                                <button
                                  type="button"
                                  onClick={loadMoreSplitThumbs}
                                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-blue-600 hover:border-blue-500 cursor-pointer"
                                >
                                  Load More Pages ({splitThumbnails.length} of {splitTotalPages} shown)
                                </button>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {splitMode === "chunks" && (
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Pages per PDF:
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, splitTotalPages || 100)}
                          value={splitChunkSize}
                          onChange={(e) => setSplitChunkSize(Math.max(1, Number(e.target.value) || 1))}
                          className="w-24 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}

                {tool.slug === "add-page-numbers" && (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_150px] gap-4 items-center text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Position
                        </label>
                        <select
                          value={numPosition}
                          onChange={(e) =>
                            setNumPosition(e.target.value as typeof numPosition)
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                        >
                          <option value="bottom-center">Bottom Center</option>
                          <option value="bottom-right">Bottom Right</option>
                          <option value="bottom-left">Bottom Left</option>
                          <option value="top-center">Top Center</option>
                          <option value="top-right">Top Right</option>
                          <option value="top-left">Top Left</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Format
                        </label>
                        <select
                          value={numFormat}
                          onChange={(e) => setNumFormat(e.target.value as typeof numFormat)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                        >
                          <option value="page-of">Page 1 of 10</option>
                          <option value="slash">1 / 10</option>
                          <option value="number">1</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Start Number
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={numStart}
                          onChange={(e) => setNumStart(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Font Size ({numFontSize} pt)
                        </label>
                        <input
                          type="number"
                          min={7}
                          max={24}
                          value={numFontSize}
                          onChange={(e) =>
                            setNumFontSize(Math.max(7, Math.min(24, Number(e.target.value) || 10)))
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Page Range (optional)
                        </label>
                        <input
                          type="text"
                          value={numRangeText}
                          onChange={(e) => setNumRangeText(e.target.value)}
                          placeholder="All pages"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Color
                        </label>
                        <input
                          type="color"
                          value={numColorHex}
                          onChange={(e) => setNumColorHex(e.target.value)}
                          className="h-9 w-12 rounded cursor-pointer"
                        />
                      </div>
                      <label className="sm:col-span-3 inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={numSkipFirst}
                          onChange={(e) => setNumSkipFirst(e.target.checked)}
                        />
                        Skip cover / first page
                      </label>
                    </div>

                    <div className="mx-auto text-center">
                      <div className="relative w-32 h-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white p-2 shadow-xs">
                        <div className="space-y-1.5 opacity-30 mt-3">
                          <div className="h-1.5 bg-slate-400 rounded w-3/4" />
                          <div className="h-1.5 bg-slate-300 rounded w-full" />
                          <div className="h-1.5 bg-slate-300 rounded w-5/6" />
                        </div>
                        <span
                          style={{ color: numColorHex }}
                          className={`absolute font-bold text-[10px] ${
                            numPosition === "top-left"
                              ? "top-2 left-2"
                              : numPosition === "top-center"
                                ? "top-2 left-1/2 -translate-x-1/2"
                                : numPosition === "top-right"
                                  ? "top-2 right-2"
                                  : numPosition === "bottom-left"
                                    ? "bottom-2 left-2"
                                    : numPosition === "bottom-right"
                                      ? "bottom-2 right-2"
                                      : "bottom-2 left-1/2 -translate-x-1/2"
                          }`}
                        >
                          {numFormat === "number"
                            ? String(numStart)
                            : numFormat === "slash"
                              ? `${numStart} / 10`
                              : `Page ${numStart} of 10`}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {tool.slug === "add-watermark" && (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_150px] gap-4 items-center text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Watermark Text
                        </label>
                        <input
                          type="text"
                          value={watermarkText}
                          onChange={(e) => setWatermarkText(e.target.value)}
                          placeholder="CONFIDENTIAL"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="flex-1 font-bold text-slate-600 dark:text-slate-300">
                          Opacity ({Math.round(watermarkOpacity * 100)}%)
                          <input
                            type="range"
                            min={0.1}
                            max={0.9}
                            step={0.05}
                            value={watermarkOpacity}
                            onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                            className="w-full mt-1"
                          />
                        </label>
                        <label className="font-bold text-slate-600 dark:text-slate-300">
                          Color
                          <input
                            type="color"
                            value={watermarkColor}
                            onChange={(e) => setWatermarkColor(e.target.value)}
                            className="block mt-1 h-8 w-10 rounded cursor-pointer"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="font-bold text-slate-600 dark:text-slate-300">
                          Angle (°)
                          <input
                            type="number"
                            value={watermarkAngle}
                            onChange={(e) => setWatermarkAngle(Number(e.target.value) || 0)}
                            className="ml-2 w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                          />
                        </label>
                        <label className="font-bold text-slate-600 dark:text-slate-300">
                          Font Size
                          <input
                            type="number"
                            min={12}
                            max={120}
                            value={watermarkFontSize}
                            onChange={(e) =>
                              setWatermarkFontSize(Math.max(12, Math.min(120, Number(e.target.value) || 44)))
                            }
                            className="ml-2 w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={watermarkTiled}
                            onChange={(e) => setWatermarkTiled(e.target.checked)}
                          />
                          Repeat in tiled grid
                        </label>
                        <input
                          type="text"
                          value={watermarkRangeText}
                          onChange={(e) => setWatermarkRangeText(e.target.value)}
                          placeholder="Pages (blank = all)"
                          className="w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1"
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold cursor-pointer hover:border-blue-500">
                          Optional Image/Logo Watermark
                          <input
                            type="file"
                            accept="image/png,image/jpeg"
                            className="hidden"
                            onChange={(e) => {
                              const img = e.target.files?.[0];
                              if (!img) return;
                              const reader = new FileReader();
                              reader.onload = () =>
                                setWatermarkLogoDataUrl(String(reader.result || ""));
                              reader.readAsDataURL(img);
                            }}
                          />
                        </label>
                        {watermarkLogoDataUrl && (
                          <button
                            type="button"
                            onClick={() => setWatermarkLogoDataUrl("")}
                            className="text-red-600 font-semibold cursor-pointer"
                          >
                            Remove Logo
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mx-auto text-center">
                      <div className="relative w-32 h-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white overflow-hidden flex items-center justify-center shadow-xs">
                        {watermarkLogoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={watermarkLogoDataUrl}
                            alt="Watermark preview"
                            style={{
                              opacity: watermarkOpacity,
                              transform: `rotate(${-watermarkAngle}deg)`,
                            }}
                            className="max-w-[75%] max-h-[75%] object-contain"
                          />
                        ) : (
                          <span
                            style={{
                              color: watermarkColor,
                              opacity: watermarkOpacity,
                              transform: `rotate(${-watermarkAngle}deg)`,
                            }}
                            className="font-black text-xs tracking-wider select-none"
                          >
                            {watermarkText || "WATERMARK"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {tool.slug === "protect-pdf" && (() => {
                  const pwStrength = getPasswordStrength(protectUserPw);
                  return (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Open Password (Required)
                        </label>
                        <div className="relative">
                          <input
                            type={showProtectUserPw ? "text" : "password"}
                            value={protectUserPw}
                            onChange={(e) => setProtectUserPw(e.target.value)}
                            placeholder="Enter strong password"
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3 pr-10 py-2 text-sm text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowProtectUserPw((v) => !v)}
                            aria-label={showProtectUserPw ? "Hide password" : "Show password"}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                          >
                            {showProtectUserPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {protectUserPw && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                              <div
                                className={`h-full rounded-full transition-all ${pwStrength.color}`}
                                style={{ width: `${pwStrength.pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                              {pwStrength.label}
                            </span>
                          </div>
                        )}
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          Asked before anyone can open or view this PDF.
                        </p>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Owner Permissions Password (Optional)
                        </label>
                        <div className="relative">
                          <input
                            type={showProtectOwnerPw ? "text" : "password"}
                            value={protectOwnerPw}
                            onChange={(e) => setProtectOwnerPw(e.target.value)}
                            placeholder="Leave blank to derive automatically"
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3 pr-10 py-2 text-sm text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowProtectOwnerPw((v) => !v)}
                            aria-label={showProtectOwnerPw ? "Hide owner password" : "Show owner password"}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                          >
                            {showProtectOwnerPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          Locks changing print, copy, or edit permissions below.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4 pt-1">
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowPrint}
                          onChange={(e) => setAllowPrint(e.target.checked)}
                        />
                        Allow Printing
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowCopy}
                          onChange={(e) => setAllowCopy(e.target.checked)}
                        />
                        Allow Copying Text
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowModify}
                          onChange={(e) => setAllowModify(e.target.checked)}
                        />
                        Allow Editing Pages
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowAnnotate}
                          onChange={(e) => setAllowAnnotate(e.target.checked)}
                        />
                        Allow Annotating &amp; Forms
                      </label>
                    </div>
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      Encrypted locally using QPDF WASM AES-256 (with automatic RC4 128-bit fallback if WebAssembly is restricted).
                    </p>
                  </div>
                  );
                })()}

                {tool.slug === "unlock-pdf" && (
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Document Password
                      </label>
                      <div className="relative w-full sm:w-80">
                        <input
                          type={showUnlockPw ? "text" : "password"}
                          value={unlockPw}
                          onChange={(e) => setUnlockPw(e.target.value)}
                          placeholder="Enter valid PDF password"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3 pr-10 py-2 text-sm text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowUnlockPw((v) => !v)}
                          aria-label={showUnlockPw ? "Hide password" : "Show password"}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {showUnlockPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 p-3 text-amber-900 dark:text-amber-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={unlockAuthorized}
                        onChange={(e) => setUnlockAuthorized(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        I confirm that I am the owner of this PDF or have legal
                        authorization to remove its password protection.
                      </span>
                    </label>
                  </div>
                )}

                {(tool.slug === "ocr-pdf" || tool.slug === "image-to-text") && (
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <label className="font-bold text-slate-700 dark:text-slate-200">
                        Document Language:
                      </label>
                      <select
                        value={ocrLang}
                        onChange={(e) => setOcrLang(e.target.value)}
                        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                      >
                        {OCR_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ocrEnhance}
                        onChange={(e) => setOcrEnhance(e.target.checked)}
                      />
                      Auto-enhance faint scan contrast
                    </label>
                  </div>
                )}

                {(tool.slug === "ai-pdf-summarizer" || tool.slug === "pdf-to-notes") && (
                  <div className="space-y-3 text-xs">
                    {tool.slug === "ai-pdf-summarizer" && (
                      <div className="flex flex-wrap gap-2">
                        {(["concise", "detailed", "bullets"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setSummaryMode(m)}
                            className={`rounded-xl border px-3.5 py-2 font-semibold capitalize cursor-pointer ${
                              summaryMode === m
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {m} Summary
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAiEngine("local")}
                        className={`rounded-xl border px-3 py-1.5 font-semibold cursor-pointer ${
                          aiEngine === "local"
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        Local Offline NLP Engine
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiEngine("cloud")}
                        className={`rounded-xl border px-3 py-1.5 font-semibold cursor-pointer ${
                          aiEngine === "cloud"
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        Cloud AI LLM Mode
                      </button>
                    </div>
                    {aiEngine === "cloud" && (
                      <div className="space-y-2.5">
                        <input
                          type="password"
                          value={byokApiKey}
                          onChange={(e) => setByokApiKey(e.target.value)}
                          placeholder="Optional: Paste Gemini or OpenAI key for this session (not saved)"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                        />
                        <label className="flex items-start gap-2 rounded-xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50/60 dark:bg-cyan-950/30 p-2.5 text-slate-700 dark:text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={aiCloudConsent}
                            onChange={(e) => setAiCloudConsent(e.target.checked)}
                            className="mt-0.5"
                          />
                          <span>
                            I explicitly consent to sending extracted text chunks to the Cloud AI endpoint (<code>/api/ai/process</code>) for LLM processing.
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {tool.slug === "pdf-translator" && (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 p-3 text-slate-700 dark:text-slate-200">
                      <span className="font-bold text-slate-900 dark:text-white">
                        Translation Engine Status:{" "}
                      </span>
                      {hasChromeTranslator ? (
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                          Chrome On-Device AI Translator detected (runs locally).
                        </span>
                      ) : serverAiReady ? (
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                          Server Cloud AI translation active.
                        </span>
                      ) : (
                        <span>
                          Your current browser does not expose Chrome&apos;s on-device Translator API and no server LLM key is enabled. Paste your own temporary{" "}
                          <strong>Gemini or OpenAI API key</strong> below (never stored on our servers) to translate directly into editable Word &amp; Text.
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Source Language
                        </label>
                        <select
                          value={translateSourceLang}
                          onChange={(e) => setTranslateSourceLang(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        >
                          <option value="auto">Auto-detect</option>
                          {TRANSLATE_LANGUAGES.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Target Language
                        </label>
                        <select
                          value={targetLang}
                          onChange={(e) => setTargetLang(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        >
                          {TRANSLATE_LANGUAGES.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Session AI Key (Gemini / OpenAI)
                        </label>
                        <input
                          type="password"
                          value={byokApiKey}
                          onChange={(e) => setByokApiKey(e.target.value)}
                          placeholder="Paste Gemini AIza... or OpenAI sk-... key"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-2 rounded-xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50/60 dark:bg-cyan-950/30 p-2.5 text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aiCloudConsent}
                        onChange={(e) => setAiCloudConsent(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        {hasChromeTranslator
                          ? "I explicitly consent to sending extracted text to Cloud AI (/api/ai/process) as a fallback if my browser's on-device Translator does not support this language pair."
                          : "I explicitly consent to sending extracted document text to Cloud AI (/api/ai/process) for translation."}
                      </span>
                    </label>
                  </div>
                )}

                {(tool.slug === "merge-pdf" || tool.slug === "batch-compress-pdf") &&
                  queue.length < 2 && (
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
                      Add at least 1 more PDF file using &ldquo;Add More Files&rdquo; above.
                    </p>
                  )}
              </div>
            )}

            {/* Progress Bar */}
            {converting && (
              <div
                ref={progressRef}
                className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 p-4 sm:p-5 space-y-2.5 scroll-mt-24"
              >
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-200">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                    <span className="truncate">{statusText || tWork("processing")}</span>
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span>{progress}%</span>
                    <button
                      type="button"
                      onClick={handleCancelConversion}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300 space-y-2.5">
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
                      {tWork("enableProDemo")}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDailyQuota();
                        setError("");
                      }}
                      className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {tWork("resetQuota")}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Result Card */}
            {result ? (
              <div
                ref={resultRef}
                className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 p-5 sm:p-6 space-y-5 scroll-mt-24"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {tWork("readyToDownload")}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      {result.summary}
                    </p>
                  </div>
                </div>

                {(tool.slug === "compress-pdf" || tool.slug === "batch-compress-pdf") &&
                  totalQueueBytes > 0 &&
                  result.primaryBlob.size >= totalQueueBytes * 0.95 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                      <span>
                        <strong>Tip:</strong> This PDF is already very compact (mostly vector text/fonts). For larger savings on scanned PDFs, try <strong>Extreme</strong> or <strong>Target File Size</strong>.
                      </span>
                      {compressLevel !== "extreme" && (
                        <button
                          type="button"
                          onClick={() => {
                            setCompressLevel("extreme");
                            handleRerunWithSettings();
                          }}
                          className="rounded-full bg-amber-600 px-3 py-1 font-bold text-white hover:bg-amber-700 cursor-pointer shrink-0"
                        >
                          Try Extreme Mode
                        </button>
                      )}
                    </div>
                  )}

                <div
                  className={`grid grid-cols-1 gap-3 ${
                    result.stats.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"
                  }`}
                >
                  {result.stats.map((st) => (
                    <div
                      key={st.label}
                      className="rounded-xl border border-emerald-200/70 dark:border-emerald-900 bg-white dark:bg-slate-900 px-4 py-3"
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {st.label}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                        {st.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownload(result.primaryBlob, result.primaryFilename)}
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    {tWork("downloadBtn", { filename: result.primaryFilename })}
                  </button>

                  {result.textPreview && (
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      {copiedText ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          {tWork("copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          {tWork("copyText")}
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleRerunWithSettings}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-300 dark:border-blue-800 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    Change Settings &amp; Re-run
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {tWork("processAnother")}
                  </button>
                </div>

                {/* Next Logical Workflow Suggestions (1-click file handoff when compatible) */}
                <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-900 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    Next workflow:
                  </span>
                  {tool.relatedSlugs.slice(0, 4).map((relSlug) => {
                    const relTool = getToolBySlug(relSlug);
                    const label =
                      relTool?.shortName ??
                      relSlug
                        .split("-")
                        .map((w) => (w === "pdf" || w === "jpg" || w === "png" || w === "heic" || w === "ocr" ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
                        .join(" ");
                    const dummyFile = new File([], result.primaryFilename, {
                      type: result.primaryBlob.type || "application/pdf",
                    });
                    const canHandoff = Boolean(relTool && fileMatchesTool(dummyFile, relTool));
                    if (canHandoff) {
                      return (
                        <button
                          key={relSlug}
                          type="button"
                          onClick={() => handleWorkflowHandoff(relSlug)}
                          title={`Continue with ${result.primaryFilename} in ${label}`}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300 hover:border-blue-500 hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          Continue → {label}
                        </button>
                      );
                    }
                    return (
                      <Link
                        key={relSlug}
                        href={`/${relSlug}`}
                        className="rounded-full border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300 hover:border-blue-400 hover:text-blue-600 transition-colors"
                      >
                        {label}
                      </Link>
                    );
                  })}
                </div>

                {result.items && result.items.length >= 1 && (
                  <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-900">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      {tWork("generatedOutputs", { count: result.items.length })}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {result.items.map((item) => (
                        <div
                          key={item.name}
                          className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 gap-2.5"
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
                            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                              {item.name}
                            </p>
                            {item.meta && (
                              <p className="text-[11px] text-slate-500">{item.meta}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownload(item.blob, item.name)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {tWork("downloadSingle")}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.tablePreview && result.tablePreview.length > 0 && (
                  <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-900 space-y-3">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Detected Spreadsheet / Table Preview
                    </span>
                    {result.tablePreview.slice(0, 3).map((sheet, sIdx) => (
                      <div
                        key={`${sheet.title}-${sIdx}`}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden"
                      >
                        <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                          {sheet.title} ({sheet.rows.length} rows previewed)
                        </div>
                        <div className="max-h-64 overflow-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <tbody>
                              {sheet.rows.slice(0, 30).map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={
                                    rIdx === 0
                                      ? "bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-slate-900 dark:text-white"
                                      : "border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200"
                                  }
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="px-2.5 py-1.5 border-r border-slate-100 dark:border-slate-800 last:border-r-0 whitespace-nowrap"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {result.textPreview && (
                  <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-900">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      {tWork("outputPreview")}
                    </span>
                    <pre
                      dir={RTL_SCRIPT_REGEX.test(result.textPreview) ? "rtl" : "ltr"}
                      className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-100"
                    >
                      {result.textPreview}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              tool.slug !== "chat-with-pdf" && (
                <div className="sticky bottom-3 z-20 sm:static flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={converting || queue.length < tool.minFiles}
                    onClick={handleConvert}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    {converting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {tWork("runAction", { name: translatedTool.name })}
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* Privacy Notice Footer inside Workspace */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            {tool.processingMode === "hybrid-ai" ? (
              <ShieldCheck className="w-4 h-4 text-cyan-600 shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            {translatedTool.privacyNote}
          </span>
          <Link
            href="/privacy-policy"
            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
          >
            {tWork("privacyDetails")} →
          </Link>
        </div>
      </div>
    </div>
  );
}
