import { PDFDocument, type PDFImage } from "pdf-lib";
import { canvasToBlob } from "./shared";
import {
  formatBytes,
  stripExtension,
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

async function normalizeImageBytes(
  file: File,
  preferPng: boolean
): Promise<{ bytes: Uint8Array; kind: "png" | "jpg" }> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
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
  canvas.width = 0;
  canvas.height = 0;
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
      return await pdfDoc.embedJpg(rawBytes);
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
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please add at least one image file.");
  }

  for (const f of files) {
    if (f.size === 0) {
      throw new Error(`Image "${f.name}" is empty (0 bytes).`);
    }
  }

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
    // 2-up (1 col x 2 rows) or 4-up (2 cols x 2 rows) on A4/Letter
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
