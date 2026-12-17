import type * as PdfJsType from "pdfjs-dist";
import { getPdfJs } from "./pdfjs-loader";
import { canvasToBlob, createWorkingCanvas, disposeCanvas } from "./shared";

export interface ExtractedPdfBitmap {
  pageNumber: number;
  indexOnPage: number;
  width: number;
  height: number;
  blob: Blob;
  bytes: Uint8Array;
  format: "png" | "jpg" | "webp";
}

interface PdfJsImageObj {
  width?: number;
  height?: number;
  data?: Uint8ClampedArray | Uint8Array;
  bitmap?: ImageBitmap;
  kind?: number;
}

function resolvePdfJsObj(
  pool: { has?: (name: string) => boolean; get: (name: string, cb?: (data: unknown) => void) => unknown },
  objName: string
): Promise<PdfJsImageObj | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 1200);
    try {
      if (typeof pool.has === "function" && !pool.has(objName)) {
        clearTimeout(timer);
        resolve(null);
        return;
      }
      const immediate = pool.get(objName, (data: unknown) => {
        clearTimeout(timer);
        resolve((data as PdfJsImageObj) ?? null);
      });
      if (immediate && typeof immediate === "object" && "width" in immediate) {
        clearTimeout(timer);
        resolve(immediate as PdfJsImageObj);
      }
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

function imageDataToRgba(imgData: PdfJsImageObj): Uint8ClampedArray | null {
  const w = imgData.width ?? 0;
  const h = imgData.height ?? 0;
  const raw = imgData.data;
  if (!raw || w <= 0 || h <= 0) return null;

  const rgba = new Uint8ClampedArray(w * h * 4);
  if (raw.length === w * h * 4) {
    rgba.set(raw);
    return rgba;
  }
  if (raw.length === w * h * 3) {
    for (let px = 0, src = 0; px < rgba.length; px += 4, src += 3) {
      rgba[px] = raw[src];
      rgba[px + 1] = raw[src + 1];
      rgba[px + 2] = raw[src + 2];
      rgba[px + 3] = 255;
    }
    return rgba;
  }
  if (raw.length === w * h) {
    for (let px = 0, src = 0; px < rgba.length; px += 4, src += 1) {
      const g = raw[src];
      rgba[px] = g;
      rgba[px + 1] = g;
      rgba[px + 2] = g;
      rgba[px + 3] = 255;
    }
    return rgba;
  }
  // 1-bit monochrome (GRAYSCALE_1BPP) packed MSB first per scanline
  const stride = Math.ceil(w / 8);
  if (raw.length === stride * h) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const byteVal = raw[y * stride + (x >> 3)];
        const bit = (byteVal >> (7 - (x & 7))) & 1;
        const g = bit ? 255 : 0;
        const idx = (y * w + x) * 4;
        rgba[idx] = g;
        rgba[idx + 1] = g;
        rgba[idx + 2] = g;
        rgba[idx + 3] = 255;
      }
    }
    return rgba;
  }

  return null;
}

export async function extractPageEmbeddedImages(
  page: PdfJsType.PDFPageProxy,
  pageNumber: number,
  format: "png" | "jpg" | "webp" = "png",
  quality = 0.9,
  maxImagesPerPage = 16
): Promise<ExtractedPdfBitmap[]> {
  if (typeof document === "undefined" && typeof OffscreenCanvas === "undefined") {
    return [];
  }

  const pdfjs = await getPdfJs();
  const OPS = pdfjs.OPS;
  const opList = await page.getOperatorList();
  const mime =
    format === "jpg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";

  const results: ExtractedPdfBitmap[] = [];
  const seenNames = new Set<string>();
  let idxOnPage = 0;

  for (let i = 0; i < opList.fnArray.length && results.length < maxImagesPerPage; i++) {
    const fn = opList.fnArray[i];
    if (fn !== OPS.paintImageXObject && fn !== OPS.paintInlineImageXObject) {
      continue;
    }

    let imgData: PdfJsImageObj | null = null;
    if (fn === OPS.paintImageXObject) {
      const objName = String(opList.argsArray[i]?.[0] ?? "");
      if (!objName || seenNames.has(objName)) continue;
      seenNames.add(objName);
      if (objName.startsWith("g_")) {
        imgData = await resolvePdfJsObj(
          page.commonObjs as unknown as Parameters<typeof resolvePdfJsObj>[0],
          objName
        );
      } else {
        imgData = await resolvePdfJsObj(
          page.objs as unknown as Parameters<typeof resolvePdfJsObj>[0],
          objName
        );
      }
    } else {
      imgData = (opList.argsArray[i]?.[0] as PdfJsImageObj) ?? null;
    }

    if (!imgData || !imgData.width || !imgData.height) continue;

    // Skip tiny 1x1 spacer pixels
    if (imgData.width <= 2 && imgData.height <= 2) continue;

    const canvas = createWorkingCanvas(imgData.width, imgData.height);
    const ctx = canvas.getContext("2d") as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (!ctx) {
      disposeCanvas(canvas);
      continue;
    }

    let drew = false;
    if (imgData.bitmap) {
      if (format === "jpg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, imgData.width, imgData.height);
      }
      ctx.drawImage(imgData.bitmap, 0, 0);
      drew = true;
    } else {
      const rgba = imageDataToRgba(imgData);
      if (rgba) {
        if (format === "jpg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, imgData.width, imgData.height);
        }
        const imageDataObj = new ImageData(
          new Uint8ClampedArray(rgba),
          imgData.width,
          imgData.height
        );
        ctx.putImageData(imageDataObj, 0, 0);
        drew = true;
      }
    }

    if (!drew) {
      disposeCanvas(canvas);
      continue;
    }

    idxOnPage += 1;
    const blob = await canvasToBlob(canvas, mime, format === "png" ? undefined : quality);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    results.push({
      pageNumber,
      indexOnPage: idxOnPage,
      width: imgData.width,
      height: imgData.height,
      blob,
      bytes,
      format,
    });
    disposeCanvas(canvas);
  }

  return results;
}
