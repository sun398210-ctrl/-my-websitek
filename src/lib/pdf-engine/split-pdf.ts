import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  createWorkingCanvas,
  disposeCanvas,
  loadPdfLibChecked,
  readValidPdfBuffer,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";

export type SplitMode = "extract" | "every-page" | "chunks";

export interface SplitPdfOptions {
  mode: SplitMode;
  selectedPages?: number[]; // 1-based page numbers
  rangeText?: string;
  chunkSize?: number;
  separateFiles?: boolean;
}

export interface PageThumbnail {
  pageNumber: number;
  dataUrl: string;
}

export function parsePageRanges(rangeText: string, totalPages: number): number[] {
  const pages = new Set<number>();
  const tokens = rangeText
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of tokens) {
    if (token.includes("-")) {
      const [startStr, endStr] = token.split("-").map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
        throw new Error(`Invalid page range "${token}". Use e.g. "1-3, 5".`);
      }
      const lo = Math.min(start, end);
      const hi = Math.min(Math.max(start, end), totalPages);
      for (let p = lo; p <= hi; p++) {
        pages.add(p);
      }
    } else {
      const num = Number(token);
      if (!Number.isInteger(num) || num < 1 || num > totalPages) {
        throw new Error(
          `Page "${token}" is out of range (document has ${totalPages} pages).`
        );
      }
      pages.add(num);
    }
  }

  return Array.from(pages).sort((a, b) => a - b);
}

export async function renderPdfThumbnails(
  file: File,
  maxThumbnails = 36,
  startPage = 1
): Promise<{ totalPages: number; thumbnails: PageThumbnail[] }> {
  const buffer = await file.arrayBuffer();
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;
  const first = Math.max(1, startPage);
  const last = Math.min(totalPages, first + maxThumbnails - 1);
  const thumbnails: PageThumbnail[] = [];

  try {
    for (let p = first; p <= last; p++) {
      const page = await pdf.getPage(p);
      const unscaled = page.getViewport({ scale: 1 });
      const targetWidth = 180;
      const scale = targetWidth / Math.max(1, unscaled.width);
      const viewport = page.getViewport({ scale });

      const canvas = createWorkingCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | null;
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvas: canvas as HTMLCanvasElement,
          canvasContext: ctx,
          viewport,
          background: "rgb(255,255,255)",
        }).promise;
        if ("toDataURL" in canvas) {
          thumbnails.push({
            pageNumber: p,
            dataUrl: (canvas as HTMLCanvasElement).toDataURL("image/jpeg", 0.72),
          });
        }
      }
      disposeCanvas(canvas);
    }
  } finally {
    await pdf.destroy();
  }

  return { totalPages, thumbnails };
}

function buildCompactPagesSuffix(pages: number[]): string {
  const joined = pages.join("-");
  if (joined.length <= 24) return `pages-${joined}`;
  return `${pages.length}-pages-${pages[0]}-to-${pages[pages.length - 1]}`;
}

