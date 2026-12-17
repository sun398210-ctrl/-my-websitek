import { getVisualPageGeometry, mapVisualCropMargins } from "./pdf-coords";
import { loadPdfLibChecked, readValidPdfBuffer } from "./shared";
import { parsePageRanges } from "./split-pdf";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface CropPdfOptions {
  topPct?: number;
  rightPct?: number;
  bottomPct?: number;
  leftPct?: number;
  rangeText?: string;
}

function clampMarginPct(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(45, value));
}

export async function cropPdfFile(
  file: File,
  options: CropPdfOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(12, "Validating PDF pages...");
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: false });
  const totalPages = doc.getPageCount();

  const topPct = clampMarginPct(options.topPct ?? 6);
  const rightPct = clampMarginPct(options.rightPct ?? 6);
  const bottomPct = clampMarginPct(options.bottomPct ?? 6);
  const leftPct = clampMarginPct(options.leftPct ?? 6);

  if (leftPct + rightPct >= 90 || topPct + bottomPct >= 90) {
    throw new Error("Combined opposite crop margins must stay under 90% of page dimensions.");
  }

  let targetPages: number[] = Array.from({ length: totalPages }, (_, i) => i + 1);
  if (options.rangeText?.trim()) {
    targetPages = parsePageRanges(options.rangeText.trim(), totalPages);
    if (targetPages.length === 0) {
      throw new Error("Please specify at least one valid page number to crop.");
    }
  }

  onProgress?.(45, `Cropping ${targetPages.length} of ${totalPages} page(s) losslessly...`);
  const pages = doc.getPages();

  for (const pNum of targetPages) {
    throwIfAborted(signal);
    const page = pages[pNum - 1];
    if (!page) continue;

    const geom = getVisualPageGeometry(page);
    const mapped = mapVisualCropMargins(geom.rotation, {
      topPct,
      rightPct,
      bottomPct,
      leftPct,
    });

    const cropLeft = geom.cropW * (mapped.pdfLeftPct / 100);
    const cropRight = geom.cropW * (mapped.pdfRightPct / 100);
    const cropBottom = geom.cropH * (mapped.pdfBottomPct / 100);
    const cropTop = geom.cropH * (mapped.pdfTopPct / 100);

    const newX = geom.cropX + cropLeft;
    const newY = geom.cropY + cropBottom;
    const newWidth = Math.max(24, geom.cropW - cropLeft - cropRight);
    const newHeight = Math.max(24, geom.cropH - cropTop - cropBottom);

    page.setCropBox(newX, newY, newWidth, newHeight);
    page.setMediaBox(newX, newY, newWidth, newHeight);
  }

  throwIfAborted(signal);
  onProgress?.(90, "Saving cropped PDF...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });
  const baseName = stripExtension(file.name);

  onProgress?.(100, "Cropped PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${baseName}-cropped.pdf`,
    summary: `Cropped margins on ${targetPages.length} of ${totalPages} page(s) losslessly (vector text & links preserved).`,
    stats: [
      { label: "Pages Cropped", value: `${targetPages.length} / ${totalPages}` },
      { label: "Margins (T/R/B/L)", value: `${topPct}%/${rightPct}%/${bottomPct}%/${leftPct}%` },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}
