"use client";

import React, { useEffect, useState } from "react";
import { CheckSquare, Loader2 } from "lucide-react";
import type { PdfOverlayAnnotation } from "@/lib/pdf-engine/edit-bake";
import {
  inspectPdfFormFields,
  type DetectedFormField,
} from "@/lib/pdf-engine/forms-pdf";
import { InteractivePdfCanvasWorkspace } from "./InteractivePdfCanvasWorkspace";

interface PdfFormFillerWorkspaceProps {
  file: File;
  onFormStateChange: (
    values: Record<string, string | boolean>,
    flatten: boolean
  ) => void;
  onFallbackAnnotationsChange: (annotations: PdfOverlayAnnotation[]) => void;
}

export function PdfFormFillerWorkspace({
  file,
  onFormStateChange,
  onFallbackAnnotationsChange,
}: PdfFormFillerWorkspaceProps) {
  const [fields, setFields] = useState<DetectedFormField[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [flatten, setFlatten] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const detected = await inspectPdfFormFields(file);
        if (cancelled) return;
        setFields(detected);
        const initial: Record<string, string | boolean> = {};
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
        {fields.map((field) => (
          <div
            key={field.name}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1.5"
          >
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
              {field.name}{" "}
              <span className="font-normal text-slate-400">({field.kind})</span>
            </label>

            {field.kind === "checkbox" ? (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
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
                value={String(values[field.name] ?? "")}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.name]: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              >
                <option value="">-- Select --</option>
                {(field.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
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
    </div>
  );
}
