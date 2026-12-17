"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CopyPlus,
  FilePlus,
  GripVertical,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { OrganizedPageSpec } from "@/lib/pdf-engine/organize-pdf";
import { loadPdfJsDocument } from "@/lib/pdf-engine/pdfjs-loader";
import { parsePageRanges } from "@/lib/pdf-engine/split-pdf";
import type { ToolSlug } from "@/lib/tools";

export interface OrganizerPageItem {
  uid: string;
  fileKey: string;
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
  rangeOverride?: string;
  onSpecsChange: (specs: OrganizedPageSpec[]) => void;
  onSelectedPagesChange: (pages: number[]) => void;
  onPageRotationsChange: (rotations: Record<number, number>) => void;
  onOrderChange: (order: number[]) => void;
}

function getFileKey(f: File): string {
  return `${f.name}:${f.size}:${f.lastModified}`;
}

export function PageOrganizerWorkspace({
  slug,
  files,
  rangeOverride,
  onSpecsChange,
  onSelectedPagesChange,
  onPageRotationsChange,
  onOrderChange,
}: PageOrganizerWorkspaceProps) {
  const [pages, setPages] = useState<OrganizerPageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const loadedFileKeysRef = useRef<string[]>([]);

  // Render initial thumbnails (first 36 per file) while preserving existing edits on append
  useEffect(() => {
    let cancelled = false;
    async function syncFiles() {
      if (files.length === 0) {
        loadedFileKeysRef.current = [];
        setPages([]);
        return;
      }

      const incomingKeys = files.map(getFileKey);
      const prevKeys = loadedFileKeysRef.current;
      const isSameFiles =
        prevKeys.length === incomingKeys.length &&
        prevKeys.every((k, i) => incomingKeys[i] === k);
      if (isSameFiles) return;

      const isPureAppend =
        prevKeys.length > 0 &&
        incomingKeys.length > prevKeys.length &&
        prevKeys.every((k, i) => incomingKeys[i] === k);

      const startFileIdx = isPureAppend ? prevKeys.length : 0;
      if (!isPureAppend) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const addedItems: OrganizerPageItem[] = [];
        for (let fIdx = startFileIdx; fIdx < files.length; fIdx++) {
          const buf = await files[fIdx].arrayBuffer();
          const pdf = await loadPdfJsDocument(buf);
          const thumbBatchLimit = 36;
          for (let p = 1; p <= pdf.numPages; p++) {
            let thumbUrl: string | undefined;
            if (p <= thumbBatchLimit) {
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
                thumbUrl = canvas.toDataURL("image/jpeg", 0.72);
              }
              canvas.width = 0;
              canvas.height = 0;
            }

            addedItems.push({
              uid: `${fIdx}-${p}-${Math.random().toString(36).slice(2, 7)}`,
              fileKey: incomingKeys[fIdx],
              fileIndex: fIdx,
              pageIndex: p - 1,
              originalPageNumber: p,
              rotationDeg: 0,
              thumbUrl,
              selectedForExtract: p === 1 && fIdx === 0,
              markedForDelete: false,
            });
          }
          await pdf.destroy();
        }

        if (!cancelled) {
          loadedFileKeysRef.current = incomingKeys;
          setPages((prev) => (isPureAppend ? [...prev, ...addedItems] : addedItems));
        }
      } catch {
        if (!cancelled && !isPureAppend) setPages([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    }
    void syncFiles();
    return () => {
      cancelled = true;
    };
  }, [files]);

  // Derive visual selection override when user types a range in Extract or Delete mode
  const overrideMatchedSet = useMemo(() => {
    if (!rangeOverride || !rangeOverride.trim() || pages.length === 0) return null;
    if (slug !== "extract-pdf-pages" && slug !== "delete-pdf-pages") return null;
    try {
      const total = Math.max(...pages.map((p) => p.originalPageNumber), pages.length);
      return new Set(parsePageRanges(rangeOverride.trim(), total));
    } catch {
      return null;
    }
  }, [rangeOverride, slug, pages]);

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

  const loadRemainingThumbnails = async () => {
    const missing = pages.filter((p) => !p.isBlank && !p.thumbUrl);
    if (missing.length === 0) return;
    setLoadingMore(true);
    try {
      const byFile = new Map<number, number[]>();
      for (const item of missing.slice(0, 36)) {
        const list = byFile.get(item.fileIndex) ?? [];
        list.push(item.originalPageNumber);
        byFile.set(item.fileIndex, list);
      }
      const renderedUrls = new Map<string, string>();
      for (const [fIdx, pageNums] of byFile.entries()) {
        const file = files[fIdx];
        if (!file) continue;
        const pdf = await loadPdfJsDocument(await file.arrayBuffer());
        for (const pNum of pageNums) {
          const page = await pdf.getPage(pNum);
          const unscaled = page.getViewport({ scale: 1 });
          const vp = page.getViewport({ scale: 150 / Math.max(1, unscaled.width) });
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
            renderedUrls.set(`${fIdx}:${pNum}`, canvas.toDataURL("image/jpeg", 0.72));
          }
          canvas.width = 0;
          canvas.height = 0;
        }
        await pdf.destroy();
      }
      setPages((prev) =>
        prev.map((p) => {
          const url = renderedUrls.get(`${p.fileIndex}:${p.originalPageNumber}`);
          return url ? { ...p, thumbUrl: url } : p;
        })
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const movePage = (idx: number, delta: -1 | 1) => {
    setPages((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const dropReorderPage = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    setPages((prev) => {
      if (fromIdx < 0 || toIdx < 0 || fromIdx >= prev.length || toIdx >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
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
        fileKey: "blank",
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

  const canDragReorder = slug === "organize-pdf" || slug === "reorder-pdf-pages";
  const missingThumbsCount = pages.filter((p) => !p.isBlank && !p.thumbUrl).length;
  const deletedCount = pages.filter((p) =>
    overrideMatchedSet ? overrideMatchedSet.has(p.originalPageNumber) : p.markedForDelete
  ).length;
  const keptExtractCount = pages.filter((p) =>
    overrideMatchedSet ? overrideMatchedSet.has(p.originalPageNumber) : p.selectedForExtract
  ).length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            {pages.length} page{pages.length === 1 ? "" : "s"} in sequence
          </span>
          {slug === "delete-pdf-pages" && (
            <span className="rounded-full bg-red-50 dark:bg-red-950/60 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:text-red-300">
              Deleting {deletedCount} · Keeping {pages.length - deletedCount}
            </span>
          )}
          {slug === "extract-pdf-pages" && (
            <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
              {keptExtractCount} page{keptExtractCount === 1 ? "" : "s"} selected
            </span>
          )}
          {canDragReorder && (
            <span className="text-[11px] font-normal text-slate-400">
              (Drag cards or use arrows to reorder)
            </span>
          )}
        </div>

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
              <button
                type="button"
                onClick={() => rotateAll(180)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                180°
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
            <>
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
              <button
                type="button"
                onClick={() =>
                  setPages((prev) =>
                    prev.map((p) => ({ ...p, selectedForExtract: false }))
                  )
                }
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* Page Thumbnails Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {pages.map((item, idx) => {
          const isDeleted =
            slug === "delete-pdf-pages" &&
            (overrideMatchedSet
              ? overrideMatchedSet.has(item.originalPageNumber)
              : Boolean(item.markedForDelete));
          const isExtracted =
            slug === "extract-pdf-pages" &&
            (overrideMatchedSet
              ? overrideMatchedSet.has(item.originalPageNumber)
              : Boolean(item.selectedForExtract));
          const isDropTarget = dragOverIdx === idx && dragIdx !== idx;

          return (
            <div
              key={item.uid}
              draggable={canDragReorder}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => {
                if (!canDragReorder) return;
                e.preventDefault();
                setDragOverIdx(idx);
              }}
              onDragLeave={() => setDragOverIdx(null)}
              onDrop={(e) => {
                if (!canDragReorder) return;
                e.preventDefault();
                if (dragIdx !== null) dropReorderPage(dragIdx, idx);
                setDragIdx(null);
                setDragOverIdx(null);
              }}
              onDragEnd={() => {
                setDragIdx(null);
                setDragOverIdx(null);
              }}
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
                isDropTarget
                  ? "border-blue-600 ring-2 ring-blue-500/40 scale-[1.02]"
                  : isDeleted
                    ? "border-red-500 bg-red-50/50 dark:bg-red-950/30 opacity-75 cursor-pointer"
                    : isExtracted
                      ? "border-blue-600 ring-2 ring-blue-600/20 cursor-pointer"
                      : slug === "delete-pdf-pages" || slug === "extract-pdf-pages"
                        ? "border-slate-200 dark:border-slate-700 cursor-pointer hover:border-blue-400"
                        : canDragReorder
                          ? "border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing"
                          : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <div className="relative h-36 flex items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                {canDragReorder && (
                  <span className="absolute top-1.5 left-1.5 z-10 rounded bg-white/80 dark:bg-slate-900/80 p-0.5 text-slate-400">
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                )}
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
                    className="max-h-32 w-auto object-contain transition-transform duration-200 rounded pointer-events-none"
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
                        aria-label={`Move page ${idx + 1} earlier`}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={() => movePage(idx, 1)}
                        title="Move later"
                        aria-label={`Move page ${idx + 1} later`}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {(slug === "organize-pdf" || slug === "rotate-pdf") && (
                    <>
                      <button
                        type="button"
                        onClick={() => rotatePage(idx, -90)}
                        title="Rotate 90° counter-clockwise"
                        aria-label={`Rotate page ${idx + 1} left`}
                        className="rounded-lg p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(idx, 90)}
                        title="Rotate 90° clockwise"
                        aria-label={`Rotate page ${idx + 1} right`}
                        className="rounded-lg p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {(slug === "organize-pdf" || slug === "duplicate-pdf-pages") && (
                    <button
                      type="button"
                      onClick={() => duplicatePage(idx)}
                      title="Duplicate page"
                      aria-label={`Duplicate page ${idx + 1}`}
                      className="rounded-lg p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 cursor-pointer"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {(slug === "organize-pdf" || slug === "duplicate-pdf-pages") &&
                    pages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePage(idx)}
                        title="Remove page"
                        aria-label={`Remove page ${idx + 1}`}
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

      {missingThumbsCount > 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => void loadRemainingThumbnails()}
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 cursor-pointer disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Load More Thumbnails ({missingThumbsCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
