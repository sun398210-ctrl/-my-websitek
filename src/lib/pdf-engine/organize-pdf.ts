import { PDFDocument, degrees } from "pdf-lib";
import { loadPdfLibChecked, readValidPdfBuffer } from "./shared";
import { parsePageRanges, splitPdfFile } from "./split-pdf";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface OrganizedPageSpec {
  fileIndex: number;
  pageIndex: number; // 0-based; -1 for blank page
  rotationDeg?: number; // additional rotation 0, 90, 180, 270
  isBlank?: boolean;
}

export async function organizePdfPages(
  files: File[],
  specs: OrganizedPageSpec[],
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please upload at least one PDF file.");
  }
  if (specs.length === 0) {
    throw new Error("Your organized document must keep at least 1 page.");
  }

  throwIfAborted(signal);
  onProgress?.(12, "Loading source PDF documents...");
  const srcDocs: PDFDocument[] = [];
  for (const f of files) {
    throwIfAborted(signal);
    const buf = await readValidPdfBuffer(f);
    srcDocs.push(await loadPdfLibChecked(buf, { allowEncrypted: false }));
  }

  const outPdf = await PDFDocument.create();
  outPdf.setCreator("PDF-Converter7");
  outPdf.setProducer("PDF-Converter7 Page Organizer");
  const title = srcDocs[0].getTitle();
  const author = srcDocs[0].getAuthor();
  if (title) outPdf.setTitle(title);
  if (author) outPdf.setAuthor(author);

  // Use first real page dimensions as template for inserted blank pages
  let defaultSize: [number, number] = [595.28, 841.89];
  if (srcDocs[0]?.getPageCount() > 0) {
    const s = srcDocs[0].getPage(0).getSize();
    defaultSize = [s.width, s.height];
  }

  for (let i = 0; i < specs.length; i++) {
    throwIfAborted(signal);
    const spec = specs[i];
    const pct = 20 + Math.round(((i + 1) / specs.length) * 68);
    onProgress?.(pct, `Assembling page ${i + 1} of ${specs.length}...`);

    if (spec.isBlank || spec.pageIndex < 0) {
      const prevPage = outPdf.getPageCount() > 0 ? outPdf.getPage(outPdf.getPageCount() - 1).getSize() : null;
      outPdf.addPage(prevPage ? [prevPage.width, prevPage.height] : defaultSize);
      continue;
    }

    const src = srcDocs[spec.fileIndex] ?? srcDocs[0];
    if (spec.pageIndex < 0 || spec.pageIndex >= src.getPageCount()) {
      continue;
    }
    const [copied] = await outPdf.copyPages(src, [spec.pageIndex]);
    if (spec.rotationDeg && spec.rotationDeg % 360 !== 0) {
      const current = copied.getRotation().angle;
      copied.setRotation(degrees((current + spec.rotationDeg + 360) % 360));
    }
    outPdf.addPage(copied);
  }

  if (outPdf.getPageCount() === 0) {
    throw new Error("No valid pages were selected for export.");
  }

  throwIfAborted(signal);
  onProgress?.(94, "Saving organized PDF...");
  const bytes = await outPdf.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });
  const baseName = stripExtension(files[0].name);

  onProgress?.(100, "Organized PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${baseName}-organized.pdf`,
    summary: `Built an organized ${outPdf.getPageCount()}-page PDF losslessly.`,
    stats: [
      { label: "Output Pages", value: String(outPdf.getPageCount()) },
      { label: "Source Files", value: String(files.length) },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

export interface RotatePdfOptions {
  angle?: 90 | 180 | 270;
  selectedPages?: number[]; // 1-based; empty => all pages
  pageRotations?: Record<number, number>; // 1-based -> delta degrees
}

export async function rotatePdfFile(
  file: File,
  options: RotatePdfOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(15, "Loading PDF...");
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: false });
  const totalPages = doc.getPageCount();
  const hasPerPageMap =
    options.pageRotations !== undefined && Object.keys(options.pageRotations).length > 0;

  if (options.pageRotations !== undefined && !hasPerPageMap && options.angle === undefined) {
    throw new Error(
      "Rotate at least one page (or use Rotate All Left / Right) before saving."
    );
  }

  const defaultDelta = options.angle ?? 90;

  let rotatedCount = 0;
  for (let p = 1; p <= totalPages; p++) {
    const perPage = hasPerPageMap ? options.pageRotations?.[p] : undefined;
    const shouldRotateAll =
      !hasPerPageMap &&
      (!options.selectedPages ||
        options.selectedPages.length === 0 ||
        options.selectedPages.includes(p));

    const delta = perPage ?? (shouldRotateAll ? defaultDelta : 0);
    if (delta % 360 !== 0) {
      const page = doc.getPage(p - 1);
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + delta + 360) % 360));
      rotatedCount += 1;
    }
  }

  throwIfAborted(signal);
  onProgress?.(85, "Saving rotated PDF...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Rotation saved");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-rotated.pdf`,
    summary: `Permanently rotated ${rotatedCount} of ${totalPages} page(s).`,
    stats: [
      { label: "Rotated Pages", value: String(rotatedCount) },
      { label: "Total Pages", value: String(totalPages) },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

export async function extractPdfPagesTool(
  file: File,
  selectedPages: number[],
  rangeText?: string,
  onProgress?: ProgressCallback,
  separateFiles = false,
  signal?: AbortSignal
): Promise<ConversionResult> {
  return splitPdfFile(
    file,
    { mode: "extract", selectedPages, rangeText, separateFiles },
    onProgress,
    signal
  );
}

export async function deletePdfPagesTool(
  file: File,
  pagesToDelete: number[],
  rangeText?: string,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(12, "Loading PDF...");
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: false });
  const totalPages = doc.getPageCount();

  let removeSet = new Set(pagesToDelete);
  if (rangeText && rangeText.trim().length > 0) {
    removeSet = new Set(parsePageRanges(rangeText, totalPages));
  }

  const keepIndices: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (!removeSet.has(p)) keepIndices.push(p - 1);
  }

  if (keepIndices.length === 0) {
    throw new Error(
      "Cannot delete every page in the document. At least 1 page must remain."
    );
  }
  if (keepIndices.length === totalPages) {
    throw new Error("Select at least one page to delete.");
  }

  throwIfAborted(signal);
  onProgress?.(60, `Removing ${totalPages - keepIndices.length} page(s)...`);
  const outDoc = await PDFDocument.create();
  const title = doc.getTitle();
  if (title) outDoc.setTitle(title);
  const copied = await outDoc.copyPages(doc, keepIndices);
  copied.forEach((p) => outDoc.addPage(p));

  const bytes = await outDoc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Pages deleted");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-trimmed.pdf`,
    summary: `Removed ${totalPages - keepIndices.length} page(s); saved ${keepIndices.length} remaining pages.`,
    stats: [
      { label: "Removed", value: String(totalPages - keepIndices.length) },
      { label: "Remaining", value: String(keepIndices.length) },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

export async function reorderPdfPagesTool(
  file: File,
  newOrderOneBased: number[],
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const specs: OrganizedPageSpec[] = newOrderOneBased.map((p) => ({
    fileIndex: 0,
    pageIndex: p - 1,
  }));
  const res = await organizePdfPages([file], specs, onProgress, signal);
  return {
    ...res,
    primaryFilename: `${stripExtension(file.name)}-reordered.pdf`,
    summary: `Reordered ${specs.length} pages losslessly.`,
  };
}

export async function duplicatePdfPagesTool(
  file: File,
  pageOrderOneBased: number[],
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const specs: OrganizedPageSpec[] = pageOrderOneBased.map((p) => ({
    fileIndex: 0,
    pageIndex: p - 1,
  }));
  const res = await organizePdfPages([file], specs, onProgress, signal);
  return {
    ...res,
    primaryFilename: `${stripExtension(file.name)}-duplicated.pdf`,
    summary: `Created ${specs.length}-page PDF with duplicated pages.`,
  };
}
