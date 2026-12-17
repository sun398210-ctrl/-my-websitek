import { PDFDocument, type PDFImage } from "pdf-lib";
import { canvasToBlob, createWorkingCanvas, disposeCanvas } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface JpgToPdfOptions {
  pageSize?: "fit" | "a4" | "letter";
  margin?: "none" | "small" | "medium";
  gridLayout?: "1-up" | "2-up" | "4-up";
  preservePngLossless?: boolean;
}

const PAGE_DIMENSIONS = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

const MARGINS = {
  none: 0,
  small: 24,
  medium: 48,
};

/**
 * Reads JPEG EXIF Orientation tag (1..8) from APP1 header so camera photos
 * taken in portrait/rotated orientation are oriented upright automatically.
 */
function readJpegExifOrientation(bytes: Uint8Array): number {
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  while (offset + 4 < bytes.length) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffe1) {
      if (offset + 10 >= bytes.length) return 1;
      // Check "Exif\0\0"
      if (view.getUint32(offset + 2, false) !== 0x45786966) return 1;
      const tiffStart = offset + 8;
      const little = view.getUint16(tiffStart, false) === 0x4949;
      const ifdOffset = view.getUint32(tiffStart + 4, little);
      const dirStart = tiffStart + ifdOffset;
      if (dirStart + 2 > bytes.length) return 1;
      const entries = view.getUint16(dirStart, little);
      for (let i = 0; i < entries; i++) {
        const entryOffset = dirStart + 2 + i * 12;
        if (entryOffset + 12 > bytes.length) break;
        if (view.getUint16(entryOffset, little) === 0x0112) {
          return view.getUint16(entryOffset + 8, little);
        }
      }
      return 1;
    }
    if ((marker & 0xff00) !== 0xff00) break;
    const segLen = view.getUint16(offset, false);
    if (segLen < 2) break;
    offset += segLen;
  }
  return 1;
}

async function decodeSvgInDom(file: File): Promise<{ bytes: Uint8Array; kind: "png" }> {
  if (typeof document === "undefined" || typeof Image === "undefined") {
    throw new Error("SVG rasterization requires a browser environment.");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode SVG "${file.name}".`));
      el.src = url;
    });
    const w = Math.max(1, img.naturalWidth || 1200);
    const h = Math.max(1, img.naturalHeight || 900);
    const scale = w < 800 ? 2 : 1;
    const canvas = createWorkingCanvas(w * scale, h * scale);
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | null;
    if (!ctx) {
      disposeCanvas(canvas);
      throw new Error("Could not create canvas context for SVG processing.");
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, "image/png");
    disposeCanvas(canvas);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: "png" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function normalizeImageBytes(
  file: File,
  preferPng: boolean
): Promise<{ bytes: Uint8Array; kind: "png" | "jpg" }> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".svg") || file.type.toLowerCase() === "image/svg+xml") {
    return decodeSvgInDom(file);
  }

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = createWorkingCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) {
    bitmap.close();
    disposeCanvas(canvas);
    throw new Error("Could not create canvas context for image processing.");
  }

  if (!preferPng) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const blob = await canvasToBlob(
    canvas,
    preferPng ? "image/png" : "image/jpeg",
    preferPng ? undefined : 0.92
  );
  disposeCanvas(canvas);
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    kind: preferPng ? "png" : "jpg",
  };
}

function isHeicFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return (
    lower.endsWith(".heic") ||
    lower.endsWith(".heif") ||
    mime === "image/heic" ||
    mime === "image/heif"
  );
}

async function decodeHeicImage(
  file: File,
  preferPng: boolean
): Promise<{ bytes: Uint8Array; kind: "png" | "jpg" }> {
  if (typeof window === "undefined") {
    throw new Error("HEIC/HEIF decoding executes locally inside a browser tab.");
  }
  // 1. Try native browser decoder first (works natively in Safari / iOS)
  if (typeof createImageBitmap === "function") {
    try {
      return await normalizeImageBytes(file, preferPng);
    } catch {
      // Fall through to heic2any WebAssembly decoder
    }
  }
  try {
    const mod = await import("heic2any");
    const convert = (mod.default ?? mod) as (opts: {
      blob: Blob;
      toType: string;
      quality?: number;
    }) => Promise<Blob | Blob[]>;
    const out = await convert({
      blob: file,
      toType: preferPng ? "image/png" : "image/jpeg",
      quality: 0.92,
    });
    const outBlob = Array.isArray(out) ? out[0] : out;
    if (!outBlob) {
      throw new Error("Decoded image output was empty.");
    }
    return {
      bytes: new Uint8Array(await outBlob.arrayBuffer()),
      kind: preferPng ? "png" : "jpg",
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Unable to decode HEIC/HEIF photo "${file.name}" (${msg || "unsupported or corrupted HEIC"}).`
    );
  }
}

