import JSZip from "jszip";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";

export interface PdfToJpgOptions {
  scale?: number; // 1 = 72 DPI, 2 = 144 DPI, 3 = 216 DPI
  quality?: number; // 0.6 - 0.95
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Browser failed to encode JPEG image."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

export async function convertPdfToJpg(
  file: File,
  options: PdfToJpgOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const scale = options.scale ?? 2;
  const quality = options.quality ?? 0.88;
  const baseName = stripExtension(file.name);

  onProgress?.(8, "Loading PDF pages...");
  const buffer = await file.arrayBuffer();
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;

  const items: GeneratedOutputItem[] = [];
  let totalImageBytes = 0;

  for (let p = 1; p <= totalPages; p++) {
    const pct = 12 + Math.round((p / totalPages) * 76);
    onProgress?.(pct, `Rendering page ${p} of ${totalPages} to JPG...`);

    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to initialize 2D canvas context.");
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
      background: "rgb(255,255,255)",
    }).promise;

    const blob = await canvasToJpegBlob(canvas, quality);
    totalImageBytes += blob.size;

    const filename = `${baseName}-page-${p}.jpg`;
    items.push({
      name: filename,
      blob,
      previewUrl: URL.createObjectURL(blob),
      meta: `${canvas.width}×${canvas.height} · ${formatBytes(blob.size)}`,
    });

    canvas.width = 0;
    canvas.height = 0;
  }

  await pdf.destroy();

  if (items.length === 1) {
    onProgress?.(100, "JPG ready");
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Rendered 1 page at ${Math.round(scale * 72)} DPI (${items[0].meta}).`,
      stats: [
        { label: "Pages", value: "1" },
        { label: "Resolution", value: `${Math.round(scale * 72)} DPI` },
        { label: "Image Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  onProgress?.(92, "Bundling JPG pages into ZIP archive...");
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.name, item.blob);
  }
  const zipBlob = await zip.generateAsync({ type: "blob" });

  onProgress?.(100, "All JPG pages ready");

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-jpg-pages.zip`,
    summary: `Rendered ${totalPages} pages at ${Math.round(scale * 72)} DPI. Download all as ZIP or save individual pages below.`,
    stats: [
      { label: "Pages", value: String(totalPages) },
      { label: "Resolution", value: `${Math.round(scale * 72)} DPI` },
      { label: "Total JPG Size", value: formatBytes(totalImageBytes) },
    ],
    items,
  };
}
