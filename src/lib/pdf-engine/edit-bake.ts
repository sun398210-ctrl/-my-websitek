import { PDFDocument, StandardFonts, degrees } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  canvasToBlob,
  loadPdfLibChecked,
  parseHexRgb,
  readValidPdfBuffer,
  safeTextForFont,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface AddPageNumbersOptions {
  position?:
    | "bottom-center"
    | "bottom-right"
    | "bottom-left"
    | "top-center"
    | "top-right"
    | "top-left";
  format?: "number" | "slash" | "page-of";
  startNumber?: number;
  skipFirstPage?: boolean;
  fontSize?: number;
  colorHex?: string;
}

export async function addPageNumbersToPdf(
  file: File,
  options: AddPageNumbersOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(12, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);

  const pages = doc.getPages();
  const total = pages.length;
  const pos = options.position ?? "bottom-center";
  const fmt = options.format ?? "page-of";
  const startNum = Math.max(1, options.startNumber ?? 1);
  const skipFirst = Boolean(options.skipFirstPage);
  const fontSize = Math.min(24, Math.max(8, options.fontSize ?? 10));
  const color = parseHexRgb(options.colorHex ?? "#334155");
  const margin = 26;

  let numbered = 0;
  for (let idx = 0; idx < total; idx++) {
    if (skipFirst && idx === 0) continue;
    const displayNum = startNum + (skipFirst ? idx - 1 : idx);
    const displayTotal = skipFirst ? total - 1 + startNum - 1 : total + startNum - 1;

    const label =
      fmt === "number"
        ? `${displayNum}`
        : fmt === "slash"
          ? `${displayNum} / ${displayTotal}`
          : `Page ${displayNum} of ${displayTotal}`;

    const page = pages[idx];
    const { width, height } = page.getSize();
    const textW = font.widthOfTextAtSize(label, fontSize);

    const x = pos.endsWith("left")
      ? margin
      : pos.endsWith("right")
        ? Math.max(margin, width - margin - textW)
        : (width - textW) / 2;

    const y = pos.startsWith("top") ? Math.max(margin, height - margin - fontSize) : margin;

    page.drawText(label, { x, y, size: fontSize, font, color });
    numbered += 1;
  }

  onProgress?.(90, "Saving numbered PDF...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Page numbers added");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-numbered.pdf`,
    summary: `Added page numbers to ${numbered} of ${total} pages (${pos}).`,
    stats: [
      { label: "Numbered Pages", value: String(numbered) },
      { label: "Format", value: fmt },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

export interface AddWatermarkOptions {
  text: string;
  opacity?: number; // 0.1 - 0.9
  fontSize?: number;
  rotationDeg?: number;
  colorHex?: string;
  tiled?: boolean;
}

export async function addWatermarkToPdf(
  file: File,
  options: AddWatermarkOptions,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const rawText = (options.text ?? "").trim();
  if (!rawText) {
    throw new Error("Please enter watermark text (e.g., CONFIDENTIAL).");
  }

  onProgress?.(14, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const safeText = safeTextForFont(font, rawText);

  const opacity = Math.min(0.95, Math.max(0.08, options.opacity ?? 0.28));
  const fontSize = Math.min(96, Math.max(12, options.fontSize ?? 44));
  const angle = options.rotationDeg ?? 45;
  const color = parseHexRgb(options.colorHex ?? "#dc2626");
  const tiled = Boolean(options.tiled);

  const pages = doc.getPages();
  for (let i = 0; i < pages.length; i++) {
    const pct = 22 + Math.round(((i + 1) / pages.length) * 65);
    onProgress?.(pct, `Watermarking page ${i + 1} of ${pages.length}...`);

    const page = pages[i];
    const { width, height } = page.getSize();
    const textW = font.widthOfTextAtSize(safeText, fontSize);

    if (tiled) {
      const stepX = Math.max(160, textW + 70);
      const stepY = Math.max(130, fontSize * 2.8);
      for (let y = 40; y < height; y += stepY) {
        for (let x = 30; x < width; x += stepX) {
          page.drawText(safeText, {
            x,
            y,
            size: Math.min(fontSize, 28),
            font,
            color,
            opacity,
            rotate: degrees(angle),
          });
        }
      }
    } else {
      const rad = (angle * Math.PI) / 180;
      const cx = width / 2;
      const cy = height / 2;
      page.drawText(safeText, {
        x: cx - (textW / 2) * Math.cos(rad),
        y: cy - (textW / 2) * Math.sin(rad),
        size: fontSize,
        font,
        color,
        opacity,
        rotate: degrees(angle),
      });
    }
  }

  onProgress?.(92, "Saving watermarked PDF...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Watermark applied");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-watermarked.pdf`,
    summary: `Applied "${safeText}" watermark across ${pages.length} page(s).`,
    stats: [
      { label: "Pages", value: String(pages.length) },
      { label: "Opacity", value: `${Math.round(opacity * 100)}%` },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

// Normalized coordinates (0..1 relative to page top-left)
export type PdfOverlayAnnotation =
  | {
      id: string;
      type: "text";
      pageNumber: number; // 1-based
      x: number;
      y: number;
      text: string;
      fontSize: number;
      colorHex: string;
      bold?: boolean;
    }
  | {
      id: string;
      type: "highlight" | "rect" | "whiteout" | "redact";
      pageNumber: number;
      x: number;
      y: number;
      width: number;
      height: number;
      colorHex: string;
      opacity?: number;
    }
  | {
      id: string;
      type: "circle";
      pageNumber: number;
      x: number;
      y: number;
      width: number;
      height: number;
      colorHex: string;
    }
  | {
      id: string;
      type: "draw";
      pageNumber: number;
      points: { x: number; y: number }[];
      colorHex: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: "image" | "signature";
      pageNumber: number;
      x: number;
      y: number;
      width: number;
      height: number;
      dataUrl: string;
      opacity?: number;
    };

function dataUrlToUint8Array(dataUrl: string): {
  bytes: Uint8Array;
  isPng: boolean;
} {
  const [header, base64] = dataUrl.split(",");
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return {
    bytes,
    isPng: /image\/png/i.test(header),
  };
}

export async function bakePdfAnnotations(
  file: File,
  annotations: PdfOverlayAnnotation[],
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (annotations.length === 0) {
    throw new Error("Add at least one edit, highlight, signature, or redaction before saving.");
  }

  onProgress?.(10, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: true });
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const redactedPages = new Set(
    annotations.filter((a) => a.type === "redact").map((a) => a.pageNumber)
  );

  // If any page has irreversible redaction boxes, render that page with burned-in blackouts
  // at 216 DPI and replace the page content so underlying text bytes are permanently destroyed!
  if (redactedPages.size > 0) {
    onProgress?.(25, "Permanently burning redactions into page images...");
    const pdfjs = await loadPdfJsDocument(buffer);
    const rebuilt = await PDFDocument.create();
    rebuilt.setCreator("PDF-Converter7");
    rebuilt.setProducer("PDF-Converter7 Redaction Engine");
    // Strip metadata for privacy
    rebuilt.setTitle("");
    rebuilt.setAuthor("");
    rebuilt.setSubject("");

    for (let p = 1; p <= pdfjs.numPages; p++) {
      const pct = 28 + Math.round((p / pdfjs.numPages) * 50);
      onProgress?.(pct, `Securing page ${p} of ${pdfjs.numPages}...`);

      if (!redactedPages.has(p)) {
        const [copied] = await rebuilt.copyPages(doc, [p - 1]);
        rebuilt.addPage(copied);
        continue;
      }

      const page = await pdfjs.getPage(p);
      const baseVp = page.getViewport({ scale: 1 });
      const renderVp = page.getViewport({ scale: 2.5 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(renderVp.width));
      canvas.height = Math.max(1, Math.floor(renderVp.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Unable to initialize 2D canvas for redaction.");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({
        canvas,
        canvasContext: ctx,
        viewport: renderVp,
        background: "rgb(255,255,255)",
      }).promise;

      ctx.fillStyle = "#000000";
      for (const item of annotations) {
        if (item.pageNumber === p && item.type === "redact") {
          ctx.fillRect(
            item.x * canvas.width,
            item.y * canvas.height,
            item.width * canvas.width,
            item.height * canvas.height
          );
        }
      }

      const pngBlob = await canvasToBlob(canvas, "image/png");
      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      const embedded = await rebuilt.embedPng(pngBytes);
      const outPage = rebuilt.addPage([baseVp.width, baseVp.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseVp.width,
        height: baseVp.height,
      });

      canvas.width = 0;
      canvas.height = 0;
    }

    await pdfjs.destroy();
    const bytes = await rebuilt.save({ useObjectStreams: true });
    const blob = new Blob([bytes.slice()], { type: "application/pdf" });
    onProgress?.(100, "Redacted PDF ready");

    return {
      primaryBlob: blob,
      primaryFilename: `${stripExtension(file.name)}-redacted.pdf`,
      summary: `Permanently redacted ${annotations.filter((a) => a.type === "redact").length} region(s) across ${redactedPages.size} page(s). Underlying text was erased on redacted pages.`,
      stats: [
        { label: "Redacted Pages", value: String(redactedPages.size) },
        { label: "Redactions", value: String(annotations.filter((a) => a.type === "redact").length) },
        { label: "Output Size", value: formatBytes(blob.size) },
      ],
    };
  }

  // Standard vector & overlay baking
  for (let i = 0; i < annotations.length; i++) {
    const ann = annotations[i];
    const pct = 20 + Math.round(((i + 1) / annotations.length) * 68);
    onProgress?.(pct, `Embedding edit ${i + 1} of ${annotations.length}...`);

    const page = doc.getPage(Math.max(0, Math.min(doc.getPageCount() - 1, ann.pageNumber - 1)));
    const { width, height } = page.getSize();

    if (ann.type === "text") {
      const font = ann.bold ? fontBold : fontRegular;
      const safe = safeTextForFont(font, ann.text);
      const pdfX = ann.x * width;
      const pdfY = height - ann.y * height - ann.fontSize;
      page.drawText(safe, {
        x: pdfX,
        y: Math.max(8, pdfY),
        size: ann.fontSize,
        font,
        color: parseHexRgb(ann.colorHex),
      });
    } else if (ann.type === "highlight") {
      page.drawRectangle({
        x: ann.x * width,
        y: height - (ann.y + ann.height) * height,
        width: Math.max(4, ann.width * width),
        height: Math.max(4, ann.height * height),
        color: parseHexRgb(ann.colorHex),
        opacity: ann.opacity ?? 0.35,
      });
    } else if (ann.type === "whiteout") {
      page.drawRectangle({
        x: ann.x * width,
        y: height - (ann.y + ann.height) * height,
        width: Math.max(4, ann.width * width),
        height: Math.max(4, ann.height * height),
        color: parseHexRgb(ann.colorHex || "#ffffff"),
      });
    } else if (ann.type === "rect") {
      page.drawRectangle({
        x: ann.x * width,
        y: height - (ann.y + ann.height) * height,
        width: Math.max(4, ann.width * width),
        height: Math.max(4, ann.height * height),
        borderColor: parseHexRgb(ann.colorHex),
        borderWidth: 2,
      });
    } else if (ann.type === "circle") {
      const rx = Math.max(4, (ann.width * width) / 2);
      const ry = Math.max(4, (ann.height * height) / 2);
      page.drawEllipse({
        x: ann.x * width + rx,
        y: height - ann.y * height - ry,
        xScale: rx,
        yScale: ry,
        borderColor: parseHexRgb(ann.colorHex),
        borderWidth: 2,
      });
    } else if (ann.type === "draw" && ann.points.length >= 2) {
      const strokeColor = parseHexRgb(ann.colorHex);
      for (let p = 1; p < ann.points.length; p++) {
        const prev = ann.points[p - 1];
        const curr = ann.points[p];
        page.drawLine({
          start: { x: prev.x * width, y: height - prev.y * height },
          end: { x: curr.x * width, y: height - curr.y * height },
          thickness: ann.strokeWidth,
          color: strokeColor,
        });
      }
    } else if (ann.type === "image" || ann.type === "signature") {
      const { bytes, isPng } = dataUrlToUint8Array(ann.dataUrl);
      const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      const drawW = Math.max(12, ann.width * width);
      const drawH = Math.max(12, ann.height * height);
      page.drawImage(img, {
        x: ann.x * width,
        y: height - ann.y * height - drawH,
        width: drawW,
        height: drawH,
        opacity: ann.opacity ?? 1,
      });
    }
  }

  onProgress?.(94, "Saving edited PDF...");
  const outBytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([outBytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Edited PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-edited.pdf`,
    summary: `Applied ${annotations.length} edit(s) cleanly into your PDF.`,
    stats: [
      { label: "Applied Edits", value: String(annotations.length) },
      { label: "Pages", value: String(doc.getPageCount()) },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}
