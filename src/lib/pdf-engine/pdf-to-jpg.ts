import { extractPageEmbeddedImages } from "./pdf-image-extractor";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  bundleItemsToZip,
  canvasToBlob,
  createWorkingCanvas,
  disposeCanvas,
  readValidPdfBuffer,
} from "./shared";
import { parsePageRanges } from "./split-pdf";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";

export type PdfImageFormat = "jpg" | "png" | "webp";

export interface PdfToImageOptions {
  format?: PdfImageFormat;
  scale?: number; // 1 = 72 DPI, 2 = 144 DPI, 3 = 216 DPI, 4.17 = 300 DPI
  quality?: number;
  transparent?: boolean;
  extractEmbeddedOnly?: boolean;
  fallbackToPages?: boolean;
  pageRange?: string;
}

export type PdfToJpgOptions = PdfToImageOptions;

const MIME_BY_FORMAT: Record<PdfImageFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function convertPdfToImages(
  file: File,
  options: PdfToImageOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const format = options.format ?? "jpg";
  const scale = options.scale ?? 2;
  const quality = options.quality ?? 0.9;
  const transparent = format === "png" && Boolean(options.transparent);
  const baseName = stripExtension(file.name);

  throwIfAborted(signal);
  onProgress?.(8, "Validating and loading PDF pages...");
  const buffer = await readValidPdfBuffer(file);
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;

  let targetPages = Array.from({ length: totalPages }, (_, i) => i + 1);
  if (options.pageRange?.trim()) {
    targetPages = parsePageRanges(options.pageRange.trim(), totalPages);
    if (targetPages.length === 0) {
      await pdf.destroy();
      throw new Error("Please enter a valid page range (e.g., 1-3, 5).");
    }
  }

  if (options.extractEmbeddedOnly) {
    try {
      const embeddedResult = await extractEmbeddedImagesFromPdf(
        pdf,
        targetPages,
        baseName,
        format,
        quality,
        onProgress,
        signal
      );
      if (embeddedResult) {
        await pdf.destroy();
        return embeddedResult;
      }
      if (options.fallbackToPages === false) {
        await pdf.destroy();
        throw new Error(
          "No embedded raster photos/images were found in this PDF (it contains only vector text/shapes). Switch to 'Render Full Pages' mode to export pages as JPG, PNG, or WebP."
        );
      }
    } catch (err) {
      await pdf.destroy();
      throw err;
    }
  }

  const mime = MIME_BY_FORMAT[format];
  const items: GeneratedOutputItem[] = [];
  let totalImageBytes = 0;

  try {
    for (let idx = 0; idx < targetPages.length; idx++) {
      throwIfAborted(signal);
      const p = targetPages[idx];
      const pct = 12 + Math.round(((idx + 1) / targetPages.length) * 76);
      onProgress?.(pct, `Rendering page ${p} (${idx + 1}/${targetPages.length}) to ${format.toUpperCase()}...`);

      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale });

      const canvas = createWorkingCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext("2d") as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!ctx) {
        disposeCanvas(canvas);
        throw new Error("Unable to initialize 2D canvas context.");
      }

      if (!transparent) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({
        canvas: canvas as HTMLCanvasElement,
        canvasContext: ctx as CanvasRenderingContext2D,
        viewport,
        background: transparent ? "rgba(0,0,0,0)" : "rgb(255,255,255)",
      }).promise;

      const blob = await canvasToBlob(
        canvas,
        mime,
        format === "png" ? undefined : quality
      );
      totalImageBytes += blob.size;

      const filename = `${baseName}-page-${p}.${format}`;
      items.push({
        name: filename,
        blob,
        previewUrl: typeof URL !== "undefined" ? URL.createObjectURL(blob) : undefined,
        meta: `${canvas.width}×${canvas.height} · ${formatBytes(blob.size)}`,
      });

      disposeCanvas(canvas);
    }
  } finally {
    await pdf.destroy();
  }

  const fallbackNote = options.extractEmbeddedOnly
    ? " Note: No separate embedded raster photos were found inside this vector PDF, so full pages were rendered cleanly instead."
    : "";

  const dpiLabel = `${Math.round(scale * 72)} DPI`;

  if (items.length === 1) {
    onProgress?.(100, `${format.toUpperCase()} ready`);
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Rendered page ${targetPages[0]} at ${dpiLabel} (${items[0].meta}).${fallbackNote}`,
      stats: [
        { label: "Pages", value: "1" },
        { label: "Format", value: format.toUpperCase() },
        { label: "Resolution", value: dpiLabel },
        { label: "Image Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  throwIfAborted(signal);
  onProgress?.(92, `Bundling ${format.toUpperCase()} pages into ZIP...`);
  const zipBlob = await bundleItemsToZip(items);
  onProgress?.(100, `All ${format.toUpperCase()} pages ready`);

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-${format}-pages.zip`,
    summary: `Rendered ${items.length} page(s) at ${dpiLabel} as ${format.toUpperCase()}. Download all as ZIP or save individual pages below.${fallbackNote}`,
    stats: [
      { label: "Pages", value: String(items.length) },
      { label: "Format", value: format.toUpperCase() },
      { label: "Resolution", value: dpiLabel },
      { label: "Total Size", value: formatBytes(totalImageBytes) },
    ],
    items,
  };
}

