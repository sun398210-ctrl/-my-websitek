"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type * as PdfJsType from "pdfjs-dist";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eraser,
  EyeOff,
  Highlighter,
  ImagePlus,
  Loader2,
  MessageSquarePlus,
  MousePointer,
  PenTool,
  Redo2,
  Search,
  Square,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { PdfOverlayAnnotation } from "@/lib/pdf-engine/edit-bake";
import { loadPdfJsDocument } from "@/lib/pdf-engine/pdfjs-loader";
import type { ToolSlug } from "@/lib/tools";

type EditorToolMode =
  | "select"
  | "text"
  | "note"
  | "highlight"
  | "draw"
  | "arrow"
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
  const pdfDocRef = useRef<PdfJsType.PDFDocumentProxy | null>(null);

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
  const [loadedDocSeq, setLoadedDocSeq] = useState(0);
  const [zoom, setZoom] = useState(1.25);
  const [rendering, setRendering] = useState(false);

  const [annotations, setAnnotations] = useState<PdfOverlayAnnotation[]>([]);
  const [redoStack, setRedoStack] = useState<PdfOverlayAnnotation[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [textInput, setTextInput] = useState("Sample Text");
  const [fontSize, setFontSize] = useState(14);
  const [boldText, setBoldText] = useState(false);
  const [italicText, setItalicText] = useState(false);
  const [colorHex, setColorHex] = useState(
    slug === "highlight-pdf"
      ? "#fde047"
      : slug === "redact-pdf"
        ? "#000000"
        : "#1d4ed8"
  );
  const [strokeWidth, setStrokeWidth] = useState(2.5);

  // Uploaded image / signature DataURL + natural aspect ratio
  const [pendingImage, setPendingImage] = useState<{
    dataUrl: string;
    aspect: number;
  } | null>(null);
  const [sigTab, setSigTab] = useState<"draw" | "type" | "upload">("draw");
  const [typedSignature, setTypedSignature] = useState("Alex Morgan");
  const [sigFontStyle, setSigFontStyle] = useState<"cursive" | "serif" | "sans">("cursive");
  const [sigColor, setSigColor] = useState("#0f172a");
  const [sigIncludeDate, setSigIncludeDate] = useState(true);
  const [sigDrawing, setSigDrawing] = useState(false);

  // Search-to-redact helper
  const [redactSearchQuery, setRedactSearchQuery] = useState("");
  const [redactSearchMsg, setRedactSearchMsg] = useState("");

  // Active interaction state on stage
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [activeStroke, setActiveStroke] = useState<{ x: number; y: number }[]>([]);
  const [movingObj, setMovingObj] = useState<{
    id: string;
    action: "move" | "resize";
    startPt: { x: number; y: number };
    origAnn: PdfOverlayAnnotation;
  } | null>(null);

  const commitAnnotations = useCallback(
    (updater: (prev: PdfOverlayAnnotation[]) => PdfOverlayAnnotation[]) => {
      setAnnotations((prev) => {
        const next = updater(prev);
        setRedoStack([]);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    setAnnotations((prev) => {
      if (prev.length === 0) return prev;
      setRedoStack((r) => [prev, ...r]);
      return prev.slice(0, -1);
    });
    setSelectedId(null);
  };

  const handleRedo = () => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const [restored, ...rest] = r;
      setAnnotations(restored);
      return rest;
    });
  };

  useEffect(() => {
    onAnnotationsChange(annotations);
  }, [annotations, onAnnotationsChange]);

  // Keyboard shortcuts: Ctrl/Cmd+Z undo, Ctrl/Cmd+Y or Shift+Ctrl+Z redo, Delete/Backspace removes selected item
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          setRedoStack((r) => {
            if (r.length === 0) return r;
            const [restored, ...rest] = r;
            setAnnotations(restored);
            return rest;
          });
        } else {
          setAnnotations((prev) => {
            if (prev.length === 0) return prev;
            setRedoStack((r) => [prev, ...r]);
            return prev.slice(0, -1);
          });
          setSelectedId(null);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        setRedoStack((r) => {
          if (r.length === 0) return r;
          const [restored, ...rest] = r;
          setAnnotations(restored);
          return rest;
        });
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        commitAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
        setSelectedId(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, commitAnnotations]);

  // Load PDF document once per file change
  useEffect(() => {
    let cancelled = false;
    async function openPdf() {
      setRendering(true);
      if (pdfDocRef.current) {
        await pdfDocRef.current.destroy().catch(() => {});
        pdfDocRef.current = null;
      }
      try {
        const buf = await file.arrayBuffer();
        const pdf = await loadPdfJsDocument(buf);
        if (cancelled) {
          await pdf.destroy();
          return;
        }
        pdfDocRef.current = pdf;
        setTotalPages(pdf.numPages);
        setPageNumber(1);
        setSelectedId(null);
        setLoadedDocSeq((s) => s + 1);
      } catch {
        // Parent handles corrupt file messaging
      } finally {
        if (!cancelled) setRendering(false);
      }
    }
    void openPdf();
    return () => {
      cancelled = true;
      if (pdfDocRef.current) {
        void pdfDocRef.current.destroy().catch(() => {});
        pdfDocRef.current = null;
      }
    };
  }, [file]);

  // Render active page from cached PDFDocumentProxy when pageNumber or zoom changes
  useEffect(() => {
    let cancelled = false;
    async function renderActivePage() {
      const pdf = pdfDocRef.current;
      if (!pdf) return;
      setRendering(true);
      try {
        const safePage = Math.max(1, Math.min(pdf.numPages, pageNumber));
        const page = await pdf.getPage(safePage);
        if (cancelled) return;
        const vp = page.getViewport({ scale: zoom });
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
      } catch {
        // Ignore cancelled render
      } finally {
        if (!cancelled) setRendering(false);
      }
    }
    void renderActivePage();
    return () => {
      cancelled = true;
    };
  }, [file, totalPages, pageNumber, zoom, loadedDocSeq]);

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

  const getAnnBounds = (ann: PdfOverlayAnnotation) => {
    switch (ann.type) {
      case "text":
      case "note":
        return {
          x: ann.x,
          y: ann.y,
          width:
            ann.type === "note"
              ? 0.25
              : Math.min(0.45, Math.max(0.12, ann.text.length * 0.012)),
          height: ann.type === "note" ? 0.08 : 0.035,
        };
      case "arrow": {
        const x = Math.min(ann.x1, ann.x2);
        const y = Math.min(ann.y1, ann.y2);
        return {
          x,
          y,
          width: Math.max(0.03, Math.abs(ann.x2 - ann.x1)),
          height: Math.max(0.03, Math.abs(ann.y2 - ann.y1)),
        };
      }
      case "draw": {
        const xs = ann.points.map((p) => p.x);
        const ys = ann.points.map((p) => p.y);
        const minX = Math.min(...xs);
        const minY = Math.min(...ys);
        return {
          x: minX,
          y: minY,
          width: Math.max(0.03, Math.max(...xs) - minX),
          height: Math.max(0.03, Math.max(...ys) - minY),
        };
      }
      case "highlight":
      case "rect":
      case "whiteout":
      case "redact":
      case "circle":
      case "image":
      case "signature":
        return { x: ann.x, y: ann.y, width: ann.width, height: ann.height };
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getNormalizedPoint(e);

    if (mode === "select") {
      const pageAnns = annotations.filter((a) => a.pageNumber === pageNumber);
      for (let i = pageAnns.length - 1; i >= 0; i--) {
        const ann = pageAnns[i];
        const b = getAnnBounds(ann);
        if (
          pt.x >= b.x - 0.015 &&
          pt.x <= b.x + b.width + 0.015 &&
          pt.y >= b.y - 0.015 &&
          pt.y <= b.y + b.height + 0.015
        ) {
          setSelectedId(ann.id);
          const nearResizeCorner =
            "width" in ann &&
            pt.x >= b.x + b.width - 0.025 &&
            pt.y >= b.y + b.height - 0.025;
          e.currentTarget.setPointerCapture(e.pointerId);
          setMovingObj({
            id: ann.id,
            action: nearResizeCorner ? "resize" : "move",
            startPt: pt,
            origAnn: ann,
          });
          return;
        }
      }
      setSelectedId(null);
      return;
    }

    if (mode === "text" || mode === "note") {
      const content = textInput.trim();
      if (!content) return;
      const newId = `${mode}-${Date.now()}`;
      commitAnnotations((prev) => [
        ...prev,
        {
          id: newId,
          type: mode,
          pageNumber,
          x: pt.x,
          y: pt.y,
          text: content,
          fontSize,
          colorHex,
          bold: boldText,
          italic: italicText,
        },
      ]);
      setSelectedId(newId);
      return;
    }

    if ((mode === "image" || mode === "signature") && pendingImage) {
      const canvasEl = bgCanvasRef.current;
      const pageAspect =
        canvasEl && canvasEl.height > 0 ? canvasEl.width / canvasEl.height : 0.7;
      const boxW = mode === "signature" ? 0.24 : 0.26;
      const boxH = Math.max(
        0.04,
        Math.min(0.45, (boxW * pageAspect) / Math.max(0.2, pendingImage.aspect))
      );
      const newId = `${mode}-${Date.now()}`;
      commitAnnotations((prev) => [
        ...prev,
        {
          id: newId,
          type: mode,
          pageNumber,
          x: Math.max(0, Math.min(1 - boxW, pt.x - boxW / 2)),
          y: Math.max(0, Math.min(1 - boxH, pt.y - boxH / 2)),
          width: boxW,
          height: boxH,
          dataUrl: pendingImage.dataUrl,
        },
      ]);
      setSelectedId(newId);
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
      mode === "redact" ||
      mode === "arrow"
    ) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragStart(pt);
      setDragCurrent(pt);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getNormalizedPoint(e);
    if (movingObj) {
      const dx = pt.x - movingObj.startPt.x;
      const dy = pt.y - movingObj.startPt.y;
      setAnnotations((prev) =>
        prev.map((a) => {
          if (a.id !== movingObj.id) return a;
          const orig = movingObj.origAnn;
          if (movingObj.action === "resize" && "width" in orig && "width" in a) {
            return {
              ...a,
              width: Math.max(0.03, Math.min(1 - orig.x, orig.width + dx)),
              height: Math.max(0.02, Math.min(1 - orig.y, orig.height + dy)),
            };
          }
          if ("x" in orig && "x" in a) {
            return {
              ...a,
              x: Math.max(0, Math.min(0.95, orig.x + dx)),
              y: Math.max(0, Math.min(0.95, orig.y + dy)),
            };
          }
          if (orig.type === "arrow" && a.type === "arrow") {
            return {
              ...a,
              x1: orig.x1 + dx,
              y1: orig.y1 + dy,
              x2: orig.x2 + dx,
              y2: orig.y2 + dy,
            };
          }
          if (orig.type === "draw" && a.type === "draw") {
            return {
              ...a,
              points: orig.points.map((p) => ({ x: p.x + dx, y: p.y + dy })),
            };
          }
          return a;
        })
      );
      return;
    }
    if (mode === "draw" && activeStroke.length > 0) {
      setActiveStroke((prev) => [...prev, pt]);
      return;
    }
    if (dragStart) {
      setDragCurrent(pt);
    }
  };

  const handleStagePointerUp = () => {
    if (movingObj) {
      setMovingObj(null);
      return;
    }

    if (mode === "draw" && activeStroke.length >= 2) {
      commitAnnotations((prev) => [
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
      if (mode === "arrow") {
        const dist = Math.hypot(dragCurrent.x - dragStart.x, dragCurrent.y - dragStart.y);
        if (dist > 0.015) {
          commitAnnotations((prev) => [
            ...prev,
            {
              id: `arrow-${Date.now()}`,
              type: "arrow",
              pageNumber,
              x1: dragStart.x,
              y1: dragStart.y,
              x2: dragCurrent.x,
              y2: dragCurrent.y,
              colorHex,
              strokeWidth,
            },
          ]);
        }
      } else {
        const x = Math.min(dragStart.x, dragCurrent.x);
        const y = Math.min(dragStart.y, dragCurrent.y);
        const width = Math.abs(dragCurrent.x - dragStart.x);
        const height = Math.abs(dragCurrent.y - dragStart.y);
        if (width > 0.005 && height > 0.005) {
          if (
            mode === "highlight" ||
            mode === "rect" ||
            mode === "whiteout" ||
            mode === "redact"
          ) {
            commitAnnotations((prev) => [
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
            commitAnnotations((prev) => [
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
    }
    setDragStart(null);
    setDragCurrent(null);
  };

  const handleImageFileSelected = (incoming: File | undefined) => {
    if (!incoming) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        const aspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1.5;
        setPendingImage({ dataUrl, aspect });
      };
      img.onerror = () => setPendingImage({ dataUrl, aspect: 1.5 });
      img.src = dataUrl;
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
    ctx.strokeStyle = sigColor;
    ctx.lineWidth = 2.8;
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
      setPendingImage({
        dataUrl: canvas.toDataURL("image/png"),
        aspect: canvas.width / canvas.height,
      });
    }
  };

  const generateTypedSignaturePng = (name: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 500;
    canvas.height = sigIncludeDate ? 145 : 115;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = sigColor;
    ctx.font =
      sigFontStyle === "cursive"
        ? 'italic 50px "Brush Script MT", "Segoe Script", "Lucida Handwriting", cursive'
        : sigFontStyle === "serif"
          ? 'italic 48px "Georgia", "Times New Roman", serif'
          : 'bold 42px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = "middle";
    ctx.fillText(name.trim() || "Signature", 20, 56);
    if (sigIncludeDate) {
      ctx.font = "13px sans-serif";
      ctx.fillStyle = "#475569";
      ctx.fillText(
        `Signed electronically · ${new Date().toISOString().slice(0, 10)}`,
        20,
        118
      );
    }
    setPendingImage({
      dataUrl: canvas.toDataURL("image/png"),
      aspect: canvas.width / canvas.height,
    });
  };

  const handleFindAndRedact = async () => {
    const q = redactSearchQuery.trim().toLowerCase();
    const pdf = pdfDocRef.current;
    if (!q || !pdf) return;
    setRedactSearchMsg("");
    const page = await pdf.getPage(pageNumber);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const found: PdfOverlayAnnotation[] = [];

    for (const item of tc.items) {
      if (!("str" in item) || !("transform" in item)) continue;
      if (!item.str.toLowerCase().includes(q)) continue;
      const t = item.transform as number[];
      const fontH = Math.max(10, Math.hypot(t[0], t[1]) || item.height || 12);
      const itemW = Math.max(20, item.width || item.str.length * fontH * 0.55);
      // Convert PDF point box to normalized viewport coordinates
      const rectPts = vp.convertToViewportRectangle([
        t[4],
        t[5] - fontH * 0.25,
        t[4] + itemW,
        t[5] + fontH * 1.05,
      ]);
      const minX = Math.min(rectPts[0], rectPts[2]) / Math.max(1, vp.width);
      const maxX = Math.max(rectPts[0], rectPts[2]) / Math.max(1, vp.width);
      const minY = Math.min(rectPts[1], rectPts[3]) / Math.max(1, vp.height);
      const maxY = Math.max(rectPts[1], rectPts[3]) / Math.max(1, vp.height);

      found.push({
        id: `redact-${Date.now()}-${found.length}`,
        type: "redact",
        pageNumber,
        x: Math.max(0, minX - 0.004),
        y: Math.max(0, minY - 0.002),
        width: Math.min(1, maxX - minX + 0.008),
        height: Math.min(1, maxY - minY + 0.004),
        colorHex: "#000000",
        opacity: 1,
      });
    }

    if (found.length === 0) {
      setRedactSearchMsg(`No matches for "${redactSearchQuery}" on page ${pageNumber}.`);
    } else {
      commitAnnotations((prev) => [...prev, ...found]);
      setRedactSearchMsg(`Added ${found.length} redaction box(es) on page ${pageNumber}.`);
    }
  };

  const pageAnnotations = annotations.filter((a) => a.pageNumber === pageNumber);
  const selectedAnn = pageAnnotations.find((a) => a.id === selectedId);

  const availableTools: {
    id: EditorToolMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] =
    slug === "sign-pdf"
      ? [
          { id: "signature", label: "Signature", icon: PenTool },
          { id: "select", label: "Move / Resize", icon: MousePointer },
        ]
      : slug === "redact-pdf"
        ? [
            { id: "redact", label: "Redact Box", icon: EyeOff },
            { id: "select", label: "Move / Resize", icon: MousePointer },
          ]
        : slug === "highlight-pdf"
          ? [
              { id: "highlight", label: "Highlight", icon: Highlighter },
              { id: "select", label: "Move / Resize", icon: MousePointer },
            ]
          : slug === "draw-on-pdf"
            ? [
                { id: "draw", label: "Pen", icon: PenTool },
                { id: "select", label: "Select / Move", icon: MousePointer },
              ]
            : slug === "add-text-to-pdf"
              ? [
                  { id: "text", label: "Text", icon: Type },
                  { id: "select", label: "Move / Edit", icon: MousePointer },
                ]
              : slug === "add-images-to-pdf"
                ? [
                    { id: "image", label: "Image", icon: ImagePlus },
                    { id: "select", label: "Move / Resize", icon: MousePointer },
                  ]
                : slug === "annotate-pdf"
                  ? [
                      { id: "highlight", label: "Highlight", icon: Highlighter },
                      { id: "note", label: "Sticky Note", icon: MessageSquarePlus },
                      { id: "draw", label: "Pen", icon: PenTool },
                      { id: "arrow", label: "Arrow", icon: ArrowUpRight },
                      { id: "rect", label: "Rect", icon: Square },
                      { id: "circle", label: "Circle", icon: Circle },
                      { id: "text", label: "Text", icon: Type },
                      { id: "select", label: "Move / Resize", icon: MousePointer },
                    ]
                  : [
                      { id: "select", label: "Select / Move", icon: MousePointer },
                      { id: "text", label: "Text", icon: Type },
                      { id: "highlight", label: "Highlight", icon: Highlighter },
                      { id: "draw", label: "Draw", icon: PenTool },
                      { id: "arrow", label: "Arrow", icon: ArrowUpRight },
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
        onChange={(e) => {
          handleImageFileSelected(e.target.files?.[0]);
          e.target.value = "";
        }}
        className="hidden"
      />

      {slug === "redact-pdf" && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 space-y-2 text-xs text-rose-800 dark:text-rose-200">
          <p>
            <strong>Irreversible Redaction:</strong> Drag black boxes over sensitive text.
            Redacted pages are permanently burned at 216 DPI so underlying text, links, and metadata cannot be copied or recovered.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={redactSearchQuery}
              onChange={(e) => setRedactSearchQuery(e.target.value)}
              placeholder="Find text on page to auto-redact (e.g. SSN or name)..."
              className="flex-1 min-w-[200px] rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => void handleFindAndRedact()}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white hover:bg-rose-800 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              Mark Matches
            </button>
            {redactSearchMsg && <span className="font-semibold">{redactSearchMsg}</span>}
          </div>
        </div>
      )}

      {slug === "sign-pdf" && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-2 text-[11px] text-blue-900 dark:text-blue-200">
          <strong>Electronic Visual Signature:</strong> Embeds a clean visual e-signature into your PDF locally. This is not a PKCS#7 / X.509 cryptographic hardware certificate signature.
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

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={annotations.length === 0}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
            Redo
          </button>
          {selectedId && (
            <button
              type="button"
              title="Delete selected item (Delete)"
              onClick={() => {
                commitAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
                setSelectedId(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 px-2.5 py-1 text-xs font-semibold text-red-700 dark:text-red-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected
            </button>
          )}
          <button
            type="button"
            disabled={pageAnnotations.length === 0}
            onClick={() => {
              commitAnnotations((prev) => prev.filter((a) => a.pageNumber !== pageNumber));
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Page
          </button>
        </div>
      </div>

      {/* Mode-specific Controls */}
      {(mode === "text" || mode === "note") && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={mode === "note" ? "Review comment note..." : "Text to place on click..."}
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
          <label className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={boldText}
              onChange={(e) => setBoldText(e.target.checked)}
            />
            Bold
          </label>
          <label className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={italicText}
              onChange={(e) => setItalicText(e.target.checked)}
            />
            Italic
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

      {mode === "select" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
          <span>
            {selectedAnn
              ? `Selected ${selectedAnn.type} — drag to move, drag bottom-right corner to resize, or edit text below.`
              : "Click any placed element on the page to move, resize, or delete it."}
          </span>
          {selectedAnn && (selectedAnn.type === "text" || selectedAnn.type === "note") && (
            <input
              type="text"
              value={selectedAnn.text}
              onChange={(e) =>
                setAnnotations((prev) =>
                  prev.map((a) =>
                    a.id === selectedAnn.id && (a.type === "text" || a.type === "note")
                      ? { ...a, text: e.target.value }
                      : a
                  )
                )
              }
              className="rounded-lg border border-blue-400 bg-white dark:bg-slate-800 px-2.5 py-1 text-slate-900 dark:text-white"
            />
          )}
        </div>
      )}

      {(mode === "highlight" || mode === "draw" || mode === "arrow" || mode === "rect" || mode === "circle") && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Color:</span>
          {["#fde047", "#86efac", "#f9a8d4", "#93c5fd", "#1d4ed8", "#dc2626", "#0f172a"].map(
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
          {(mode === "draw" || mode === "arrow") && (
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
            {pendingImage ? "Change Overlay Image" : "Select PNG / JPG Image"}
          </button>
          <span className="text-slate-600 dark:text-slate-300">
            {pendingImage
              ? "Image loaded (aspect ratio preserved)! Click anywhere on the PDF page below to stamp it, then switch to Move / Resize if needed."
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
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Ink:</span>
              {["#0f172a", "#1d4ed8", "#334155"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSigColor(c)}
                  style={{ backgroundColor: c }}
                  className={`h-5 w-5 rounded-full border-2 cursor-pointer ${
                    sigColor === c ? "border-blue-500 scale-110" : "border-slate-300"
                  }`}
                  aria-label={`Ink ${c}`}
                />
              ))}
            </div>
          </div>

          {pendingImage && (
            <p className="text-xs font-semibold text-emerald-600">
              Signature ready — click on the PDF page below to place it (use Move / Resize to reposition).
            </p>
          )}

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
                    ctx.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
                  }
                  setPendingImage(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
              >
                Clear Signature Pad
              </button>
            </div>
          )}

          {sigTab === "type" && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                value={typedSignature}
                onChange={(e) => setTypedSignature(e.target.value)}
                placeholder="Your full name"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={sigFontStyle}
                onChange={(e) => setSigFontStyle(e.target.value as typeof sigFontStyle)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2"
              >
                <option value="cursive">Cursive Script</option>
                <option value="serif">Formal Serif</option>
                <option value="sans">Clean Sans</option>
              </select>
              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sigIncludeDate}
                  onChange={(e) => setSigIncludeDate(e.target.checked)}
                />
                Include Date Stamp
              </label>
              <button
                type="button"
                onClick={() => generateTypedSignaturePng(typedSignature)}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 cursor-pointer"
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

      {/* Page Navigation & Zoom Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <span>
          Page {pageNumber} of {totalPages} · {annotations.length} total edit(s) queued
          <span className="hidden sm:inline font-normal text-slate-400"> · Shortcuts: Ctrl+Z / Ctrl+Y / Del</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5">
            <button
              type="button"
              disabled={zoom <= 0.75}
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              aria-label="Zoom out"
              className="p-1 disabled:opacity-40 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="min-w-[44px] text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              disabled={zoom >= 2.25}
              onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
              aria-label="Zoom in"
              className="p-1 disabled:opacity-40 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1">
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
      </div>

      {/* Interactive PDF Page Stage */}
      <div className="overflow-auto rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-200/70 dark:bg-slate-950 p-3 flex justify-center">
        <div
          ref={stageRef}
          data-pdf-ready={!rendering && loadedDocSeq > 0 ? "true" : "false"}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          className={`relative inline-block shadow-lg select-none touch-none bg-white ${
            mode === "select" ? "cursor-default" : "cursor-crosshair"
          }`}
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
              if (
                ann.type === "highlight" ||
                ann.type === "rect" ||
                ann.type === "whiteout" ||
                ann.type === "redact"
              ) {
                return (
                  <rect
                    key={ann.id}
                    x={ann.x * 1000}
                    y={ann.y * 1000}
                    width={ann.width * 1000}
                    height={ann.height * 1000}
                    fill={ann.type === "rect" ? "none" : ann.colorHex}
                    fillOpacity={ann.type === "highlight" ? 0.35 : 1}
                    stroke={
                      selectedId === ann.id
                        ? "#2563eb"
                        : ann.type === "rect"
                          ? ann.colorHex
                          : "none"
                    }
                    strokeWidth={selectedId === ann.id || ann.type === "rect" ? 3 : 0}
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
              if (ann.type === "arrow") {
                return (
                  <line
                    key={ann.id}
                    x1={ann.x1 * 1000}
                    y1={ann.y1 * 1000}
                    x2={ann.x2 * 1000}
                    y2={ann.y2 * 1000}
                    stroke={ann.colorHex}
                    strokeWidth={ann.strokeWidth * 1.5}
                    strokeLinecap="round"
                  />
                );
              }
              if (ann.type === "draw" && ann.points.length >= 2) {
                const pts = ann.points.map((p) => `${p.x * 1000},${p.y * 1000}`).join(" ");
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

            {dragStart && dragCurrent && mode === "arrow" && (
              <line
                x1={dragStart.x * 1000}
                y1={dragStart.y * 1000}
                x2={dragCurrent.x * 1000}
                y2={dragCurrent.y * 1000}
                stroke={colorHex}
                strokeWidth={strokeWidth * 1.5}
              />
            )}

            {dragStart && dragCurrent && mode !== "arrow" && (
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

          {/* HTML Positioned Text, Sticky Notes, Images & Selection Handles */}
          {pageAnnotations.map((ann) => {
            const isSel = selectedId === ann.id;
            if (ann.type === "text") {
              return (
                <div
                  key={ann.id}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    color: ann.colorHex,
                    fontSize: `${ann.fontSize * (zoom / 1.25)}px`,
                    fontWeight: ann.bold ? 700 : 400,
                    fontStyle: ann.italic ? "italic" : "normal",
                  }}
                  className={`pointer-events-none absolute leading-none whitespace-nowrap ${
                    isSel ? "ring-2 ring-blue-600 rounded px-0.5 bg-blue-50/40" : ""
                  }`}
                >
                  {ann.text}
                </div>
              );
            }
            if (ann.type === "note") {
              return (
                <div
                  key={ann.id}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    maxWidth: "32%",
                  }}
                  className={`pointer-events-none absolute rounded-lg border border-amber-400 bg-amber-100/95 px-2 py-1 text-[11px] font-medium text-slate-800 shadow-xs ${
                    isSel ? "ring-2 ring-blue-600" : ""
                  }`}
                >
                  {ann.text}
                </div>
              );
            }
            if (ann.type === "image" || ann.type === "signature") {
              return (
                <div
                  key={ann.id}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    width: `${ann.width * 100}%`,
                    height: `${ann.height * 100}%`,
                  }}
                  className={`pointer-events-none absolute ${
                    isSel ? "ring-2 ring-blue-600" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ann.dataUrl}
                    alt={ann.type}
                    className="h-full w-full object-contain"
                  />
                  {isSel && (
                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-sm bg-blue-600 border border-white" />
                  )}
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
}
