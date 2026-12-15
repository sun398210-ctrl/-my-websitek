"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CopyPlus,
  FilePlus,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { OrganizedPageSpec } from "@/lib/pdf-engine/organize-pdf";
import { loadPdfJsDocument } from "@/lib/pdf-engine/pdfjs-loader";
import type { ToolSlug } from "@/lib/tools";

export interface OrganizerPageItem {
  uid: string;
  fileIndex: number;
  pageIndex: number; // 0-based; -1 for blank
  originalPageNumber: number;
  rotationDeg: number;
  isBlank?: boolean;
  thumbUrl?: string;
  markedForDelete?: boolean;
  selectedForExtract?: boolean;
}

interface PageOrganizerWorkspaceProps {
  slug: ToolSlug;
  files: File[];
  onSpecsChange: (specs: OrganizedPageSpec[]) => void;
  onSelectedPagesChange: (pages: number[]) => void;
  onPageRotationsChange: (rotations: Record<number, number>) => void;
  onOrderChange: (order: number[]) => void;
}

export function PageOrganizerWorkspace({
  slug,
  files,
  onSpecsChange,
  onSelectedPagesChange,
  onPageRotationsChange,
  onOrderChange,
}: PageOrganizerWorkspaceProps) {
  const [pages, setPages] = useState<OrganizerPageItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Render thumbnails whenever files change
  useEffect(() => {
    let cancelled = false;
    async function loadThumbs() {
      if (files.length === 0) {
        setPages([]);
        return;
      }
      setLoading(true);
      try {
        const nextItems: OrganizerPageItem[] = [];
        for (let fIdx = 0; fIdx < files.length; fIdx++) {
          const buf = await files[fIdx].arrayBuffer();
          const pdf = await loadPdfJsDocument(buf);
          const count = Math.min(pdf.numPages, 40);
          for (let p = 1; p <= pdf.numPages; p++) {
            let thumbUrl: string | undefined;
            if (p <= count) {
              const page = await pdf.getPage(p);
              const unscaled = page.getViewport({ scale: 1 });
              const scale = 150 / Math.max(1, unscaled.width);
              const vp = page.getViewport({ scale });
              const canvas = document.createElement("canvas");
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
                thumbUrl = canvas.toDataURL("image/jpeg", 0.7);
              }
              canvas.width = 0;
              canvas.height = 0;
            }

            nextItems.push({
              uid: `${fIdx}-${p}-${Math.random().toString(36).slice(2, 7)}`,
              fileIndex: fIdx,
              pageIndex: p - 1,
              originalPageNumber: p,
              rotationDeg: 0,
              thumbUrl,
              selectedForExtract: p === 1,
              markedForDelete: false,
            });
          }
          await pdf.destroy();
        }
        if (!cancelled) {
          setPages(nextItems);
        }
      } catch {
        if (!cancelled) setPages([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadThumbs();
    return () => {
      cancelled = true;
    };
  }, [files]);

  // Sync changes back to parent ToolWorkspace
  useEffect(() => {
    onSpecsChange(
      pages.map((p) => ({
        fileIndex: p.fileIndex,
        pageIndex: p.pageIndex,
        rotationDeg: p.rotationDeg,
        isBlank: p.isBlank,
      }))
    );

    if (slug === "delete-pdf-pages") {
      onSelectedPagesChange(
        pages.filter((p) => p.markedForDelete).map((p) => p.originalPageNumber)
      );
    } else if (slug === "extract-pdf-pages") {
      onSelectedPagesChange(
        pages.filter((p) => p.selectedForExtract).map((p) => p.originalPageNumber)
      );
    }

    const rotMap: Record<number, number> = {};
    pages.forEach((p) => {
      if (p.rotationDeg % 360 !== 0) {
        rotMap[p.originalPageNumber] = p.rotationDeg;
      }
    });
    onPageRotationsChange(rotMap);
    onOrderChange(pages.map((p) => p.originalPageNumber));
  }, [
    pages,
    slug,
    onSpecsChange,
    onSelectedPagesChange,
    onPageRotationsChange,
    onOrderChange,
  ]);

  const movePage = (idx: number, delta: -1 | 1) => {
    setPages((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const rotatePage = (idx: number, deltaDeg: number) => {
    setPages((prev) =>
      prev.map((p, i) =>
        i === idx ? { ...p, rotationDeg: (p.rotationDeg + deltaDeg + 360) % 360 } : p
      )
    );
  };

  const rotateAll = (deltaDeg: number) => {
    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        rotationDeg: (p.rotationDeg + deltaDeg + 360) % 360,
      }))
    );
  };

  const duplicatePage = (idx: number) => {
    setPages((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const copy: OrganizerPageItem = {
        ...target,
        uid: `${target.uid}-copy-${Date.now()}`,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const removePage = (idx: number) => {
    setPages((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== idx);
    });
  };

  const insertBlankAfter = (idx: number) => {
    setPages((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, {
        uid: `blank-${Date.now()}`,
        fileIndex: 0,
        pageIndex: -1,
        originalPageNumber: 0,
        rotationDeg: 0,
        isBlank: true,
      });
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        Rendering PDF page thumbnails...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {pages.length} page{pages.length === 1 ? "" : "s"} in sequence
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {(slug === "rotate-pdf" || slug === "organize-pdf") && (
            <>
              <button
                type="button"
                onClick={() => rotateAll(-90)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Rotate All Left
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Rotate All Right
              </button>
            </>
          )}

          {(slug === "reorder-pdf-pages" || slug === "organize-pdf") && (
            <button
              type="button"
              onClick={() => setPages((prev) => [...prev].reverse())}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Reverse Order
            </button>
          )}

          {slug === "organize-pdf" && (
            <button
              type="button"
              onClick={() => insertBlankAfter(pages.length - 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
            >
              <FilePlus className="w-3.5 h-3.5" />
              Add Blank Page
            </button>
          )}

          {slug === "extract-pdf-pages" && (
            <button
              type="button"
              onClick={() =>
                setPages((prev) =>
                  prev.map((p) => ({ ...p, selectedForExtract: true }))
                )
              }
              className="rounded-lg bg-blue-50 dark:bg-blue-950 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
            >
              Select All
            </button>
          )}
        </div>
      </div>

      {/* Page Thumbnails Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {pages.map((item, idx) => {
          const isDeleted = slug === "delete-pdf-pages" && item.markedForDelete;
          const isExtracted =
            slug === "extract-pdf-pages" && item.selectedForExtract;

          return (
            <div
              key={item.uid}
              onClick={() => {
                if (slug === "delete-pdf-pages") {
                  setPages((prev) =>
                    prev.map((p, i) =>
                      i === idx
                        ? { ...p, markedForDelete: !p.markedForDelete }
                        : p
                    )
                  );
                } else if (slug === "extract-pdf-pages") {
                  setPages((prev) =>
                    prev.map((p, i) =>
                      i === idx
                        ? { ...p, selectedForExtract: !p.selectedForExtract }
                        : p
                    )
                  );
                }
              }}
              className={`rounded-2xl border-2 p-2.5 transition-all bg-white dark:bg-slate-900 ${
                isDeleted
                  ? "border-red-500 bg-red-50/50 dark:bg-red-950/30 opacity-75 cursor-pointer"
                  : isExtracted
                    ? "border-blue-600 ring-2 ring-blue-600/20 cursor-pointer"
                    : slug === "delete-pdf-pages" || slug === "extract-pdf-pages"
                      ? "border-slate-200 dark:border-slate-700 cursor-pointer hover:border-blue-400"
                      : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <div className="relative h-36 flex items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                {item.isBlank ? (
                  <span className="text-xs font-semibold text-slate-400">
                    Blank Page
                  </span>
                ) : item.thumbUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.thumbUrl}
                    alt={`Page ${item.originalPageNumber}`}
                    style={{ transform: `rotate(${item.rotationDeg}deg)` }}
                    className="max-h-32 w-auto object-contain transition-transform duration-200 rounded"
                  />
                ) : (
                  <span className="text-xs font-bold text-slate-500">
                    Page {item.originalPageNumber}
                  </span>
                )}

                {isDeleted && (
                  <span className="absolute top-1.5 right-1.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    Delete
                  </span>
                )}
                {isExtracted && (
                  <span className="absolute top-1.5 right-1.5 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    Keep
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
                <span>
                  {item.isBlank
                    ? `#${idx + 1} Blank`
                    : `Pos #${idx + 1} (p.${item.originalPageNumber})`}
                </span>
                {item.rotationDeg !== 0 && (
                  <span className="text-blue-600">{item.rotationDeg}°</span>
                )}
              </div>

              {(slug === "organize-pdf" ||
                slug === "reorder-pdf-pages" ||
                slug === "rotate-pdf" ||
                slug === "duplicate-pdf-pages") && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1 border-t border-slate-100 dark:border-slate-800 pt-2">
                  {(slug === "organize-pdf" || slug === "reorder-pdf-pages") && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, -1)}
                        title="Move earlier"
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={() => movePage(idx, 1)}
                        title="Move later"
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {(slug === "organize-pdf" || slug === "rotate-pdf") && (
                    <button
                      type="button"
                      onClick={() => rotatePage(idx, 90)}
                      title="Rotate 90° clockwise"
                      className="rounded-lg p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {(slug === "organize-pdf" || slug === "duplicate-pdf-pages") && (
                    <button
                      type="button"
                      onClick={() => duplicatePage(idx)}
                      title="Duplicate page"
                      className="rounded-lg p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 cursor-pointer"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {slug === "organize-pdf" && pages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePage(idx)}
                      title="Delete page"
                      className="rounded-lg p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
