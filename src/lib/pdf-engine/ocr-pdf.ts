import { Document, Paragraph, Packer, TextRun } from "docx";
import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  canvasToBlob,
  createWorkingCanvas,
  disposeCanvas,
  readValidPdfBuffer,
  type AnyCanvas,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import { isRtlText } from "./unicode-fonts";

export interface OcrOptions {
  language?: string; // e.g., "eng", "spa", "fra", "deu", "ara", "urd", "hin", "chi_sim"
  enhanceContrast?: boolean;
}

/**
 * Enhances luminance contrast on a canvas so faint paper scans and low-contrast
 * smartphone photos yield higher Tesseract LSTM recognition accuracy.
 */
function preprocessCanvasForOcr(canvas: AnyCanvas): void {
  const ctx = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx || canvas.width <= 0 || canvas.height <= 0) return;

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;

  // Compute 2nd / 98th luminance sample range to stretch washed-out scans safely
  let minLum = 255;
  let maxLum = 0;
  const step = Math.max(4, Math.floor(d.length / 40000) * 4);
  for (let i = 0; i < d.length; i += step) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;
  }

  const span = Math.max(40, maxLum - minLum);
  const contrastGain = 1.28;

  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const normalized = ((lum - minLum) / span) * 255;
    const boosted = Math.max(
      0,
      Math.min(255, (normalized - 128) * contrastGain + 128)
    );
    d[i] = boosted;
    d[i + 1] = boosted;
    d[i + 2] = boosted;
    d[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
}

function buildOcrDocxBlob(
  text: string,
  lang: string,
  title: string
): Promise<Blob> {
  const rtlLang = lang === "ara" || lang === "urd" || isRtlText(text);
  const paragraphs = text
    .split(/\r?\n\r?\n+/)
    .map((p) => p.replace(/\r?\n/g, " ").trim())
    .filter(Boolean);

  const doc = new Document({
    creator: "PDF-Converter7 OCR",
    title,
    sections: [
      {
        children: (paragraphs.length > 0 ? paragraphs : [text]).map(
          (para) =>
            new Paragraph({
              bidirectional: rtlLang || undefined,
              spacing: { after: 140, line: 276 },
              children: [
                new TextRun({
                  text: para,
                  size: 22,
                  rightToLeft: rtlLang || undefined,
                }),
              ],
            })
        ),
      },
    ],
  });
  return Packer.toBlob(doc);
}

/**
 * Initializes a Tesseract.js worker backed by self-hosted same-origin worker/WASM core
 * assets in /public/tesseract to avoid slow/blocked external CDN worker imports.
 */
async function createConfiguredOcrWorker(
  lang: string,
  onProgress?: ProgressCallback
) {
  const { createWorker } = await import("tesseract.js");
  const isBrowser = typeof window !== "undefined";
  let workerErr: string | null = null;
  const worker = await createWorker(lang, 1, {
    ...(isBrowser
      ? {
          workerPath: "/tesseract/worker.min.js",
          corePath: "/tesseract",
          workerBlobURL: false,
        }
      : {}),
    errorHandler: (err) => {
      workerErr = err instanceof Error ? err.message : String(err);
    },
    logger: (m) => {
      if (m.status === "loading language traineddata") {
        onProgress?.(18, `Loading OCR language data (${lang})...`);
      } else if (m.status === "recognizing text") {
        onProgress?.(
          25 + Math.round((m.progress || 0) * 60),
          `Recognizing text (${lang})...`
        );
      }
    },
  });
  if (workerErr) {
    throw new Error(`OCR initialization failed: ${workerErr}`);
  }
  return worker;
}

