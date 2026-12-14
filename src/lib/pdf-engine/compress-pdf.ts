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

export type CompressionLevel = "recommended" | "extreme" | "lossless" | "target";

export interface CompressPdfOptions {
  level: CompressionLevel;
  targetMaxKb?: number;
}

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

async function renderScaledCompressedBytes(
  originalBuffer: ArrayBuffer,
  scale: number,
  quality: number,
  onProgress?: ProgressCallback
): Promise<Uint8Array> {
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
  return rebuiltPdf.save({ useObjectStreams: true });
}

async function compressSinglePdf(
  file: File,
  options: CompressPdfOptions,
  onProgress?: ProgressCallback
): Promise<{
  blob: Blob;
  filename: string;
  originalSize: number;
  pageCount: number;
  methodUsed: string;
}> {
  const level = options.level;
  const originalBuffer = await readValidPdfBuffer(file);
  const originalSize = file.size;
  const baseName = stripExtension(file.name);

  onProgress?.(20, `Compacting PDF objects for ${file.name}...`);
  const losslessBytes = await runLosslessRepack(originalBuffer);

  let bestBytes: Uint8Array = losslessBytes;
  let methodUsed = "Lossless vector compaction";

  const srcDocMeta = await loadPdfLibChecked(originalBuffer, { allowEncrypted: true });
  const pageCount = srcDocMeta.getPageCount();

  if (level === "target" && options.targetMaxKb && options.targetMaxKb > 0) {
    const targetBytes = Math.round(options.targetMaxKb * 1024);
    if (losslessBytes.byteLength <= targetBytes) {
      bestBytes = losslessBytes;
      methodUsed = `Lossless vector (under ${options.targetMaxKb} KB target)`;
    } else if (typeof document !== "undefined") {
      const steps: Array<[number, number]> = [
        [1.35, 0.74],
        [1.15, 0.62],
        [0.95, 0.48],
        [0.8, 0.36],
        [0.68, 0.25],
        [0.55, 0.18],
      ];
      let matched = false;
      for (let i = 0; i < steps.length; i++) {
        const [scale, quality] = steps[i];
        onProgress?.(
          30 + Math.round((i / steps.length) * 60),
          `Fitting under ${options.targetMaxKb} KB (pass ${i + 1}/${steps.length})...`
        );
        const candidate = await renderScaledCompressedBytes(originalBuffer, scale, quality);
        if (candidate.byteLength < bestBytes.byteLength) {
          bestBytes = candidate;
        }
        if (candidate.byteLength <= targetBytes) {
          bestBytes = candidate;
          methodUsed = `Target size fit (<= ${options.targetMaxKb} KB)`;
          matched = true;
          break;
        }
      }
      if (!matched && bestBytes !== losslessBytes) {
        methodUsed = `Closest achievable size (${formatBytes(bestBytes.byteLength)} vs ${options.targetMaxKb} KB target)`;
      }
    }
  } else if (level !== "lossless") {
    const scale = level === "extreme" ? 1.0 : 1.35;
    const quality = level === "extreme" ? 0.5 : 0.72;

    onProgress?.(30, `Optimizing pages for ${file.name}...`);
    const rasterBytes = await renderScaledCompressedBytes(
      originalBuffer,
      scale,
      quality,
      onProgress
    );
    if (rasterBytes.byteLength < bestBytes.byteLength) {
      bestBytes = rasterBytes;
      methodUsed =
        level === "extreme"
          ? "Maximum bitmap compression"
          : "Balanced bitmap compression";
    }
  }

  let finalBlob: Blob;
  if (bestBytes.byteLength < originalSize || level === "target") {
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

function normalizeCompressOptions(
  levelOrOptions: CompressionLevel | CompressPdfOptions
): CompressPdfOptions {
  return typeof levelOrOptions === "string"
    ? { level: levelOrOptions }
    : levelOrOptions;
}

export async function compressPdfFile(
  file: File,
  levelOrOptions: CompressionLevel | CompressPdfOptions = "recommended",
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(10, "Analyzing PDF structure...");
  const opts = normalizeCompressOptions(levelOrOptions);
  const res = await compressSinglePdf(file, opts, onProgress);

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
        : `This PDF is already tightly optimized (${formatBytes(res.blob.size)}). Kept smallest valid file.`,
    stats: [
      { label: "Original Size", value: formatBytes(res.originalSize) },
      { label: "Compressed Size", value: formatBytes(res.blob.size) },
      { label: "Saved", value: `${savedPct}% (${res.pageCount} pages)` },
    ],
  };
}

export async function compressPdfBatch(
  files: File[],
  levelOrOptions: CompressionLevel | CompressPdfOptions = "recommended",
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please select at least one PDF file.");
  }
  const opts = normalizeCompressOptions(levelOrOptions);
  if (files.length === 1) {
    return compressPdfFile(files[0], opts, onProgress);
  }

  const items: GeneratedOutputItem[] = [];
  let totalOriginal = 0;
  let totalCompressed = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const basePct = Math.round((i / files.length) * 88);
    onProgress?.(Math.max(6, basePct), `Compressing ${i + 1}/${files.length}: ${file.name}...`);
    const res = await compressSinglePdf(file, opts);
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
