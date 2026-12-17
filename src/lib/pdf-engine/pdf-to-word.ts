import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { extractPageEmbeddedImages } from "./pdf-image-extractor";
import { extractStructuredPdfTextFromDoc, type ExtractedLine } from "./pdf-text-extractor";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface PdfToWordOptions {
  includeImages?: boolean;
  detectTables?: boolean;
}

interface TableGroup {
  startLineIdx: number;
  endLineIdx: number;
  rows: string[][];
}

function splitLineIntoGapCells(line: ExtractedLine): string[] | null {
  if (line.spans.length === 0) return null;
  // Detect multi-column gaps inside a single line (3+ spaces or distinct wide jumps)
  const parts = line.text.split(/\s{3,}/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) return parts;
  return null;
}

function detectLineTables(lines: ExtractedLine[]): TableGroup[] {
  const groups: TableGroup[] = [];
  let i = 0;
  while (i < lines.length) {
    const cells = splitLineIntoGapCells(lines[i]);
    if (!cells) {
      i++;
      continue;
    }
    const start = i;
    const rows: string[][] = [cells];
    let j = i + 1;
    while (j < lines.length) {
      const nextCells = splitLineIntoGapCells(lines[j]);
      if (!nextCells || Math.abs(nextCells.length - cells.length) > 1) break;
      rows.push(nextCells);
      j++;
    }
    if (rows.length >= 2) {
      groups.push({ startLineIdx: start, endLineIdx: j - 1, rows });
    }
    i = j;
  }
  return groups;
}

function buildWordTable(rows: string[][]): Table {
  const colCount = Math.max(1, ...rows.map((r) => r.length));
  const colWidthPct = Math.floor(100 / colCount);

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map((row, rIdx) => {
      const isHeader = rIdx === 0;
      return new TableRow({
        tableHeader: isHeader,
        children: Array.from({ length: colCount }, (_, cIdx) => {
          const val = row[cIdx] ?? "";
          return new TableCell({
            width: { size: colWidthPct, type: WidthType.PERCENTAGE },
            shading: isHeader
              ? { fill: "EFF6FF", type: ShadingType.CLEAR, color: "auto" }
              : undefined,
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
              left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
              right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
            },
            children: [
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: val,
                    bold: isHeader,
                    size: 20,
                  }),
                ],
              }),
            ],
          });
        }),
      });
    }),
  });
}

function toDocxAlign(align: "left" | "center" | "right") {
  if (align === "center") return AlignmentType.CENTER;
  if (align === "right") return AlignmentType.RIGHT;
  return AlignmentType.LEFT;
}