export async function ocrPdfFile(
  file: File,
  options: OcrOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const lang = options.language ?? "eng";
  const enhance = options.enhanceContrast ?? true;
  const baseName = stripExtension(file.name);
  const buffer = await readValidPdfBuffer(file);
  throwIfAborted(signal);

  onProgress?.(8, "Loading PDF pages for optical character recognition...");
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;

  onProgress?.(16, `Initializing Tesseract OCR (${lang})...`);
  const worker = await createConfiguredOcrWorker(lang, onProgress);

  const searchablePdf = await PDFDocument.create();
  searchablePdf.setCreator("PDF-Converter7 OCR");
  searchablePdf.setTitle(baseName);

  const pageTexts: string[] = [];
  let confidenceSum = 0;

  try {
    for (let p = 1; p <= totalPages; p++) {
      throwIfAborted(signal);
      const pct = 22 + Math.round(((p - 1) / totalPages) * 66);
      onProgress?.(pct, `Running OCR on page ${p} of ${totalPages}...`);

      const page = await pdf.getPage(p);
      const unscaled = page.getViewport({ scale: 1 });
      // Target ~200 DPI (2.5x scale) capped to safe browser canvas dimensions
      const maxScale = Math.min(2.6, 2200 / Math.max(1, unscaled.width, unscaled.height));
      const scale = Math.max(1.5, maxScale);
      const viewport = page.getViewport({ scale });

      const canvas = createWorkingCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext("2d") as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!ctx) {
        disposeCanvas(canvas);
        throw new Error("Unable to initialize 2D canvas for OCR.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas: canvas as HTMLCanvasElement,
        canvasContext: ctx as CanvasRenderingContext2D,
        viewport,
        background: "rgb(255,255,255)",
      }).promise;

      // Keep clean color snapshot for searchable PDF fallback, and enhanced canvas for OCR
      const originalBlob = await canvasToBlob(canvas, "image/png");
      if (enhance) {
        preprocessCanvasForOcr(canvas);
      }
      const ocrInputBlob = await canvasToBlob(canvas, "image/png");

      const res = await worker.recognize(
        ocrInputBlob,
        { pdfTitle: `${baseName} Page ${p}`, rotateAuto: true },
        { text: true, pdf: true }
      );

      pageTexts.push(`=== Page ${p} ===\n\n${res.data.text.trim()}`);
      confidenceSum += res.data.confidence || 0;

      if (res.data.pdf && res.data.pdf.length > 0) {
        const ocrPageDoc = await PDFDocument.load(new Uint8Array(res.data.pdf));
        const copied = await searchablePdf.copyPages(
          ocrPageDoc,
          ocrPageDoc.getPageIndices()
        );
        copied.forEach((cp) => searchablePdf.addPage(cp));
      } else {
        const pngBytes = new Uint8Array(await originalBlob.arrayBuffer());
        const img = await searchablePdf.embedPng(pngBytes);
        const outPage = searchablePdf.addPage([unscaled.width, unscaled.height]);
        outPage.drawImage(img, {
          x: 0,
          y: 0,
          width: unscaled.width,
          height: unscaled.height,
        });
      }

      disposeCanvas(canvas);
    }
  } finally {
    await worker.terminate();
    await pdf.destroy();
  }

  throwIfAborted(signal);
  onProgress?.(92, "Packaging searchable PDF, DOCX, and text outputs...");
  const fullText = pageTexts.join("\n\n").trim() || "No readable text recognized.";
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;
  const avgConfidence = Math.round(confidenceSum / Math.max(1, totalPages));

  const pdfBytes = await searchablePdf.save({ useObjectStreams: true });
  const searchableBlob = new Blob([pdfBytes.slice()], { type: "application/pdf" });
  const txtBlob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
  const docxBlob = await buildOcrDocxBlob(fullText, lang, baseName);

  onProgress?.(100, "OCR complete");

  return {
    primaryBlob: searchableBlob,
    primaryFilename: `${baseName}-ocr-searchable.pdf`,
    summary: `Recognized ~${wordCount.toLocaleString()} words across ${totalPages} page(s) (${avgConfidence}% average confidence). Created searchable PDF + DOCX + TXT.`,
    textPreview: fullText.slice(0, 3000),
    stats: [
      { label: "Pages OCR'd", value: String(totalPages) },
      { label: "Words Found", value: wordCount.toLocaleString() },
      { label: "Avg Confidence", value: `${avgConfidence}%` },
      { label: "PDF Size", value: formatBytes(searchableBlob.size) },
    ],
    items: [
      {
        name: `${baseName}-ocr.docx`,
        blob: docxBlob,
        meta: `Word Document · ${formatBytes(docxBlob.size)}`,
      },
      {
        name: `${baseName}-ocr.txt`,
        blob: txtBlob,
        meta: `Plain Text · ${formatBytes(txtBlob.size)}`,
      },
    ],
  };
}

async function prepareImageBlobForOcr(
  file: File,
  enhance: boolean
): Promise<Blob> {
  if (typeof createImageBitmap !== "function") {
    return file;
  }
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    // Upscale small screenshots (< 1100px wide) up to 2x so Tesseract reads crisp glyphs
    const scale = bmp.width < 1100 ? Math.min(2.2, 1600 / Math.max(1, bmp.width)) : 1;
    const w = Math.min(2600, Math.max(1, Math.round(bmp.width * scale)));
    const h = Math.min(2600, Math.max(1, Math.round(bmp.height * scale)));
    const canvas = createWorkingCanvas(w, h);
    const ctx = canvas.getContext("2d") as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (!ctx) {
      bmp.close();
      disposeCanvas(canvas);
      return file;
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();

    if (enhance) {
      preprocessCanvasForOcr(canvas);
    }
    const blob = await canvasToBlob(canvas, "image/png");
    disposeCanvas(canvas);
    return blob;
  } catch {
    return file;
  }
}

export async function imageToTextOcr(
  file: File,
  options: OcrOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected image file is empty.");
  }
  throwIfAborted(signal);
  const lang = options.language ?? "eng";
  const enhance = options.enhanceContrast ?? true;
  const baseName = stripExtension(file.name);

  onProgress?.(8, "Preprocessing image for OCR...");
  const preparedBlob = await prepareImageBlobForOcr(file, enhance);
  throwIfAborted(signal);

  onProgress?.(16, `Initializing Tesseract OCR (${lang})...`);
  const worker = await createConfiguredOcrWorker(lang, onProgress);

  try {
    const res = await worker.recognize(
      preparedBlob,
      { rotateAuto: true },
      { text: true }
    );
    const text = res.data.text.trim() || "No readable text detected in this image.";
    const words = text.split(/\s+/).filter(Boolean).length;
    const confidence = Math.round(res.data.confidence || 0);

    const txtBlob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const docxBlob = await buildOcrDocxBlob(text, lang, baseName);

    onProgress?.(100, "Text recognized");

    return {
      primaryBlob: txtBlob,
      primaryFilename: `${baseName}-ocr.txt`,
      summary: `Extracted ${words.toLocaleString()} words (${confidence}% confidence) from "${file.name}".`,
      textPreview: text,
      stats: [
        { label: "Words", value: words.toLocaleString() },
        { label: "Confidence", value: `${confidence}%` },
        { label: "Language", value: lang.toUpperCase() },
      ],
      items: [
        {
          name: `${baseName}-ocr.docx`,
          blob: docxBlob,
          meta: `Word Document · ${formatBytes(docxBlob.size)}`,
        },
      ],
    };
  } finally {
    await worker.terminate();
  }
}
