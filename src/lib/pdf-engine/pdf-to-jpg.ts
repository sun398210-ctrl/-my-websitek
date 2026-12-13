import { getPdfJs, loadPdfJsDocument } from "./pdfjs-loader";
import { bundleItemsToZip, canvasToBlob, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";

export type PdfImageFormat = "jpg" | "png" | "webp";

export interface PdfToImageOptions {
  format?: PdfImageFormat;
  scale?: number; // 1 = 72 DPI, 2 = 144 DPI, 3 = 216 DPI
  quality?: number;
  transparent?: boolean;
  extractEmbeddedOnly?: boolean;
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
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const format = options.format ?? "jpg";
  const scale = options.scale ?? 2;
  const quality = options.quality ?? 0.9;
  const transparent = format === "png" && Boolean(options.transparent);
  const baseName = stripExtension(file.name);

  onProgress?.(8, "Validating and loading PDF pages...");
  const buffer = await readValidPdfBuffer(file);
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;

  if (options.extractEmbeddedOnly) {
    return extractEmbeddedImagesFromPdf(pdf, baseName, format, quality, onProgress);
  }

  const mime = MIME_BY_FORMAT[format];
  const items: GeneratedOutputItem[] = [];
  let totalImageBytes = 0;

  for (let p = 1; p <= totalPages; p++) {
    const pct = 12 + Math.round((p / totalPages) * 76);
    onProgress?.(pct, `Rendering page ${p} of ${totalPages} to ${format.toUpperCase()}...`);

    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to initialize 2D canvas context.");
    }

    if (!transparent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({
      canvas,
      canvasContext: ctx,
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
      previewUrl: URL.createObjectURL(blob),
      meta: `${canvas.width}×${canvas.height} · ${formatBytes(blob.size)}`,
    });

    canvas.width = 0;
    canvas.height = 0;
  }

  await pdf.destroy();

  if (items.length === 1) {
    onProgress?.(100, `${format.toUpperCase()} ready`);
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Rendered 1 page at ${Math.round(scale * 72)} DPI (${items[0].meta}).`,
      stats: [
        { label: "Pages", value: "1" },
        { label: "Format", value: format.toUpperCase() },
        { label: "Resolution", value: `${Math.round(scale * 72)} DPI` },
        { label: "Image Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  onProgress?.(92, `Bundling ${format.toUpperCase()} pages into ZIP...`);
  const zipBlob = await bundleItemsToZip(items);
  onProgress?.(100, `All ${format.toUpperCase()} pages ready`);

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-${format}-pages.zip`,
    summary: `Rendered ${totalPages} pages at ${Math.round(scale * 72)} DPI as ${format.toUpperCase()}. Download all as ZIP or save individual pages below.`,
    stats: [
      { label: "Pages", value: String(totalPages) },
      { label: "Format", value: format.toUpperCase() },
      { label: "Resolution", value: `${Math.round(scale * 72)} DPI` },
      { label: "Total Size", value: formatBytes(totalImageBytes) },
    ],
    items,
  };
}

async function extractEmbeddedImagesFromPdf(
  pdf: Awaited<ReturnType<typeof loadPdfJsDocument>>,
  baseName: string,
  format: PdfImageFormat,
  quality: number,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const pdfjs = await getPdfJs();
  const OPS = pdfjs.OPS;
  const totalPages = pdf.numPages;
  const items: GeneratedOutputItem[] = [];
  const seenNames = new Set<string>();
  const mime = MIME_BY_FORMAT[format];
  let totalBytes = 0;

  for (let p = 1; p <= totalPages; p++) {
    const pct = 15 + Math.round((p / totalPages) * 70);
    onProgress?.(pct, `Scanning page ${p} of ${totalPages} for embedded images...`);

    const page = await pdf.getPage(p);
    // Ensure page operator list & resources are resolved
    const opList = await page.getOperatorList();
    let imgIndex = 0;

    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      if (
        fn !== OPS.paintImageXObject &&
        fn !== OPS.paintInlineImageXObject
      ) {
        continue;
      }

      let imgData: {
        width?: number;
        height?: number;
        data?: Uint8ClampedArray | Uint8Array;
        bitmap?: ImageBitmap;
        kind?: number;
      } | null = null;

      try {
        if (fn === OPS.paintImageXObject) {
          const objName = String(opList.argsArray[i]?.[0] ?? "");
          const key = `${p}:${objName}`;
          if (!objName || seenNames.has(key)) continue;
          seenNames.add(key);
          imgData = await new Promise((resolve) => {
            page.objs.get(objName, (data: unknown) => {
              resolve(data as typeof imgData);
            });
          });
        } else {
          imgData = opList.argsArray[i]?.[0] as typeof imgData;
        }
      } catch {
        imgData = null;
      }

      if (!imgData || !imgData.width || !imgData.height) continue;

      const canvas = document.createElement("canvas");
      canvas.width = imgData.width;
      canvas.height = imgData.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;

      if (imgData.bitmap) {
        ctx.drawImage(imgData.bitmap, 0, 0);
      } else if (imgData.data) {
        const w = imgData.width;
        const h = imgData.height;
        const raw = imgData.data;
        const rgba = new Uint8ClampedArray(w * h * 4);
        if (raw.length === w * h * 4) {
          rgba.set(raw);
        } else if (raw.length === w * h * 3) {
          for (let px = 0, src = 0; px < rgba.length; px += 4, src += 3) {
            rgba[px] = raw[src];
            rgba[px + 1] = raw[src + 1];
            rgba[px + 2] = raw[src + 2];
            rgba[px + 3] = 255;
          }
        } else if (raw.length === w * h) {
          for (let px = 0, src = 0; px < rgba.length; px += 4, src += 1) {
            const g = raw[src];
            rgba[px] = g;
            rgba[px + 1] = g;
            rgba[px + 2] = g;
            rgba[px + 3] = 255;
          }
        } else {
          canvas.width = 0;
          canvas.height = 0;
          continue;
        }
        ctx.putImageData(new ImageData(rgba, w, h), 0, 0);
      } else {
        canvas.width = 0;
        canvas.height = 0;
        continue;
      }

      imgIndex += 1;
      const blob = await canvasToBlob(
        canvas,
        mime,
        format === "png" ? undefined : quality
      );
      totalBytes += blob.size;
      items.push({
        name: `${baseName}-p${p}-img${imgIndex}.${format}`,
        blob,
        previewUrl: URL.createObjectURL(blob),
        meta: `${imgData.width}×${imgData.height} · ${formatBytes(blob.size)}`,
      });
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  await pdf.destroy();

  if (items.length === 0) {
    throw new Error(
      "No embedded raster photos/images were found in this PDF (it may contain only vector text/shapes). Switch to 'Export Pages as Images' mode to render pages as JPG, PNG, or WebP."
    );
  }

  if (items.length === 1) {
    onProgress?.(100, "Extracted 1 embedded image");
    return {
      primaryBlob: items[0].blob,
      primaryFilename: items[0].name,
      summary: `Extracted 1 embedded image from ${totalPages} page(s).`,
      stats: [
        { label: "Images Extracted", value: "1" },
        { label: "Format", value: format.toUpperCase() },
        { label: "Image Size", value: formatBytes(items[0].blob.size) },
      ],
      items,
    };
  }

  onProgress?.(92, "Zipping extracted embedded images...");
  const zipBlob = await bundleItemsToZip(items);
  onProgress?.(100, "All embedded images extracted");

  return {
    primaryBlob: zipBlob,
    primaryFilename: `${baseName}-embedded-images.zip`,
    summary: `Extracted ${items.length} embedded images across ${totalPages} pages.`,
    stats: [
      { label: "Images Extracted", value: String(items.length) },
      { label: "Pages Scanned", value: String(totalPages) },
      { label: "Total Size", value: formatBytes(totalBytes) },
    ],
    items,
  };
}

export async function convertPdfToJpg(
  file: File,
  options: PdfToJpgOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  return convertPdfToImages(file, { ...options, format: "jpg" }, onProgress);
}

export async function convertPdfToPng(
  file: File,
  options: Omit<PdfToImageOptions, "format"> = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  return convertPdfToImages(file, { ...options, format: "png" }, onProgress);
}
