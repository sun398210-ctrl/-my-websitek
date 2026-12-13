import { extractStructuredPdfText } from "./pdf-text-extractor";
import { readValidPdfBuffer } from "./shared";
import { stripExtension, type ConversionResult, type ProgressCallback } from "./types";

export interface PdfToTextOptions {
  includePageHeaders?: boolean;
}

export async function convertPdfToText(
  file: File,
  options: PdfToTextOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const includeHeaders = options.includePageHeaders ?? true;
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress);

  onProgress?.(88, "Formatting plain text output...");

  const combined = extracted.pages
    .map((page) => {
      const body = page.plainText || "[No extractable text found on this page — scanned pages require OCR]";
      return includeHeaders ? `=== Page ${page.pageNumber} ===\n\n${body}` : body;
    })
    .join("\n\n");

  const finalText = combined.trim() || "No selectable text found in this PDF.";
  const blob = new Blob([finalText], { type: "text/plain;charset=utf-8" });
  const filename = `${stripExtension(file.name)}.txt`;

  onProgress?.(100, "Text extraction complete");

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Extracted ${extracted.wordCount.toLocaleString()} words across ${extracted.pageCount} page${extracted.pageCount === 1 ? "" : "s"}.`,
    stats: [
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Words", value: extracted.wordCount.toLocaleString() },
      { label: "Characters", value: finalText.length.toLocaleString() },
    ],
    textPreview: finalText,
  };
}
