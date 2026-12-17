"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckSquare, ChevronLeft, ChevronRight, Eye, EyeOff, Loader2 } from "lucide-react";
import type { PdfOverlayAnnotation } from "@/lib/pdf-engine/edit-bake";
import {
  inspectPdfFormFields,
  type DetectedFormField,
} from "@/lib/pdf-engine/forms-pdf";
import { loadPdfJsDocument } from "@/lib/pdf-engine/pdfjs-loader";
import { InteractivePdfCanvasWorkspace } from "./InteractivePdfCanvasWorkspace";

interface PdfFormFillerWorkspaceProps {
  file: File;
  onFormStateChange: (
    values: Record<string, string | boolean | string[]>,
    flatten: boolean
  ) => void;
  onFallbackAnnotationsChange: (annotations: PdfOverlayAnnotation[]) => void;
}

export function PdfFormFillerWorkspace({
  file,
  onFormStateChange,
  onFallbackAnnotationsChange,
}: PdfFormFillerWorkspaceProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [fields, setFields] = useState<DetectedFormField[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean | string[]>>({});
  const [flatten, setFlatten] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [previewPage, setPreviewPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const detected = await inspectPdfFormFields(file);
        if (cancelled) return;
        setFields(detected);
        const initial: Record<string, string | boolean | string[]> = {};
        for (const f of detected) {
          initial[f.name] = f.value;
        }
        setValues(initial);
      } catch {
        if (!cancelled) setFields([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (fields.length === 0 || !showPreview) return;
    let cancelled = false;
    async function renderPreview() {
      try {
        const pdf = await loadPdfJsDocument(await file.arrayBuffer());
        if (cancelled) {
          await pdf.destroy();
          return;
        }
        setTotalPages(pdf.numPages);
        const safeP = Math.max(1, Math.min(pdf.numPages, previewPage));
        const page = await pdf.getPage(safeP);
        const vp = page.getViewport({ scale: 1.1 });
        const canvas = previewCanvasRef.current;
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
        // Ignore preview error
      }
    }
    void renderPreview();
    return () => {
      cancelled = true;
    };
  }, [file, fields.length, showPreview, previewPage]);

  useEffect(() => {
    onFormStateChange(values, flatten);
  }, [values, flatten, onFormStateChange]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
        Scanning PDF for interactive form fields...
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          No interactive AcroForm fields were embedded in this PDF. Using{" "}
          <strong>Click-to-Type Flat Form Mode</strong> — click directly on any line
          below to fill out your answers.
        </div>
        <InteractivePdfCanvasWorkspace
          slug="add-text-to-pdf"
          file={file}
          onAnnotationsChange={onFallbackAnnotationsChange}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-300">
          <CheckSquare className="w-4 h-4" />
          Detected {fields.length} Interactive AcroForm Field{fields.length === 1 ? "" : "s"}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPreview ? "Hide Form Preview" : "Show Form Preview"}
          </button>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={flatten}
              onChange={(e) => setFlatten(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Flatten fields (lock answers permanently)
          </label>
        </div>
      </div>

      <div className={`grid gap-4 ${showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1"}`}>
        <div
          className={`${showPreview ? "lg:col-span-7" : ""} grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1 content-start`}
        >
          {fields.map((field) => (
            <div
              key={field.name}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1.5"
            >
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                {field.name}{" "}
                <span className="font-normal text-slate-400">
                  ({field.kind}{field.readOnly ? ", read-only" : ""})
                </span>
              </label>

              {field.kind === "checkbox" ? (
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={field.readOnly}
                    checked={Boolean(values[field.name])}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.name]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Checked
                </label>
              ) : field.kind === "dropdown" ||
                field.kind === "radio" ||
                field.kind === "optionlist" ? (
                <select
                  disabled={field.readOnly}
                  multiple={Array.isArray(values[field.name])}
                  value={values[field.name] as string | string[]}
                  onChange={(e) => {
                    if (e.target.multiple) {
                      const picked = Array.from(e.target.selectedOptions).map((o) => o.value);
                      setValues((prev) => ({ ...prev, [field.name]: picked }));
                    } else {
                      setValues((prev) => ({ ...prev, [field.name]: e.target.value }));
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                >
                  {!Array.isArray(values[field.name]) && <option value="">-- Select --</option>}
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.multiline ? (
                <textarea
                  rows={3}
                  disabled={field.readOnly}
                  value={String(values[field.name] ?? "")}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  placeholder={`Enter ${field.name}...`}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              ) : (
                <input
                  type="text"
                  disabled={field.readOnly}
                  value={String(values[field.name] ?? "")}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  placeholder={`Enter ${field.name}...`}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              )}
            </div>
          ))}
        </div>

        {showPreview && (
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-3 flex flex-col items-center gap-2">
            <div className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>Form Page {previewPage} / {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={previewPage <= 1}
                  onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={previewPage >= totalPages}
                  onClick={() => setPreviewPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="max-h-[380px] overflow-auto w-full flex justify-center">
              <canvas ref={previewCanvasRef} className="max-w-full h-auto rounded shadow-xs bg-white" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
