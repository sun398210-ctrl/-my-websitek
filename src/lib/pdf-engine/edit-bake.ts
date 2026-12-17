import { PDFDocument, PDFName, degrees } from "pdf-lib";
import {
  getVisualPageGeometry,
  visualAxisRectToPdf,
  visualOrientedBoxToPdf,
  visualPointToPdf,
} from "./pdf-coords";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  canvasToBlob,
  createWorkingCanvas,
  disposeCanvas,
  loadPdfLibChecked,
  parseHexRgb,
  readValidPdfBuffer,
} from "./shared";
import { parsePageRanges } from "./split-pdf";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import {
  drawSmartPdfText,
  embedUnicodeFontSet,
  measureSmartTextWidth,
} from "./unicode-fonts";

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
  rangeText?: string;
}

export async function addPageNumbersToPdf(
  file: File,
  options: AddPageNumbersOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(12, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: false });
  const fonts = await embedUnicodeFontSet(doc);

  const pages = doc.getPages();
  const total = pages.length;
  const pos = options.position ?? "bottom-center";
  const fmt = options.format ?? "page-of";
  const startNum = Math.max(1, options.startNumber ?? 1);
  const skipFirst = Boolean(options.skipFirstPage);
  const fontSize = Math.min(24, Math.max(8, options.fontSize ?? 10));
  const color = parseHexRgb(options.colorHex ?? "#334155");
  const margin = 26;

  let targetSet: Set<number> | null = null;
  if (options.rangeText?.trim()) {
    targetSet = new Set(parsePageRanges(options.rangeText.trim(), total));
  }

  let numbered = 0;
  for (let idx = 0; idx < total; idx++) {
    throwIfAborted(signal);
    const pNum = idx + 1;
    if (skipFirst && idx === 0) continue;
    if (targetSet && !targetSet.has(pNum)) continue;

    const displayNum = startNum + (skipFirst ? idx - 1 : idx);
    const displayTotal = skipFirst ? total - 1 + startNum - 1 : total + startNum - 1;

    const label =
      fmt === "number"
        ? `${displayNum}`
        : fmt === "slash"
          ? `${displayNum} / ${displayTotal}`
          : `Page ${displayNum} of ${displayTotal}`;

    const page = pages[idx];
    const geom = getVisualPageGeometry(page);
    const textW = fonts.regular.widthOfTextAtSize(label, fontSize);

    const vx = pos.endsWith("left")
      ? margin / geom.visualWidth
      : pos.endsWith("right")
        ? Math.max(margin, geom.visualWidth - margin - textW) / geom.visualWidth
        : Math.max(0, (geom.visualWidth - textW) / 2) / geom.visualWidth;

    const vy = pos.startsWith("top")
      ? Math.min(geom.visualHeight - margin, margin + fontSize) / geom.visualHeight
      : Math.max(fontSize + 8, geom.visualHeight - margin) / geom.visualHeight;

    const pt = visualPointToPdf(geom, vx, vy);
    page.drawText(label, {
      x: pt.x,
      y: pt.y,
      size: fontSize,
      font: fonts.regular,
      color,
      rotate: pt.rotationDeg ? degrees(pt.rotationDeg) : undefined,
    });
    numbered += 1;
  }

  throwIfAborted(signal);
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
  imageDataUrl?: string;
  opacity?: number; // 0.1 - 0.9
  fontSize?: number;
  rotationDeg?: number;
  colorHex?: string;
  tiled?: boolean;
  rangeText?: string;
}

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

