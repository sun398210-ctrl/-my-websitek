import { PDFDocument } from "pdf-lib";
import { loadPdfLibChecked, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(bytes, { allowEncrypted: false });
  return doc.getPageCount();
}

export async function mergePdfFiles(
  files: File[],
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (files.length < 2) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }

  throwIfAborted(signal);
  onProgress?.(8, "Initializing merged PDF...");
  const mergedPdf = await PDFDocument.create();
  mergedPdf.setCreator("PDF-Converter7");
  mergedPdf.setProducer("PDF-Converter7 Browser Merger");

  let totalPages = 0;
  let totalInputSize = 0;

  for (let i = 0; i < files.length; i++) {
    throwIfAborted(signal);
    const file = files[i];
    totalInputSize += file.size;
    const pct = 12 + Math.round(((i + 1) / files.length) * 76);
    onProgress?.(pct, `Merging "${file.name}" (${i + 1}/${files.length})...`);

    const bytes = await readValidPdfBuffer(file);
    const srcPdf = await loadPdfLibChecked(bytes, { allowEncrypted: false });

    if (i === 0) {
      const title = srcPdf.getTitle();
      const author = srcPdf.getAuthor();
      const subject = srcPdf.getSubject();
      if (title) mergedPdf.setTitle(title);
      if (author) mergedPdf.setAuthor(author);
      if (subject) mergedPdf.setSubject(subject);
    }

    const copiedPages = await mergedPdf.copyPages(
      srcPdf,
      srcPdf.getPageIndices()
    );

    for (const page of copiedPages) {
      mergedPdf.addPage(page);
      totalPages += 1;
    }
  }

  throwIfAborted(signal);
  onProgress?.(94, "Finalizing merged PDF...");
  const outBytes = await mergedPdf.save({ useObjectStreams: true });
  const blob = new Blob([outBytes.slice()], { type: "application/pdf" });
  const filename = `${stripExtension(files[0].name)}-merged.pdf`;

  onProgress?.(100, "Merge complete");

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Merged ${files.length} PDF files (${totalPages} total pages) losslessly.`,
    stats: [
      { label: "Files Merged", value: String(files.length) },
      { label: "Total Pages", value: String(totalPages) },
      { label: "Merged Size", value: `${formatBytes(blob.size)} (from ${formatBytes(totalInputSize)})` },
    ],
  };
}
