import {
  Document,
  HeadingLevel,
  Packer,
  PageBreak,
  Paragraph,
  TextRun,
} from "docx";
import { extractStructuredPdfText } from "./pdf-text-extractor";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export async function convertPdfToWord(
  file: File,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress);

  onProgress?.(82, "Building Word (.docx) document...");

  const children: Paragraph[] = [];
  const bodySize = extracted.medianBodyFontSize;
  let scannedPageCount = 0;

  extracted.pages.forEach((page, pageIndex) => {
    if (pageIndex > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    if (page.paragraphs.length === 0) {
      scannedPageCount += 1;
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[Page ${page.pageNumber}: No selectable text detected — this appears to be a scanned or image-only page. Run this file through OCR PDF to extract text.]`,
              italics: true,
              color: "64748B",
            }),
          ],
        })
      );
      return;
    }

    for (const para of page.paragraphs) {
      const ratio = para.avgFontSize / Math.max(8, bodySize);

      if (ratio >= 1.45 && para.text.length < 180) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: para.text,
                bold: true,
                size: 32,
                color: "1E293B",
              }),
            ],
          })
        );
      } else if (ratio >= 1.18 && para.text.length < 220) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: para.text,
                bold: true,
                size: 26,
                color: "1E3A8A",
              }),
            ],
          })
        );
      } else if (para.isBullet) {
        const cleanBullet = para.text.replace(/^[•●▪◦‣\-–—*]\s+/, "");
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 90, line: 276 },
            children: [
              new TextRun({
                text: cleanBullet,
                bold: para.bold,
                italics: para.italic,
                size: 22,
              }),
            ],
          })
        );
      } else {
        children.push(
          new Paragraph({
            spacing: { after: 140, line: 276 },
            children: [
              new TextRun({
                text: para.text,
                bold: para.bold,
                italics: para.italic,
                size: 22,
              }),
            ],
          })
        );
      }
    }
  });

  if (children.length === 0) {
    children.push(
      new Paragraph({
        children: [new TextRun("No selectable text detected in this PDF.")],
      })
    );
  }

  const doc = new Document({
    creator: "PDF-Converter7",
    title: stripExtension(file.name),
    description: "Converted from PDF to Word in browser using PDF-Converter7",
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children,
      },
    ],
  });

  onProgress?.(94, "Packaging .docx archive...");
  const blob = await Packer.toBlob(doc);
  const filename = `${stripExtension(file.name)}.docx`;

  const previewText = extracted.pages
    .map((p) => p.plainText)
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 1400);

  onProgress?.(100, "Word document ready");

  const scannedNote =
    scannedPageCount > 0
      ? ` Note: ${scannedPageCount} page(s) contained no selectable text (try OCR PDF for scanned documents).`
      : "";

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Converted ${extracted.pageCount} PDF page${extracted.pageCount === 1 ? "" : "s"} into an editable .docx document.${scannedNote}`,
    stats: [
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Words", value: extracted.wordCount.toLocaleString() },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
    textPreview: previewText || undefined,
  };
}