export async function splitPdfFile(
  file: File,
  options: SplitPdfOptions,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(10, "Loading PDF document...");
  const baseName = stripExtension(file.name);
  const bytes = await readValidPdfBuffer(file);
  const srcPdf = await loadPdfLibChecked(bytes, { allowEncrypted: false });
  const totalPages = srcPdf.getPageCount();

  if (options.mode === "extract") {
    let pagesToExtract = options.selectedPages ?? [];
    if (options.rangeText && options.rangeText.trim().length > 0) {
      pagesToExtract = parsePageRanges(options.rangeText, totalPages);
    }
    if (pagesToExtract.length === 0) {
      throw new Error("Select at least one page or enter a page range (e.g. 1-2).");
    }

    if (options.separateFiles && pagesToExtract.length > 1) {
      const items: GeneratedOutputItem[] = [];
      for (let idx = 0; idx < pagesToExtract.length; idx++) {
        throwIfAborted(signal);
        const pNum = pagesToExtract[idx];
        const pct = 20 + Math.round(((idx + 1) / pagesToExtract.length) * 68);
        onProgress?.(pct, `Extracting page ${pNum} (${idx + 1}/${pagesToExtract.length})...`);
        const singleDoc = await PDFDocument.create();
        const [copied] = await singleDoc.copyPages(srcPdf, [pNum - 1]);
        singleDoc.addPage(copied);
        const outBytes = await singleDoc.save({ useObjectStreams: true });
        const blob = new Blob([outBytes.slice()], { type: "application/pdf" });
        items.push({
          name: `${baseName}-page-${pNum}.pdf`,
          blob,
          meta: `Page ${pNum} · ${formatBytes(blob.size)}`,
        });
      }
      const zip = new JSZip();
      for (const item of items) zip.file(item.name, item.blob);
      const zipBlob = await zip.generateAsync({ type: "blob" });
      onProgress?.(100, "Extracted pages ready");
      return {
        primaryBlob: zipBlob,
        primaryFilename: `${baseName}-extracted-pages.zip`,
        summary: `Extracted ${pagesToExtract.length} separate PDF file(s) from ${totalPages} total pages.`,
        stats: [
          { label: "Output PDFs", value: String(items.length) },
          { label: "Original Pages", value: String(totalPages) },
          { label: "ZIP Size", value: formatBytes(zipBlob.size) },
        ],
        items,
      };
    }

    onProgress?.(55, `Extracting ${pagesToExtract.length} selected page(s)...`);
    const outPdf = await PDFDocument.create();
    const title = srcPdf.getTitle();
    if (title) outPdf.setTitle(title);
    const indices = pagesToExtract.map((p) => p - 1);
    const copied = await outPdf.copyPages(srcPdf, indices);
    for (const p of copied) outPdf.addPage(p);

    const outBytes = await outPdf.save({ useObjectStreams: true });
    const blob = new Blob([outBytes.slice()], { type: "application/pdf" });

    onProgress?.(100, "Split PDF ready");

    return {
      primaryBlob: blob,
      primaryFilename: `${baseName}-${buildCompactPagesSuffix(pagesToExtract)}.pdf`,
      summary: `Extracted ${pagesToExtract.length} page${pagesToExtract.length === 1 ? "" : "s"} (${pagesToExtract.slice(0, 12).join(", ")}${pagesToExtract.length > 12 ? "…" : ""}) from ${totalPages} pages.`,
      stats: [
        { label: "Extracted Pages", value: String(pagesToExtract.length) },
        { label: "Original Pages", value: String(totalPages) },
        { label: "Output Size", value: formatBytes(blob.size) },
      ],
    };
  }

  const chunkSize =
    options.mode === "every-page" ? 1 : Math.max(1, options.chunkSize ?? 2);
  const items: GeneratedOutputItem[] = [];

  for (let start = 0; start < totalPages; start += chunkSize) {
    throwIfAborted(signal);
    const end = Math.min(start + chunkSize, totalPages);
    const pct = 18 + Math.round((end / totalPages) * 70);
    onProgress?.(pct, `Creating split part for pages ${start + 1}-${end}...`);

    const partPdf = await PDFDocument.create();
    const indices = Array.from({ length: end - start }, (_, idx) => start + idx);
    const copied = await partPdf.copyPages(srcPdf, indices);
    for (const p of copied) partPdf.addPage(p);

    const partBytes = await partPdf.save({ useObjectStreams: true });
    const partBlob = new Blob([partBytes.slice()], { type: "application/pdf" });
    const partName =
      chunkSize === 1
        ? `${baseName}-page-${start + 1}.pdf`
        : `${baseName}-pages-${start + 1}-${end}.pdf`;

    items.push({
      name: partName,
      blob: partBlob,
      meta: `${end - start} page${end - start === 1 ? "" : "s"} · ${formatBytes(partBlob.size)}`,
    });
  }

  if (items.length === 1) {
    onProgress?.(100, "Split PDF ready");
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Created 1 PDF containing ${totalPages} page(s).`,
      stats: [
        { label: "Files Created", value: "1" },
        { label: "Pages", value: String(totalPages) },
        { label: "Output Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  throwIfAborted(signal);
  onProgress?.(92, "Bundling split PDFs into ZIP...");
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.name, item.blob);
  }
  const zipBlob = await zip.generateAsync({ type: "blob" });

  onProgress?.(100, "Split complete");

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-split.zip`,
    summary: `Split ${totalPages}-page PDF into ${items.length} separate PDF files.`,
    stats: [
      { label: "Output PDFs", value: String(items.length) },
      { label: "Total Pages", value: String(totalPages) },
      { label: "ZIP Size", value: formatBytes(zipBlob.size) },
    ],
    items,
  };
}
