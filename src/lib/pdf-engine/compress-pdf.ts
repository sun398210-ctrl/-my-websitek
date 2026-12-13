import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  bundleItemsToZip,
  canvasToBlob,
  loadPdfLibChecked,
  readValidPdfBuffer,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";

export type CompressionLevel = "recommended" | "extreme" | "lossless";

async function runLosslessRepack(buffer: ArrayBuffer): Promise<Uint8Array> {
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: true });
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setProducer("PDF-Converter7");
  doc.setCreator("PDF-Converter7");
  return doc.save({ useObjectStreams: true, addDefaultPage: false });
}

async function compressSinglePdf(
  file: File,
  level: CompressionLevel,
  onProgress?: ProgressCallback
): Promise<{
  blob: Blob;
  filename: string;
  originalSize: number;
  pageCount: number;
  methodUsed: string;
}> {
  const originalBuffer = await readValidPdfBuffer(file);
  const originalSize = file.size;
  const baseName = stripExtension(file.name);

  onProgress?.(20, `Compacting PDF objects for ${file.name}...`);
  const losslessBytes = await runLosslessRepack(originalBuffer);

  let bestBytes: Uint8Array = losslessBytes;
  let methodUsed = "Lossless object compaction";

  const srcDocMeta = await loadPdfLibChecked(originalBuffer, { allowEncrypted: true });
  const pageCount = srcDocMeta.getPageCount();

  if (level !== "lossless") {
    const scale = level === "extreme" ? 1.0 : 1.35;
    const quality = level === "extreme" ? 0.5 : 0.72;

    onProgress?.(30, `Optimizing pages for ${file.name}...`);
    const pdf = await loadPdfJsDocument(originalBuffer);
    const rebuiltPdf = await PDFDocument.create();
    rebuiltPdf.setProducer("PDF-Converter7 Compressor");

    for (let p = 1; p <= pdf.numPages; p++) {
      const pct = 32 + Math.round((p / pdf.numPages) * 56);
      onProgress?.(pct, `Optimizing page ${p} of ${pdf.numPages}...`);

      const page = await pdf.getPage(p);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport: renderViewport,
        background: "rgb(255,255,255)",
      }).promise;

      const jpgBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const embedded = await rebuiltPdf.embedJpg(jpgBytes);
      const outPage = rebuiltPdf.addPage([
        baseViewport.width,
        baseViewport.height,
      ]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });

      canvas.width = 0;
      canvas.height = 0;
    }

    await pdf.destroy();

    const rasterBytes = await rebuiltPdf.save({ useObjectStreams: true });
    if (rasterBytes.byteLength < bestBytes.byteLength) {
      bestBytes = rasterBytes;
      methodUsed =
        level === "extreme"
          ? "Maximum visual compression"
          : "Balanced smart compression";
    }
  }

  let finalBlob: Blob;
  if (bestBytes.byteLength < originalSize) {
    finalBlob = new Blob([bestBytes.slice()], { type: "application/pdf" });
  } else {
    finalBlob = new Blob([originalBuffer.slice(0)], { type: "application/pdf" });
    methodUsed = "Already optimal (kept smallest valid PDF)";
  }

  return {
    blob: finalBlob,
    filename: `${baseName}-compressed.pdf`,
    originalSize,
    pageCount,
    methodUsed,
  };
}

export async function compressPdfFile(
  file: File,
  level: CompressionLevel = "recommended",
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(10, "Analyzing PDF structure...");
  const res = await compressSinglePdf(file, level, onProgress);

  const savedBytes = Math.max(0, res.originalSize - res.blob.size);
  const savedPct =
    res.originalSize > 0 ? Math.round((savedBytes / res.originalSize) * 100) : 0;

  onProgress?.(100, "Compression complete");

  return {
    primaryBlob: res.blob,
    primaryFilename: res.filename,
    summary:
      savedPct > 0
        ? `Reduced file size by ${savedPct}% (${formatBytes(res.originalSize)} → ${formatBytes(res.blob.size)}) using ${res.methodUsed.toLowerCase()}.`
        : `This PDF is already tightly optimized (${formatBytes(res.blob.size)}). Kept clean smallest valid file.`,
    stats: [
      { label: "Original Size", value: formatBytes(res.originalSize) },
      { label: "Compressed Size", value: formatBytes(res.blob.size) },
      { label: "Saved", value: `${savedPct}% (${res.pageCount} pages)` },
    ],
  };
}

export async function compressPdfBatch(
  files: File[],
  level: CompressionLevel = "recommended",
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please select at least one PDF file.");
  }
  if (files.length === 1) {
    return compressPdfFile(files[0], level, onProgress);
  }

  const items: GeneratedOutputItem[] = [];
  let totalOriginal = 0;
  let totalCompressed = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const basePct = Math.round((i / files.length) * 88);
    onProgress?.(Math.max(6, basePct), `Compressing ${i + 1}/${files.length}: ${file.name}...`);
    const res = await compressSinglePdf(file, level);
    totalOriginal += res.originalSize;
    totalCompressed += res.blob.size;
    const fileSavedPct =
      res.originalSize > 0
        ? Math.round(((res.originalSize - res.blob.size) / res.originalSize) * 100)
        : 0;
    items.push({
      name: res.filename,
      blob: res.blob,
      meta: `${formatBytes(res.originalSize)} → ${formatBytes(res.blob.size)} (${Math.max(0, fileSavedPct)}% saved)`,
    });
  }

  onProgress?.(94, "Bundling compressed PDFs into ZIP...");
  const zipBlob = await bundleItemsToZip(items);
  const totalSavedBytes = Math.max(0, totalOriginal - totalCompressed);
  const totalSavedPct =
    totalOriginal > 0 ? Math.round((totalSavedBytes / totalOriginal) * 100) : 0;

  onProgress?.(100, "Batch compression complete");

  return {
    primaryBlob: zipBlob,
    primaryFilename: "compressed-pdfs-batch.zip",
    summary: `Compressed ${files.length} PDFs (${formatBytes(totalOriginal)} → ${formatBytes(totalCompressed)}, ${totalSavedPct}% saved overall).`,
    stats: [
      { label: "Files Processed", value: String(files.length) },
      { label: "Original Total", value: formatBytes(totalOriginal) },
      { label: "Compressed Total", value: formatBytes(totalCompressed) },
      { label: "Saved", value: `${totalSavedPct}%` },
    ],
    items,
  };
}