async function embedAnyImage(
  pdfDoc: PDFDocument,
  file: File,
  preferPng: boolean
): Promise<PDFImage> {
  if (isHeicFile(file)) {
    const decoded = await decodeHeicImage(file, preferPng);
    return decoded.kind === "png"
      ? pdfDoc.embedPng(decoded.bytes)
      : pdfDoc.embedJpg(decoded.bytes);
  }

  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  const rawBytes = new Uint8Array(await file.arrayBuffer());

  try {
    if (mime === "image/png" || lower.endsWith(".png")) {
      return await pdfDoc.embedPng(rawBytes);
    }
    if (
      mime === "image/jpeg" ||
      mime === "image/jpg" ||
      lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg")
    ) {
      const exifOrientation = readJpegExifOrientation(rawBytes);
      // If standard upright orientation (1), embed raw JPEG bytes losslessly
      if (exifOrientation === 1 || typeof createImageBitmap === "undefined") {
        return await pdfDoc.embedJpg(rawBytes);
      }
      // Re-orient upright when EXIF Orientation !== 1
      const normalized = await normalizeImageBytes(file, false);
      return await pdfDoc.embedJpg(normalized.bytes);
    }
  } catch {
    // Fallback to canvas normalization below
  }

  const normalized = await normalizeImageBytes(file, preferPng);
  return normalized.kind === "png"
    ? pdfDoc.embedPng(normalized.bytes)
    : pdfDoc.embedJpg(normalized.bytes);
}

export async function convertJpgToPdf(
  files: File[],
  options: JpgToPdfOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please add at least one image file.");
  }

  for (const f of files) {
    if (f.size === 0) {
      throw new Error(`Image "${f.name}" is empty (0 bytes).`);
    }
  }

  throwIfAborted(signal);
  const pageSize = options.pageSize ?? "a4";
  const marginPt = MARGINS[options.margin ?? "small"];
  const grid = options.gridLayout ?? "1-up";
  const preferPng = Boolean(options.preservePngLossless);

  onProgress?.(8, "Creating PDF document...");
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setProducer("PDF-Converter7 Browser Converter");

  const embeddedList: PDFImage[] = [];
  for (let i = 0; i < files.length; i++) {
    throwIfAborted(signal);
    const pct = 12 + Math.round(((i + 1) / files.length) * 65);
    onProgress?.(pct, `Preparing image ${i + 1} of ${files.length}...`);
    embeddedList.push(await embedAnyImage(pdfDoc, files[i], preferPng));
  }

  if (grid === "1-up") {
    for (const embeddedImage of embeddedList) {
      const imgW = embeddedImage.width;
      const imgH = embeddedImage.height;

      if (pageSize === "fit") {
        const page = pdfDoc.addPage([imgW + marginPt * 2, imgH + marginPt * 2]);
        page.drawImage(embeddedImage, {
          x: marginPt,
          y: marginPt,
          width: imgW,
          height: imgH,
        });
      } else {
        const baseDim = PAGE_DIMENSIONS[pageSize];
        const isLandscape = imgW > imgH * 1.15;
        const targetW = isLandscape ? baseDim.height : baseDim.width;
        const targetH = isLandscape ? baseDim.width : baseDim.height;

        const page = pdfDoc.addPage([targetW, targetH]);
        const availW = Math.max(40, targetW - marginPt * 2);
        const availH = Math.max(40, targetH - marginPt * 2);
        const ratio = Math.min(availW / imgW, availH / imgH);

        const drawW = imgW * ratio;
        const drawH = imgH * ratio;
        page.drawImage(embeddedImage, {
          x: (targetW - drawW) / 2,
          y: (targetH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }
    }
  } else {
    const baseDim = pageSize === "letter" ? PAGE_DIMENSIONS.letter : PAGE_DIMENSIONS.a4;
    const cols = grid === "4-up" ? 2 : 1;
    const rows = 2;
    const perPage = cols * rows;
    const gap = Math.max(12, marginPt * 0.6);

    for (let i = 0; i < embeddedList.length; i += perPage) {
      const page = pdfDoc.addPage([baseDim.width, baseDim.height]);
      const cellW = (baseDim.width - marginPt * 2 - gap * (cols - 1)) / cols;
      const cellH = (baseDim.height - marginPt * 2 - gap * (rows - 1)) / rows;

      for (let slot = 0; slot < perPage && i + slot < embeddedList.length; slot++) {
        const img = embeddedList[i + slot];
        const colIdx = slot % cols;
        const rowIdx = Math.floor(slot / cols);
        const cellX = marginPt + colIdx * (cellW + gap);
        const cellY = baseDim.height - marginPt - (rowIdx + 1) * cellH - rowIdx * gap;

        const ratio = Math.min(cellW / img.width, cellH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        page.drawImage(img, {
          x: cellX + (cellW - drawW) / 2,
          y: cellY + (cellH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }
    }
  }

  throwIfAborted(signal);
  onProgress?.(94, "Saving PDF...");
  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([pdfBytes.slice()], { type: "application/pdf" });
  const baseName =
    files.length === 1 ? stripExtension(files[0].name) : "images-combined";
  const filename = `${baseName}.pdf`;

  onProgress?.(100, "PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Combined ${files.length} image${files.length === 1 ? "" : "s"} into a ${pdfDoc.getPageCount()}-page PDF (${grid}).`,
    stats: [
      { label: "Images", value: String(files.length) },
      { label: "PDF Pages", value: String(pdfDoc.getPageCount()) },
      { label: "Page Size", value: pageSize.toUpperCase() },
      { label: "PDF Size", value: formatBytes(blob.size) },
    ],
  };
}