async function extractEmbeddedImagesFromPdf(
  pdf: Awaited<ReturnType<typeof loadPdfJsDocument>>,
  targetPages: number[],
  baseName: string,
  format: PdfImageFormat,
  quality: number,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult | null> {
  const items: GeneratedOutputItem[] = [];
  let totalBytes = 0;

  for (let idx = 0; idx < targetPages.length; idx++) {
    throwIfAborted(signal);
    const p = targetPages[idx];
    const pct = 15 + Math.round(((idx + 1) / targetPages.length) * 70);
    onProgress?.(pct, `Scanning page ${p} for embedded images...`);

    const page = await pdf.getPage(p);
    const bitmaps = await extractPageEmbeddedImages(page, p, format, quality, 32);
    for (const img of bitmaps) {
      totalBytes += img.blob.size;
      items.push({
        name: `${baseName}-p${p}-img${img.indexOnPage}.${format}`,
        blob: img.blob,
        previewUrl: typeof URL !== "undefined" ? URL.createObjectURL(img.blob) : undefined,
        meta: `${img.width}×${img.height} · ${formatBytes(img.blob.size)}`,
      });
    }
  }

  if (items.length === 0) {
    return null;
  }

  if (items.length === 1) {
    onProgress?.(100, "Extracted 1 embedded image");
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Extracted 1 embedded image from ${targetPages.length} scanned page(s).`,
      stats: [
        { label: "Images Extracted", value: "1" },
        { label: "Format", value: format.toUpperCase() },
        { label: "Image Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  throwIfAborted(signal);
  onProgress?.(92, "Zipping extracted embedded images...");
  const zipBlob = await bundleItemsToZip(items);
  onProgress?.(100, "All embedded images extracted");

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-embedded-images.zip`,
    summary: `Extracted ${items.length} embedded images across ${targetPages.length} page(s).`,
    stats: [
      { label: "Images Extracted", value: String(items.length) },
      { label: "Pages Scanned", value: String(targetPages.length) },
      { label: "Total Size", value: formatBytes(totalBytes) },
    ],
    items,
  };
}

export async function convertPdfToJpg(
  file: File,
  options: PdfToJpgOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  return convertPdfToImages(file, { ...options, format: "jpg" }, onProgress, signal);
}

export async function convertPdfToPng(
  file: File,
  options: Omit<PdfToImageOptions, "format"> = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  return convertPdfToImages(file, { ...options, format: "png" }, onProgress, signal);
}
