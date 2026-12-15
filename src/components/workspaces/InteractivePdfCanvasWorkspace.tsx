"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  Eraser,
  EyeOff,
  Highlighter,
  ImagePlus,
  Loader2,
  PenTool,
  Square,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import type { PdfOverlayAnnotation } from "@/lib/pdf-engine/edit-bake";
import { loadPdfJsDocument } from "@/lib/pdf-engine/pdfjs-loader";
import type { ToolSlug } from "@/lib/tools";

type EditorToolMode =
  | "text"
  | "highlight"
  | "draw"
  | "rect"
  | "circle"
  | "whiteout"
  | "image"
  | "signature"
  | "redact";

function defaultModeForSlug(slug: ToolSlug): EditorToolMode {
  switch (slug) {
    case "add-images-to-pdf":
      return "image";
    case "highlight-pdf":
      return "highlight";
    case "draw-on-pdf":
    case "annotate-pdf":
      return "draw";
    case "sign-pdf":
      return "signature";
    case "redact-pdf":
      return "redact";
    default:
      return "text";
  }
}

interface InteractivePdfCanvasWorkspaceProps {
  slug: ToolSlug;
  file: File;
  onAnnotationsChange: (annotations: PdfOverlayAnnotation[]) => void;
}

export function InteractivePdfCanvasWorkspace({
  slug,
  file,
  onAnnotationsChange,
}: InteractivePdfCanvasWorkspaceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  const [modeOverride, setModeOverride] = useState<{
    slug: ToolSlug;
    mode: EditorToolMode;
  } | null>(null);
  const mode =
    modeOverride && modeOverride.slug === slug
      ? modeOverride.mode
      : defaultModeForSlug(slug);
  const setMode = useCallback(
    (next: EditorToolMode) => setModeOverride({ slug, mode: next }),
    [slug]
  );
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [rendering, setRendering] = useState(false);

  const [annotations, setAnnotations] = useState<PdfOverlayAnnotation[]>([]);
  const [textInput, setTextInput] = useState("Sample Text");
  const [fontSize, setFontSize] = useState(14);
  const [boldText, setBoldText] = useState(false);
  const [colorHex, setColorHex] = useState(
    slug === "highlight-pdf"
      ? "#fde047"
      : slug === "redact-pdf"
        ? "#000000"
        : "#1d4ed8"
  );
  const [strokeWidth, setStrokeWidth] = useState(2.5);

  // Uploaded image / signature DataURL ready to place
  const [pendingImageDataUrl, setPendingImageDataUrl] = useState<string | null>(null);
  const [sigTab, setSigTab] = useState<"draw" | "type" | "upload">("draw");
  const [typedSignature, setTypedSignature] = useState("Alex Morgan");
  const [sigDrawing, setSigDrawing] = useState(false);

  // Active drag state on stage
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [activeStroke, setActiveStroke] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    onAnnotationsChange(annotations);
  }, [annotations, onAnnotationsChange]);

  // Render PDF background page
  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      setRendering(true);
      try {
        const buf = await file.arrayBuffer();
        const pdf = await loadPdfJsDocument(buf);
        if (cancelled) {
          await pdf.destroy();
          return;
        }
        setTotalPages(pdf.numPages);
        const safePage = Math.max(1, Math.min(pdf.numPages, pageNumber));
        if (safePage !== pageNumber) setPageNumber(safePage);

        const page = await pdf.getPage(safePage);
        const vp = page.getViewport({ scale: 1.5 });
        const canvas = bgCanvasRef.current;
        if (canvas) {
          canvas.width = Math.max(1, Math.floor(vp.width));
          canvas.height = Math.max(1, Math.floor(vp.height));
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({
              canvas,
              canvasContext: ctx,
              viewport: vp,
              background: "rgb(255,255,255)",
            }).promise;
          }
        }
        await pdf.destroy();
      } catch {
        // Handled by parent file validation
      } finally {
        if (!cancelled) setRendering(false);
      }
    }
    void renderPage();
    return () => {
      cancelled = true;
    };
  }, [file, pageNumber]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 0.1, y: 0.1 };
    }
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getNormalizedPoint(e);

    if (mode === "text") {
      const content = textInput.trim();
      if (!content) return;
      setAnnotations((prev) => [
        ...prev,
        {
          id: `txt-${Date.now()}`,
          type: "text",
          pageNumber,
          x: pt.x,
          y: pt.y,
          text: content,
          fontSize,
          colorHex,
          bold: boldText,
        },
      ]);
      return;
    }

    if ((mode === "image" || mode === "signature") && pendingImageDataUrl) {
      const boxW = mode === "signature" ? 0.26 : 0.25;
      const boxH = mode === "signature" ? 0.09 : 0.16;
      setAnnotations((prev) => [
        ...prev,
        {
          id: `${mode}-${Date.now()}`,
          type: mode,
          pageNumber,
          x: Math.max(0, Math.min(1 - boxW, pt.x - boxW / 2)),
          y: Math.max(0, Math.min(1 - boxH, pt.y - boxH / 2)),
          width: boxW,
          height: boxH,
          dataUrl: pendingImageDataUrl,
        },
      ]);
      return;
    }

    if (mode === "draw") {
      e.currentTarget.setPointerCapture(e.pointerId);
      setActiveStroke([pt]);
      return;
    }

    if (
      mode === "highlight" ||
      mode === "rect" ||
      mode === "circle" ||
      mode === "whiteout" ||
      mode === "redact"
    ) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragStart(pt);
      setDragCurrent(pt);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getNormalizedPoint(e);
    if (mode === "draw" && activeStroke.length > 0) {
      setActiveStroke((prev) => [...prev, pt]);
      return;
    }
    if (dragStart) {
      setDragCurrent(pt);
    }
  };

  const handleStagePointerUp = () => {
    if (mode === "draw" && activeStroke.length >= 2) {
      setAnnotations((prev) => [
        ...prev,
        {
          id: `draw-${Date.now()}`,
          type: "draw",
          pageNumber,
          points: activeStroke,
          colorHex,
          strokeWidth,
        },
      ]);
      setActiveStroke([]);
      return;
    }
    setActiveStroke([]);

    if (dragStart && dragCurrent) {
      const x = Math.min(dragStart.x, dragCurrent.x);
      const y = Math.min(dragStart.y, dragCurrent.y);
      const width = Math.abs(dragCurrent.x - dragStart.x);
      const height = Math.abs(dragCurrent.y - dragStart.y);
      if (width > 0.012 && height > 0.01) {
        if (
          mode === "highlight" ||
          mode === "rect" ||
          mode === "whiteout" ||
          mode === "redact"
        ) {
          setAnnotations((prev) => [
            ...prev,
            {
              id: `${mode}-${Date.now()}`,
              type: mode,
              pageNumber,
              x,
              y,
              width,
              height,
              colorHex:
                mode === "whiteout"
                  ? "#ffffff"
                  : mode === "redact"
                    ? "#000000"
                    : colorHex,
              opacity: mode === "highlight" ? 0.35 : 1,
            },
          ]);
        } else if (mode === "circle") {
          setAnnotations((prev) => [
            ...prev,
            {
              id: `circle-${Date.now()}`,
              type: "circle",
              pageNumber,
              x,
              y,
              width,
              height,
              colorHex,
            },
          ]);
        }
      }
    }
    setDragStart(null);
    setDragCurrent(null);
  };

  const handleImageFileSelected = (incoming: File | undefined) => {
    if (!incoming) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPendingImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(incoming);
  };

  // Signature drawing pad helpers
  const startSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    );
    setSigDrawing(true);
  };

  const moveSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!sigDrawing) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    );
    ctx.stroke();
  };

  const endSigDraw = () => {
    if (!sigDrawing) return;
    setSigDrawing(false);
    const canvas = sigCanvasRef.current;
    if (canvas) {
      setPendingImageDataUrl(canvas.toDataURL("image/png"));
    }
  };

  const generateTypedSignaturePng = (name: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 140;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0f172a";
    ctx.font = 'italic 52px "Georgia", "Times New Roman", serif';
    ctx.textBaseline = "middle";
    ctx.fillText(name.trim() || "Signature", 24, 65);
    ctx.font = "13px sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText(`Signed electronically · ${new Date().toISOString().slice(0, 10)}`, 24, 118);
    setPendingImageDataUrl(canvas.toDataURL("image/png"));
  };

  const pageAnnotations = annotations.filter((a) => a.pageNumber === pageNumber);

  const availableTools: {
    id: EditorToolMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] =
    slug === "sign-pdf"
      ? [{ id: "signature", label: "Signature", icon: PenTool }]
      : slug === "redact-pdf"
        ? [{ id: "redact", label: "Redact Box", icon: EyeOff }]
        : slug === "highlight-pdf"
          ? [{ id: "highlight", label: "Highlight", icon: Highlighter }]
          : slug === "draw-on-pdf"
            ? [{ id: "draw", label: "Pen", icon: PenTool }]
            : slug === "add-text-to-pdf"
              ? [{ id: "text", label: "Text", icon: Type }]
              : slug === "add-images-to-pdf"
                ? [{ id: "image", label: "Image", icon: ImagePlus }]
                : [
                    { id: "text", label: "Text", icon: Type },
                    { id: "highlight", label: "Highlight", icon: Highlighter },
                    { id: "draw", label: "Draw", icon: PenTool },
                    { id: "rect", label: "Rect", icon: Square },
                    { id: "circle", label: "Circle", icon: Circle },
                    { id: "whiteout", label: "Whiteout", icon: Eraser },
                    { id: "image", label: "Image", icon: ImagePlus },
                  ];

  return (
    <div className="space-y-4">
      <input
        ref={imgInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        onChange={(e) => handleImageFileSelected(e.target.files?.[0])}
        className="hidden"
      />

      {slug === "redact-pdf" && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
          <strong>Irreversible Redaction:</strong> Drag black boxes over sensitive text.
          Redacted pages are permanently rasterized at 216 DPI so hidden text cannot be copied or recovered.
        </div>
      )}

      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {availableTools.map((t) => {
            const Icon = t.icon;
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={annotations.length === 0}
            onClick={() => setAnnotations((prev) => prev.slice(0, -1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            disabled={pageAnnotations.length === 0}
            onClick={() =>
              setAnnotations((prev) =>
                prev.filter((a) => a.pageNumber !== pageNumber)
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Page
          </button>
        </div>
      </div>

      {/* Mode-specific Controls */}
      {mode === "text" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Text to place on click..."
            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white"
          />
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
            Size
            <input
              type="number"
              min={8}
              max={48}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value) || 14)}
              className="w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-slate-900 dark:text-white"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={boldText}
              onChange={(e) => setBoldText(e.target.checked)}
            />
            Bold
          </label>
          <input
            type="color"
            value={colorHex}
            onChange={(e) => setColorHex(e.target.value)}
            aria-label="Text color"
            className="h-7 w-9 rounded cursor-pointer"
          />
          <span className="text-slate-500">Click anywhere on the page below to place.</span>
        </div>
      )}

      {(mode === "highlight" || mode === "draw" || mode === "rect" || mode === "circle") && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Color:</span>
          {["#fde047", "#86efac", "#f9a8d4", "#1d4ed8", "#dc2626", "#0f172a"].map(
            (c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColorHex(c)}
                style={{ backgroundColor: c }}
                className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                  colorHex === c ? "border-blue-600 scale-110" : "border-slate-300"
                }`}
                aria-label={`Color ${c}`}
              />
            )
          )}
          {mode === "draw" && (
            <label className="inline-flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300 ml-2">
              Stroke
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
              />
            </label>
          )}
          <span className="text-slate-500">Drag across the page below to apply.</span>
        </div>
      )}

      {mode === "image" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
          <button
            type="button"
            onClick={() => imgInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            {pendingImageDataUrl ? "Change Overlay Image" : "Select PNG / JPG Image"}
          </button>
          <span className="text-slate-600 dark:text-slate-300">
            {pendingImageDataUrl
              ? "Image loaded! Click anywhere on the PDF page below to stamp it."
              : "Upload a PNG logo or JPG photo, then click on the page to place it."}
          </span>
        </div>
      )}

      {mode === "signature" && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(["draw", "type", "upload"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSigTab(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                    sigTab === tab
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {tab === "draw"
                    ? "Draw Signature"
                    : tab === "type"
                      ? "Type Signature"
                      : "Upload Signature"}
                </button>
              ))}
            </div>
            {pendingImageDataUrl && (
              <span className="text-xs font-semibold text-emerald-600">
                Signature ready — click on the PDF page below to place it!
              </span>
            )}
          </div>

          {sigTab === "draw" && (
            <div className="space-y-2">
              <canvas
                ref={sigCanvasRef}
                width={520}
                height={140}
                onPointerDown={startSigDraw}
                onPointerMove={moveSigDraw}
                onPointerUp={endSigDraw}
                className="w-full max-w-md h-32 rounded-xl border border-slate-300 bg-white touch-none cursor-crosshair"
              />
              <button
                type="button"
                onClick={() => {
                  const ctx = sigCanvasRef.current?.getContext("2d");
                  if (ctx && sigCanvasRef.current) {
                    ctx.clearRect(
                      0,
                      0,
                      sigCanvasRef.current.width,
                      sigCanvasRef.current.height
                    );
                  }
                  setPendingImageDataUrl(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
              >
                Clear Signature Pad
              </button>
            </div>
          )}

          {sigTab === "type" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={typedSignature}
                onChange={(e) => setTypedSignature(e.target.value)}
                placeholder="Your full name"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => generateTypedSignaturePng(typedSignature)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Create Typed Signature
              </button>
            </div>
          )}

          {sigTab === "upload" && (
            <button
              type="button"
              onClick={() => imgInputRef.current?.click()}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Upload Transparent PNG / JPG Signature
            </button>
          )}
        </div>
      )}

      {/* Page Navigation */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
        <span>
          Page {pageNumber} of {totalPages} · {annotations.length} total edit(s) queued
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={pageNumber >= totalPages}
            onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive PDF Page Stage */}
      <div className="overflow-auto rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-200/70 dark:bg-slate-950 p-3 flex justify-center">
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          className="relative inline-block shadow-lg select-none touch-none cursor-crosshair bg-white"
        >
          {rendering && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          )}

          <canvas ref={bgCanvasRef} className="block max-w-full h-auto" />

          {/* Live Overlay Preview Layer */}
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {pageAnnotations.map((ann) => {
              if (ann.type === "highlight" || ann.type === "rect" || ann.type === "whiteout" || ann.type === "redact") {
                return (
                  <rect
                    key={ann.id}
                    x={ann.x * 1000}
                    y={ann.y * 1000}
                    width={ann.width * 1000}
                    height={ann.height * 1000}
                    fill={
                      ann.type === "rect"
                        ? "none"
                        : ann.colorHex
                    }
                    fillOpacity={ann.type === "highlight" ? 0.35 : 1}
                    stroke={ann.type === "rect" ? ann.colorHex : "none"}
                    strokeWidth={ann.type === "rect" ? 3 : 0}
                  />
                );
              }
              if (ann.type === "circle") {
                return (
                  <ellipse
                    key={ann.id}
                    cx={(ann.x + ann.width / 2) * 1000}
                    cy={(ann.y + ann.height / 2) * 1000}
                    rx={(ann.width * 1000) / 2}
                    ry={(ann.height * 1000) / 2}
                    fill="none"
                    stroke={ann.colorHex}
                    strokeWidth={3}
                  />
                );
              }
              if (ann.type === "draw" && ann.points.length >= 2) {
                const pts = ann.points
                  .map((p) => `${p.x * 1000},${p.y * 1000}`)
                  .join(" ");
                return (
                  <polyline
                    key={ann.id}
                    points={pts}
                    fill="none"
                    stroke={ann.colorHex}
                    strokeWidth={ann.strokeWidth * 1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              }
              return null;
            })}

            {activeStroke.length >= 2 && (
              <polyline
                points={activeStroke.map((p) => `${p.x * 1000},${p.y * 1000}`).join(" ")}
                fill="none"
                stroke={colorHex}
                strokeWidth={strokeWidth * 1.4}
                strokeLinecap="round"
              />
            )}

            {dragStart && dragCurrent && (
              <rect
                x={Math.min(dragStart.x, dragCurrent.x) * 1000}
                y={Math.min(dragStart.y, dragCurrent.y) * 1000}
                width={Math.abs(dragCurrent.x - dragStart.x) * 1000}
                height={Math.abs(dragCurrent.y - dragStart.y) * 1000}
                fill={mode === "redact" ? "#000000" : colorHex}
                fillOpacity={mode === "redact" ? 0.75 : 0.25}
                stroke={colorHex}
                strokeWidth={2}
              />
            )}
          </svg>

          {/* HTML Positioned Text & Image Previews */}
          {pageAnnotations.map((ann) => {
            if (ann.type === "text") {
              return (
                <div
                  key={ann.id}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    color: ann.colorHex,
                    fontSize: `${ann.fontSize}px`,
                    fontWeight: ann.bold ? 700 : 400,
                  }}
                  className="pointer-events-none absolute leading-none whitespace-nowrap"
                >
                  {ann.text}
                </div>
              );
            }
            if (ann.type === "image" || ann.type === "signature") {
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={ann.id}
                  src={ann.dataUrl}
                  alt={ann.type}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    width: `${ann.width * 100}%`,
                    height: `${ann.height * 100}%`,
                  }}
                  className="pointer-events-none absolute object-contain"
                />
              );
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
}
