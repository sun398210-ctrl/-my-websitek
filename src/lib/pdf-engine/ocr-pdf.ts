import { Document, Packer, Paragraph, TextRun } from "docx";
import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { canvasToBlob, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface OcrOptions {
  language?: string; // e.g., "eng", "spa", "fra", "deu", "ara", "urd", "hin", "chi_sim"
}

export async function ocrPdfFile(
  file: File,
  options: OcrOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const lang = options.language ?? "eng";
  const baseName = stripExtension(file.name);
  const buffer = await readValidPdfBuffer(file);

  onProgress?.(8, "Loading PDF pages for optical character recognition...");
  const pdf = await loadPdfJsDocument(buffer);
  const totalPages = pdf.numPages;

  onProgress?.(16, `Initializing Tesseract OCR (${lang})...`);
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(lang, 1, {
    logger: (m) => {
      if (m.status === "loading language traineddata") {
        onProgress?.(18, `Loading OCR language data (${lang})...`);
      }
    },
  });

  const searchablePdf = await PDFDocument.create();
  searchablePdf.setCreator("PDF-Converter7 OCR");
  searchablePdf.setTitle(baseName);

  const pageTexts: string[] = [];
  let confidenceSum = 0;

  try {
    for (let p = 1; p <= totalPages; p++) {
      const pct = 22 + Math.round(((p - 1) / totalPages) * 68);
      onProgress?.(pct, `Running OCR on page ${p} of ${totalPages}...`);

      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Unable to initialize 2D canvas for OCR.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport,
        background: "rgb(255,255,255)",
      }).promise;

      const pngBlob = await canvasToBlob(canvas, "image/png");
      const res = await worker.recognize(
        pngBlob,
        { pdfTitle: `${baseName} Page ${p}` },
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
        const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
        const img = await searchablePdf.embedPng(pngBytes);
        const outPage = searchablePdf.addPage([viewport.width / 2, viewport.height / 2]);
        outPage.drawImage(img, {
          x: 0,
          y: 0,
          width: viewport.width / 2,
          height: viewport.height / 2,
        });
      }

      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    await worker.terminate();
    await pdf.destroy();
  }

  onProgress?.(92, "Packaging searchable PDF and text outputs...");
  const fullText = pageTexts.join("\n\n").trim() || "No readable text recognized.";
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;
  const avgConfidence = Math.round(confidenceSum / Math.max(1, totalPages));

  const pdfBytes = await searchablePdf.save({ useObjectStreams: true });
  const searchableBlob = new Blob([pdfBytes.slice()], { type: "application/pdf" });
  const txtBlob = new Blob([fullText], { type: "text/plain;charset=utf-8" });

  onProgress?.(100, "OCR complete");

  return {
    primaryBlob: searchableBlob,
    primaryFilename: `${baseName}-ocr-searchable.pdf`,
    summary: `Recognized ~${wordCount.toLocaleString()} words across ${totalPages} page(s) (${avgConfidence}% average confidence). Created searchable PDF + .txt.`,
    textPreview: fullText.slice(0, 3000),
    stats: [
      { label: "Pages OCR'd", value: String(totalPages) },
      { label: "Words Found", value: wordCount.toLocaleString() },
      { label: "Avg Confidence", value: `${avgConfidence}%` },
      { label: "PDF Size", value: formatBytes(searchableBlob.size) },
    ],
    items: [
      {
        name: `${baseName}-ocr.txt`,
        blob: txtBlob,
        meta: `Plain Text · ${formatBytes(txtBlob.size)}`,
      },
    ],
  };
}

export async function imageToTextOcr(
  file: File,
  options: OcrOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected image file is empty.");
  }
  const lang = options.language ?? "eng";
  const baseName = stripExtension(file.name);

  onProgress?.(12, `Initializing Tesseract OCR (${lang})...`);
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(lang, 1, {
    logger: (m) => {
      if (m.status === "recognizing text") {
        onProgress?.(
          25 + Math.round((m.progress || 0) * 65),
          "Recognizing text inside image..."
        );
      }
    },
  });

  try {
    const res = await worker.recognize(file, {}, { text: true });
    const text = res.data.text.trim() || "No readable text detected in this image.";
    const words = text.split(/\s+/).filter(Boolean).length;
    const confidence = Math.round(res.data.confidence || 0);

    const txtBlob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const docxDoc = new Document({
      creator: "PDF-Converter7 OCR",
      sections: [
        {
          children: text.split(/\r?\n/).map(
            (line) =>
              new Paragraph({
                children: [new TextRun(line)],
              })
          ),
        },
      ],
    });
    const docxBlob = await Packer.toBlob(docxDoc);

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