export async function convertPdfToWord(
  file: File,
  onProgress?: ProgressCallback,
  options: PdfToWordOptions = {},
  signal?: AbortSignal
): Promise<ConversionResult> {
  const includeImages = options.includeImages ?? true;
  const detectTables = options.detectTables ?? true;

  const buffer = await readValidPdfBuffer(file);
  throwIfAborted(signal);
  onProgress?.(8, "Loading PDF document...");
  const pdf = await loadPdfJsDocument(buffer);

  let extracted;
  const imagesByPage = new Map<
    number,
    { bytes: Uint8Array; width: number; height: number }[]
  >();

  try {
    extracted = await extractStructuredPdfTextFromDoc(pdf, onProgress, signal);

    if (includeImages && (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined")) {
      for (let p = 1; p <= pdf.numPages; p++) {
        throwIfAborted(signal);
        const page = await pdf.getPage(p);
        const imgs = await extractPageEmbeddedImages(page, p, "png", 0.9, 6);
        if (imgs.length > 0) {
          imagesByPage.set(
            p,
            imgs.map((img) => ({
              bytes: img.bytes,
              width: img.width,
              height: img.height,
            }))
          );
        }
      }
    }
  } finally {
    await pdf.destroy();
  }

  throwIfAborted(signal);
  onProgress?.(82, "Building Word (.docx) document...");

  const children: (Paragraph | Table)[] = [];
  const bodySize = extracted.medianBodyFontSize;
  let scannedPageCount = 0;
  let embeddedImageCount = 0;
  let detectedTableCount = 0;

  const firstPageW = extracted.pages[0]?.width ?? 595.28;
  const firstPageH = extracted.pages[0]?.height ?? 841.89;
  const maxImgDisplayPx = 540;

  extracted.pages.forEach((page, pageIndex) => {
    if (pageIndex > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const pageImages = imagesByPage.get(page.pageNumber) ?? [];

    if (page.paragraphs.length === 0 && pageImages.length === 0) {
      scannedPageCount += 1;
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[Page ${page.pageNumber}: No selectable text detected — this appears to be a scanned or image-only page. Run this file through OCR PDF to extract editable text.]`,
              italics: true,
              color: "64748B",
            }),
          ],
        })
      );
      return;
    }

    // Track lines covered by tables so we don't duplicate table content as paragraphs
    const normalizeSpaces = (s: string) => s.replace(/\s+/g, " ").trim();
    const tables = detectTables ? detectLineTables(page.lines) : [];
    const tableTextsNorm: string[] = [];
    const insertedTableAtText = new Map<string, TableGroup>();
    for (const t of tables) {
      const firstLineText = page.lines[t.startLineIdx]?.text;
      if (firstLineText) {
        insertedTableAtText.set(normalizeSpaces(firstLineText), t);
      }
      for (let li = t.startLineIdx; li <= t.endLineIdx; li++) {
        tableTextsNorm.push(normalizeSpaces(page.lines[li].text));
      }
    }

    for (const para of page.paragraphs) {
      const normPara = normalizeSpaces(para.text);
      // Check if paragraph starts/contains a detected table
      let matchedTable: TableGroup | undefined;
      for (const [normKey, grp] of insertedTableAtText.entries()) {
        if (normPara.startsWith(normKey) || normPara.includes(normKey)) {
          matchedTable = grp;
          insertedTableAtText.delete(normKey);
          break;
        }
      }

      if (matchedTable) {
        detectedTableCount += 1;
        children.push(buildWordTable(matchedTable.rows));
        children.push(new Paragraph({ spacing: { after: 100 }, children: [] }));
        continue;
      }

      if (
        tableTextsNorm.some(
          (lt) => lt.length >= 6 && (normPara === lt || normPara.includes(lt))
        )
      ) {
        continue;
      }

      const ratio = para.avgFontSize / Math.max(8, bodySize);
      const runs =
        para.spans.length > 0
          ? para.spans.map(
              (sp) =>
                new TextRun({
                  text: sp.text,
                  bold: sp.bold,
                  italics: sp.italic,
                  size: Math.max(16, Math.min(48, Math.round(sp.fontSize * 2))),
                  rightToLeft: para.isRtl || undefined,
                })
            )
          : [
              new TextRun({
                text: para.text,
                bold: para.bold,
                italics: para.italic,
                size: 22,
                rightToLeft: para.isRtl || undefined,
              }),
            ];

      if (ratio >= 1.45 && para.text.length < 180) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            alignment: toDocxAlign(para.alignment),
            bidirectional: para.isRtl || undefined,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: para.text,
                bold: true,
                size: 32,
                color: "1E293B",
                rightToLeft: para.isRtl || undefined,
              }),
            ],
          })
        );
      } else if (ratio >= 1.18 && para.text.length < 220) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            alignment: toDocxAlign(para.alignment),
            bidirectional: para.isRtl || undefined,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: para.text,
                bold: true,
                size: 26,
                color: "1E3A8A",
                rightToLeft: para.isRtl || undefined,
              }),
            ],
          })
        );
      } else if (para.isBullet) {
        const cleanBullet = para.text.replace(/^[•●▪◦‣\-–—*]\s+/, "");
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            alignment: toDocxAlign(para.alignment),
            bidirectional: para.isRtl || undefined,
            spacing: { after: 90, line: 276 },
            children: [
              new TextRun({
                text: cleanBullet,
                bold: para.bold,
                italics: para.italic,
                size: 22,
                rightToLeft: para.isRtl || undefined,
              }),
            ],
          })
        );
      } else {
        children.push(
          new Paragraph({
            alignment: toDocxAlign(para.alignment),
            bidirectional: para.isRtl || undefined,
            spacing: { after: 140, line: 276 },
            children: runs,
          })
        );
      }
    }

    for (const img of pageImages) {
      embeddedImageCount += 1;
      const scale = Math.min(1, maxImgDisplayPx / Math.max(1, img.width));
      const w = Math.max(40, Math.round(img.width * scale));
      const h = Math.max(30, Math.round(img.height * scale));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 160 },
          children: [
            new ImageRun({
              type: "png",
              data: img.bytes,
              transformation: { width: w, height: h },
            }),
          ],
        })
      );
    }
  });

  if (children.length === 0) {
    children.push(
      new Paragraph({
        children: [new TextRun("No selectable text detected in this PDF.")],
      })
    );
  }

  // Convert PDF points (1 pt = 20 twips) to DOCX page dimensions
  const doc = new Document({
    creator: "PDF-Converter7",
    title: stripExtension(file.name),
    description: "Converted from PDF to Word in browser using PDF-Converter7",
    sections: [
      {
        properties: {
          page: {
            size: {
              width: Math.round(firstPageW * 20),
              height: Math.round(firstPageH * 20),
            },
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
    summary: `Converted ${extracted.pageCount} PDF page${extracted.pageCount === 1 ? "" : "s"} into an editable .docx document (${detectedTableCount} table(s), ${embeddedImageCount} embedded image(s)).${scannedNote}`,
    stats: [
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Words", value: extracted.wordCount.toLocaleString() },
      { label: "Tables / Images", value: `${detectedTableCount} / ${embeddedImageCount}` },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
    textPreview: previewText || undefined,
  };
}