export async function addWatermarkToPdf(
  file: File,
  options: AddWatermarkOptions,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const rawText = (options.text ?? "").trim();
  const hasImage = Boolean(options.imageDataUrl);
  if (!rawText && !hasImage) {
    throw new Error("Please enter watermark text (e.g., CONFIDENTIAL) or upload a logo watermark.");
  }

  throwIfAborted(signal);
  onProgress?.(14, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: false });
  const fonts = await embedUnicodeFontSet(doc);

  const opacity = Math.min(0.95, Math.max(0.08, options.opacity ?? 0.28));
  const fontSize = Math.min(96, Math.max(12, options.fontSize ?? 44));
  const angle = options.rotationDeg ?? 45;
  const color = parseHexRgb(options.colorHex ?? "#dc2626");
  const tiled = Boolean(options.tiled);

  let embeddedLogo = null;
  if (options.imageDataUrl) {
    const { bytes, isPng } = dataUrlToUint8Array(options.imageDataUrl);
    embeddedLogo = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  }

  const pages = doc.getPages();
  let targetSet: Set<number> | null = null;
  if (options.rangeText?.trim()) {
    targetSet = new Set(parsePageRanges(options.rangeText.trim(), pages.length));
  }

  let watermarkedCount = 0;
  for (let i = 0; i < pages.length; i++) {
    throwIfAborted(signal);
    if (targetSet && !targetSet.has(i + 1)) continue;

    const pct = 22 + Math.round(((i + 1) / pages.length) * 65);
    onProgress?.(pct, `Watermarking page ${i + 1} of ${pages.length}...`);

    const page = pages[i];
    const geom = getVisualPageGeometry(page);
    watermarkedCount += 1;

    if (embeddedLogo) {
      const targetW = Math.min(geom.visualWidth * 0.4, 240);
      const targetH = targetW * (embeddedLogo.height / Math.max(1, embeddedLogo.width));
      if (tiled) {
        const stepX = Math.max(160, targetW + 60);
        const stepY = Math.max(140, targetH + 60);
        for (let vy = 40; vy < geom.visualHeight; vy += stepY) {
          for (let vx = 30; vx < geom.visualWidth; vx += stepX) {
            const box = visualOrientedBoxToPdf(
              geom,
              vx / geom.visualWidth,
              vy / geom.visualHeight,
              (targetW * 0.65) / geom.visualWidth,
              (targetH * 0.65) / geom.visualHeight
            );
            page.drawImage(embeddedLogo, {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
              opacity,
              rotate: degrees((box.rotationDeg + angle + 360) % 360),
            });
          }
        }
      } else {
        const box = visualOrientedBoxToPdf(
          geom,
          (geom.visualWidth - targetW) / 2 / geom.visualWidth,
          (geom.visualHeight - targetH) / 2 / geom.visualHeight,
          targetW / geom.visualWidth,
          targetH / geom.visualHeight
        );
        page.drawImage(embeddedLogo, {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          opacity,
          rotate: degrees((box.rotationDeg + angle + 360) % 360),
        });
      }
      continue;
    }

    const textW = measureSmartTextWidth(rawText, fonts.bold, fonts, fontSize, true, false);
    if (tiled) {
      const tileSize = Math.min(fontSize, 28);
      const tileW = measureSmartTextWidth(rawText, fonts.bold, fonts, tileSize, true, false);
      const stepX = Math.max(160, tileW + 70);
      const stepY = Math.max(130, tileSize * 2.8);
      for (let vy = 50; vy < geom.visualHeight; vy += stepY) {
        for (let vx = 30; vx < geom.visualWidth; vx += stepX) {
          const pt = visualPointToPdf(geom, vx / geom.visualWidth, vy / geom.visualHeight);
          await drawSmartPdfText(doc, page, fonts, rawText, {
            x: pt.x,
            y: pt.y,
            size: tileSize,
            bold: true,
            color,
            opacity,
            rotateDeg: (pt.rotationDeg + angle + 360) % 360,
          });
        }
      }
    } else {
      const rad = (angle * Math.PI) / 180;
      const vcx = geom.visualWidth / 2;
      const vcy = geom.visualHeight / 2;
      const visualX = vcx - (textW / 2) * Math.cos(rad);
      const visualYFromTop = vcy + (textW / 2) * Math.sin(rad);
      const pt = visualPointToPdf(
        geom,
        visualX / geom.visualWidth,
        visualYFromTop / geom.visualHeight
      );
      await drawSmartPdfText(doc, page, fonts, rawText, {
        x: pt.x,
        y: pt.y,
        size: fontSize,
        bold: true,
        color,
        opacity,
        rotateDeg: (pt.rotationDeg + angle + 360) % 360,
      });
    }
  }

  throwIfAborted(signal);
  onProgress?.(92, "Saving watermarked PDF...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Watermark applied");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-watermarked.pdf`,
    summary: `Applied ${embeddedLogo ? "logo" : `"${rawText}"`} watermark across ${watermarkedCount} page(s).`,
    stats: [
      { label: "Pages Watermarked", value: `${watermarkedCount} / ${pages.length}` },
      { label: "Opacity", value: `${Math.round(opacity * 100)}%` },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

// Normalized visual coordinates (0..1 relative to rendered page top-left)
export type PdfOverlayAnnotation =
  | {
      id: string;
      type: "text" | "note";
      pageNumber: number; // 1-based
      x: number;
      y: number;
      text: string;
      fontSize: number;
      colorHex: string;
      bold?: boolean;
      italic?: boolean;
      align?: "left" | "center" | "right";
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
      type: "arrow";
      pageNumber: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      colorHex: string;
      strokeWidth: number;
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

async function applyVectorAnnotationToPage(
  doc: PDFDocument,
  fonts: Awaited<ReturnType<typeof embedUnicodeFontSet>>,
  ann: PdfOverlayAnnotation
) {
  const page = doc.getPage(Math.max(0, Math.min(doc.getPageCount() - 1, ann.pageNumber - 1)));
  const geom = getVisualPageGeometry(page);

  if (ann.type === "text") {
    const pt = visualPointToPdf(geom, ann.x, ann.y + ann.fontSize / geom.visualHeight);
    await drawSmartPdfText(doc, page, fonts, ann.text, {
      x: pt.x,
      y: pt.y,
      size: ann.fontSize,
      bold: Boolean(ann.bold),
      italic: Boolean(ann.italic),
      color: parseHexRgb(ann.colorHex),
      rotateDeg: pt.rotationDeg,
    });
  } else if (ann.type === "note") {
    const boxW = Math.min(180, geom.visualWidth * 0.34);
    const boxH = Math.max(44, ann.fontSize * 3.2);
    const box = visualOrientedBoxToPdf(
      geom,
      ann.x,
      ann.y,
      boxW / geom.visualWidth,
      boxH / geom.visualHeight
    );
    const rect = visualAxisRectToPdf(
      geom,
      ann.x,
      ann.y,
      boxW / geom.visualWidth,
      boxH / geom.visualHeight
    );
    page.drawRectangle({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      color: parseHexRgb("#fef08a"),
      borderColor: parseHexRgb("#eab308"),
      borderWidth: 1,
    });
    const textPt = visualPointToPdf(
      geom,
      ann.x + 8 / geom.visualWidth,
      ann.y + (ann.fontSize + 8) / geom.visualHeight
    );
    await drawSmartPdfText(doc, page, fonts, ann.text, {
      x: textPt.x,
      y: textPt.y,
      size: Math.min(12, ann.fontSize),
      color: parseHexRgb("#1e293b"),
      maxWidth: box.width - 14,
      rotateDeg: textPt.rotationDeg,
    });
  } else if (ann.type === "highlight") {
    const r = visualAxisRectToPdf(geom, ann.x, ann.y, ann.width, ann.height);
    page.drawRectangle({
      x: r.x,
      y: r.y,
      width: Math.max(4, r.width),
      height: Math.max(4, r.height),
      color: parseHexRgb(ann.colorHex),
      opacity: ann.opacity ?? 0.35,
    });
  } else if (ann.type === "whiteout") {
    const r = visualAxisRectToPdf(geom, ann.x, ann.y, ann.width, ann.height);
    page.drawRectangle({
      x: r.x,
      y: r.y,
      width: Math.max(4, r.width),
      height: Math.max(4, r.height),
      color: parseHexRgb(ann.colorHex || "#ffffff"),
    });
  } else if (ann.type === "rect") {
    const r = visualAxisRectToPdf(geom, ann.x, ann.y, ann.width, ann.height);
    page.drawRectangle({
      x: r.x,
      y: r.y,
      width: Math.max(4, r.width),
      height: Math.max(4, r.height),
      borderColor: parseHexRgb(ann.colorHex),
      borderWidth: 2,
    });
  } else if (ann.type === "circle") {
    const r = visualAxisRectToPdf(geom, ann.x, ann.y, ann.width, ann.height);
    const rx = Math.max(4, r.width / 2);
    const ry = Math.max(4, r.height / 2);
    page.drawEllipse({
      x: r.x + rx,
      y: r.y + ry,
      xScale: rx,
      yScale: ry,
      borderColor: parseHexRgb(ann.colorHex),
      borderWidth: 2,
    });
  } else if (ann.type === "arrow") {
    const p1 = visualPointToPdf(geom, ann.x1, ann.y1);
    const p2 = visualPointToPdf(geom, ann.x2, ann.y2);
    const col = parseHexRgb(ann.colorHex);
    page.drawLine({
      start: { x: p1.x, y: p1.y },
      end: { x: p2.x, y: p2.y },
      thickness: ann.strokeWidth,
      color: col,
    });
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const headLen = 10 + ann.strokeWidth * 1.5;
    for (const delta of [Math.PI * 0.82, -Math.PI * 0.82]) {
      page.drawLine({
        start: { x: p2.x, y: p2.y },
        end: {
          x: p2.x + headLen * Math.cos(angle + delta),
          y: p2.y + headLen * Math.sin(angle + delta),
        },
        thickness: ann.strokeWidth,
        color: col,
      });
    }
  } else if (ann.type === "draw" && ann.points.length >= 2) {
    const strokeColor = parseHexRgb(ann.colorHex);
    for (let p = 1; p < ann.points.length; p++) {
      const prev = visualPointToPdf(geom, ann.points[p - 1].x, ann.points[p - 1].y);
      const curr = visualPointToPdf(geom, ann.points[p].x, ann.points[p].y);
      page.drawLine({
        start: { x: prev.x, y: prev.y },
        end: { x: curr.x, y: curr.y },
        thickness: ann.strokeWidth,
        color: strokeColor,
      });
    }
  } else if (ann.type === "image" || ann.type === "signature") {
    const { bytes, isPng } = dataUrlToUint8Array(ann.dataUrl);
    const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    const box = visualOrientedBoxToPdf(geom, ann.x, ann.y, ann.width, ann.height);
    page.drawImage(img, {
      x: box.x,
      y: box.y,
      width: Math.max(12, box.width),
      height: Math.max(12, box.height),
      opacity: ann.opacity ?? 1,
      rotate: box.rotationDeg ? degrees(box.rotationDeg) : undefined,
    });
  }
}

export async function bakePdfAnnotations(
  file: File,
  annotations: PdfOverlayAnnotation[],
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (annotations.length === 0) {
    throw new Error("Add at least one edit, highlight, signature, or redaction before saving.");
  }

  throwIfAborted(signal);
  onProgress?.(10, "Loading PDF document...");
  const buffer = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: false });
  const fonts = await embedUnicodeFontSet(doc);

  const redactedPages = new Set(
    annotations.filter((a) => a.type === "redact").map((a) => a.pageNumber)
  );

  // First apply all non-redaction edits cleanly to doc
  const nonRedactions = annotations.filter((a) => a.type !== "redact");
  for (let i = 0; i < nonRedactions.length; i++) {
    throwIfAborted(signal);
    const pct = 18 + Math.round(((i + 1) / Math.max(1, annotations.length)) * 42);
    onProgress?.(pct, `Applying edit ${i + 1} of ${nonRedactions.length}...`);
    await applyVectorAnnotationToPage(doc, fonts, nonRedactions[i]);
  }

  // Irreversible redaction: burn redacted pages at full 216 DPI (scale 3) into flat bitmaps
  // so underlying text bytes, links, and hidden streams are permanently destroyed!
  if (redactedPages.size > 0) {
    onProgress?.(55, "Permanently burning redactions at 216 DPI...");
    const preRedactedBytes = await doc.save({ useObjectStreams: false });
    const pdfjs = await loadPdfJsDocument(preRedactedBytes.slice().buffer);
    const rebuilt = await PDFDocument.create();
    rebuilt.setCreator("PDF-Converter7");
    rebuilt.setProducer("PDF-Converter7 Redaction Engine");
    rebuilt.setTitle("");
    rebuilt.setAuthor("");
    rebuilt.setSubject("");
    rebuilt.setKeywords([]);

    // Remove XMP Metadata stream from Catalog if present
    rebuilt.catalog.delete(PDFName.of("Metadata"));

    try {
      for (let p = 1; p <= pdfjs.numPages; p++) {
        throwIfAborted(signal);
        const pct = 58 + Math.round((p / pdfjs.numPages) * 34);
        onProgress?.(pct, `Sanitizing page ${p} of ${pdfjs.numPages}...`);

        if (!redactedPages.has(p)) {
          const [copied] = await rebuilt.copyPages(doc, [p - 1]);
          rebuilt.addPage(copied);
          continue;
        }

        const page = await pdfjs.getPage(p);
        const baseVp = page.getViewport({ scale: 1 });
        const renderVp = page.getViewport({ scale: 3.0 }); // 216 DPI
        const canvas = createWorkingCanvas(renderVp.width, renderVp.height);
        const ctx = canvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (!ctx) {
          disposeCanvas(canvas);
          throw new Error("Unable to initialize 2D canvas for redaction.");
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvas: canvas as HTMLCanvasElement,
          canvasContext: ctx as CanvasRenderingContext2D,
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

        disposeCanvas(canvas);
      }
    } finally {
      await pdfjs.destroy();
    }

    throwIfAborted(signal);
    const bytes = await rebuilt.save({ useObjectStreams: true });
    const blob = new Blob([bytes.slice()], { type: "application/pdf" });
    onProgress?.(100, "Redacted PDF ready");

    return {
      primaryBlob: blob,
      primaryFilename: `${stripExtension(file.name)}-redacted.pdf`,
      summary: `Permanently redacted ${annotations.filter((a) => a.type === "redact").length} region(s) across ${redactedPages.size} page(s) at 216 DPI. Underlying text and metadata were permanently erased on redacted pages.`,
      stats: [
        { label: "Redacted Pages", value: String(redactedPages.size) },
        { label: "Redactions", value: String(annotations.filter((a) => a.type === "redact").length) },
        { label: "Output Size", value: formatBytes(blob.size) },
      ],
    };
  }

  throwIfAborted(signal);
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
