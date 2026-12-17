import { extractStructuredPdfText } from "./pdf-text-extractor";
import { readValidPdfBuffer } from "./shared";
import { stripExtension, throwIfAborted, type ConversionResult, type ProgressCallback } from "./types";

export interface PdfToTextOptions {
  includePageHeaders?: boolean;
  format?: "txt" | "md";
}

export async function convertPdfToText(
  file: File,
  options: PdfToTextOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const includeHeaders = options.includePageHeaders ?? true;
  const format = options.format ?? "txt";
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress, signal);
  throwIfAborted(signal);

  onProgress?.(88, `Formatting ${format.toUpperCase()} output...`);
  const bodySize = extracted.medianBodyFontSize;

  const combined = extracted.pages
    .map((page) => {
      let body = "";
      if (format === "md") {
        body = page.paragraphs
          .map((p) => {
            const ratio = p.avgFontSize / Math.max(8, bodySize);
            if (ratio >= 1.45 && p.text.length < 180) return `# ${p.text}`;
            if (ratio >= 1.18 && p.text.length < 220) return `## ${p.text}`;
            if (p.isBullet) return `- ${p.text.replace(/^[•●▪◦‣\-–—*]\s+/, "")}`;
            return p.text;
          })
          .join("\n\n");
      } else {
        body = page.plainText;
      }

      const content =
        body || "[No selectable text found on this page — scanned pages require OCR PDF]";
      if (!includeHeaders) return content;
      return format === "md"
        ? `---\n\n### Page ${page.pageNumber}\n\n${content}`
        : `=== Page ${page.pageNumber} ===\n\n${content}`;
    })
    .join("\n\n");

  const finalText = combined.trim() || "No selectable text found in this PDF.";
  const mime = format === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8";
  const blob = new Blob([finalText], { type: mime });
  const filename = `${stripExtension(file.name)}.${format}`;

  onProgress?.(100, "Text extraction complete");

  const scanHint =
    extracted.wordCount === 0
      ? " No selectable text found — this looks like a scanned PDF. Try OCR PDF."
      : "";

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Extracted ${extracted.wordCount.toLocaleString()} words across ${extracted.pageCount} page${extracted.pageCount === 1 ? "" : "s"} (${format.toUpperCase()}).${scanHint}`,
    stats: [
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Words", value: extracted.wordCount.toLocaleString() },
      { label: "Characters", value: finalText.length.toLocaleString() },
    ],
    textPreview: finalText,
  };
}
