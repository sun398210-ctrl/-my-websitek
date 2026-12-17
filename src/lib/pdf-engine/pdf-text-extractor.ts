import type * as PdfJsType from "pdfjs-dist";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { throwIfAborted, type ProgressCallback } from "./types";
import { isRtlText } from "./unicode-fonts";

export interface ExtractedSpan {
  text: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
}

export interface ExtractedLine {
  y: number;
  xMin: number;
  xMax: number;
  fontSize: number;
  text: string;
  isRtl: boolean;
  spans: ExtractedSpan[];
}

export interface ExtractedParagraph {
  text: string;
  spans: ExtractedSpan[];
  avgFontSize: number;
  bold: boolean;
  italic: boolean;
  isBullet: boolean;
  isRtl: boolean;
  alignment: "left" | "center" | "right";
}

export interface ExtractedPage {
  pageNumber: number;
  width: number;
  height: number;
  lines: ExtractedLine[];
  paragraphs: ExtractedParagraph[];
  plainText: string;
}

export interface ExtractedDocument {
  pageCount: number;
  medianBodyFontSize: number;
  pages: ExtractedPage[];
  wordCount: number;
}

interface RawTextPiece {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  bold: boolean;
  italic: boolean;
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function isBulletLine(text: string): boolean {
  return /^(?:[•●▪◦‣\-–—*]|\d{1,3}[.)])\s+/.test(text.trim());
}

function mergeAdjacentSpans(spans: ExtractedSpan[]): ExtractedSpan[] {
  const out: ExtractedSpan[] = [];
  for (const s of spans) {
    if (!s.text) continue;
    const prev = out[out.length - 1];
    if (
      prev &&
      prev.bold === s.bold &&
      prev.italic === s.italic &&
      Math.abs(prev.fontSize - s.fontSize) <= 1
    ) {
      prev.text += s.text;
    } else {
      out.push({ ...s });
    }
  }
  return out;
}

function buildLineFromPieces(
  pieces: RawTextPiece[],
  pageWidth: number
): ExtractedLine | null {
  if (pieces.length === 0) return null;
  const line = [...pieces];
  const sampleJoined = line.map((c) => c.str).join("");
  const lineIsRtl = isRtlText(sampleJoined);

  // Sort LTR left-to-right; for predominantly RTL lines with separate fragments, order right-to-left
  line.sort((a, b) => (lineIsRtl ? b.x - a.x : a.x - b.x));

  const spans: ExtractedSpan[] = [];
  let lineText = "";
  let xMin = Infinity;
  let xMax = -Infinity;
  let prevEdge = lineIsRtl
    ? line[0].x +
      Math.max(line[0].width, line[0].str.length * line[0].fontSize * 0.45)
    : line[0].x;

  for (let i = 0; i < line.length; i++) {
    const piece = line[i];
    const pieceWidth = Math.max(
      piece.width,
      piece.str.length * piece.fontSize * 0.45
    );
    xMin = Math.min(xMin, piece.x);
    xMax = Math.max(xMax, piece.x + pieceWidth);

    const gap = lineIsRtl
      ? prevEdge - (piece.x + pieceWidth)
      : piece.x - prevEdge;

    let sep = "";
    if (i > 0) {
      if (gap > piece.fontSize * 2.2) {
        sep = "   ";
      } else if (
        gap > piece.fontSize * 0.16 &&
        !lineText.endsWith(" ") &&
        !piece.str.startsWith(" ")
      ) {
        sep = " ";
      }
    }

    const textSegment = sep + piece.str;
    lineText += textSegment;

    spans.push({
      text: textSegment,
      fontSize: piece.fontSize,
      bold: piece.bold,
      italic: piece.italic,
    });

    prevEdge = lineIsRtl ? piece.x : piece.x + pieceWidth;
  }

  const trimmed = lineText.trim();
  if (!trimmed) return null;

  const lineFontSize = median(
    line.map((c) => c.fontSize),
    11
  );
  return {
    y: line[0].y,
    xMin: Number.isFinite(xMin) ? xMin : 0,
    xMax: Number.isFinite(xMax) ? xMax : pageWidth,
    fontSize: lineFontSize,
    text: trimmed,
    isRtl: isRtlText(trimmed),
    spans: mergeAdjacentSpans(spans),
  };
}

function countHorizontalSegments(pieces: RawTextPiece[]): number {
  if (pieces.length === 0) return 0;
  const sorted = [...pieces].sort((a, b) => a.x - b.x);
  let count = 1;
  let prevEnd =
    sorted[0].x +
    Math.max(sorted[0].width, sorted[0].str.length * sorted[0].fontSize * 0.45);
  for (let i = 1; i < sorted.length; i++) {
    const p = sorted[i];
    if (p.x - prevEnd > p.fontSize * 2.2) count++;
    const pEnd = p.x + Math.max(p.width, p.str.length * p.fontSize * 0.45);
    prevEnd = Math.max(prevEnd, pEnd);
  }
  return count;
}

/**
 * Converts baseline-grouped RawTextPiece rows into ExtractedLine[] while detecting
 * two-column prose layouts (even when left & right column lines share exact Y coordinates)
 * without breaking 3+ column financial tables.
 */
function buildOrderedLinesFromRows(
  rawRows: RawTextPiece[][],
  pageWidth: number
): ExtractedLine[] {
  const mid = pageWidth * 0.5;
  const gutterPad = pageWidth * 0.025;

  let twoColProseRows = 0;
  let multiSegRows = 0;
  let crossingRows = 0;

  for (const row of rawRows) {
    let crosses = false;
    const leftPieces: RawTextPiece[] = [];
    const rightPieces: RawTextPiece[] = [];

    for (const p of row) {
      const pWidth = Math.max(p.width, p.str.length * p.fontSize * 0.45);
      const pEnd = p.x + pWidth;
      if (p.x < mid - gutterPad && pEnd > mid + gutterPad) {
        crosses = true;
      } else if (pEnd <= mid + gutterPad) {
        leftPieces.push(p);
      } else {
        rightPieces.push(p);
      }
    }

    if (crosses) {
      crossingRows++;
      continue;
    }

    const leftSegs = countHorizontalSegments(leftPieces);
    const rightSegs = countHorizontalSegments(rightPieces);
    if (leftSegs > 1 || rightSegs > 1) {
      multiSegRows++;
    } else if (leftPieces.length > 0 && rightPieces.length > 0) {
      const leftTextLen = leftPieces.map((p) => p.str).join("").trim().length;
      const rightTextLen = rightPieces.map((p) => p.str).join("").trim().length;
      if (leftTextLen >= 10 && rightTextLen >= 10) {
        twoColProseRows++;
      }
    }
  }

  const shouldSplitByGutter =
    twoColProseRows >= 3 &&
    multiSegRows === 0 &&
    crossingRows <= Math.max(2, rawRows.length * 0.4);

  if (shouldSplitByGutter) {
    const out: ExtractedLine[] = [];
    let leftCol: ExtractedLine[] = [];
    let rightCol: ExtractedLine[] = [];

    const flushCols = () => {
      if (leftCol.length > 0) out.push(...leftCol);
      if (rightCol.length > 0) out.push(...rightCol);
      leftCol = [];
      rightCol = [];
    };

    for (const row of rawRows) {
      let crosses = false;
      const leftPieces: RawTextPiece[] = [];
      const rightPieces: RawTextPiece[] = [];
      for (const p of row) {
        const pWidth = Math.max(p.width, p.str.length * p.fontSize * 0.45);
        const pEnd = p.x + pWidth;
        if (p.x < mid - gutterPad && pEnd > mid + gutterPad) {
          crosses = true;
        } else if (pEnd <= mid + gutterPad) {
          leftPieces.push(p);
        } else {
          rightPieces.push(p);
        }
      }

      if (crosses) {
        flushCols();
        const fullLine = buildLineFromPieces(row, pageWidth);
        if (fullLine) out.push(fullLine);
      } else {
        if (leftPieces.length > 0) {
          const lLine = buildLineFromPieces(leftPieces, pageWidth);
          if (lLine) leftCol.push(lLine);
        }
        if (rightPieces.length > 0) {
          const rLine = buildLineFromPieces(rightPieces, pageWidth);
          if (rLine) rightCol.push(rLine);
        }
      }
    }
    flushCols();
    return out;
  }

  const flatLines: ExtractedLine[] = [];
  for (const row of rawRows) {
    const l = buildLineFromPieces(row, pageWidth);
    if (l) flatLines.push(l);
  }
  return orderLinesForMultiColumn(flatLines, pageWidth);
}

/**
 * Splits staggered-Y lines into reading-order chunks when a clear two-column prose
 * layout exists (left column lines followed by right column lines, preserving full-width
 * headers/footers above and below).
 */
function orderLinesForMultiColumn(lines: ExtractedLine[], pageWidth: number): ExtractedLine[] {
  if (lines.length < 8 || pageWidth <= 0) return lines;

  const mid = pageWidth * 0.5;
  const gutterPad = pageWidth * 0.04;
  let leftOnly = 0;
  let rightOnly = 0;
  let spanning = 0;

  for (const l of lines) {
    if (l.xMax <= mid - gutterPad * 0.2) leftOnly++;
    else if (l.xMin >= mid + gutterPad * 0.2) rightOnly++;
    else if (l.xMin < mid - gutterPad && l.xMax > mid + gutterPad) spanning++;
  }

  // Only treat as 2-column prose if substantial independent lines exist on BOTH sides
  if (leftOnly < 4 || rightOnly < 4 || spanning > lines.length * 0.45) {
    return lines;
  }

  // Partition vertically around full-width spanning lines
  const result: ExtractedLine[] = [];
  let leftBuf: ExtractedLine[] = [];
  let rightBuf: ExtractedLine[] = [];

  const flushColumns = () => {
    if (leftBuf.length > 0) result.push(...leftBuf);
    if (rightBuf.length > 0) result.push(...rightBuf);
    leftBuf = [];
    rightBuf = [];
  };

  for (const l of lines) {
    const isLeft = l.xMax <= mid + gutterPad * 0.3;
    const isRight = l.xMin >= mid - gutterPad * 0.3 && !isLeft;
    if (isLeft) {
      leftBuf.push(l);
    } else if (isRight) {
      rightBuf.push(l);
    } else {
      flushColumns();
      result.push(l);
    }
  }
  flushColumns();
  return result;
}

export async function extractStructuredPdfTextFromDoc(
  pdf: PdfJsType.PDFDocumentProxy,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ExtractedDocument> {
  const pageCount = pdf.numPages;
  const allFontSizes: number[] = [];
  const rawPages: { pageNumber: number; width: number; height: number; lines: ExtractedLine[] }[] = [];

  for (let p = 1; p <= pageCount; p++) {
    throwIfAborted(signal);
    const pct = 15 + Math.round((p / pageCount) * 60);
    onProgress?.(pct, `Reading page ${p} of ${pageCount}...`);

    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const styles = content.styles ?? {};

    const pieces: RawTextPiece[] = [];
    for (const item of content.items) {
      if (!("str" in item) || !("transform" in item)) continue;
      if (!item.str || !item.str.trim()) continue;

      const t = item.transform as number[];
      const fontSize = Math.max(6, Math.round(Math.hypot(t[0], t[1]) || item.height || 11));
      const styleInfo = styles[item.fontName];
      const fontHint = `${item.fontName ?? ""} ${styleInfo?.fontFamily ?? ""}`.toLowerCase();

      const bold = /bold|black|heavy|semibold|demi/.test(fontHint);
      const italic = /italic|oblique/.test(fontHint);

      if (item.str.trim().length > 0) {
        allFontSizes.push(fontSize);
      }

      pieces.push({
        str: item.str,
        x: t[4] ?? 0,
        y: t[5] ?? 0,
        width: item.width ?? 0,
        fontSize,
        bold,
        italic,
      });
    }

    // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right.
    pieces.sort((a, b) => {
      const dy = b.y - a.y;
      if (Math.abs(dy) > Math.max(3, Math.min(a.fontSize, b.fontSize) * 0.45)) {
        return dy;
      }
      return a.x - b.x;
    });

    // Group raw pieces into baseline rows first
    const rawRows: RawTextPiece[][] = [];
    let currentLine: RawTextPiece[] = [];

    for (const piece of pieces) {
      if (currentLine.length === 0) {
        currentLine.push(piece);
        continue;
      }
      const ref = currentLine[0];
      const yTol = Math.max(3, Math.max(ref.fontSize, piece.fontSize) * 0.45);
      if (Math.abs(piece.y - ref.y) <= yTol) {
        currentLine.push(piece);
      } else {
        rawRows.push(currentLine);
        currentLine = [piece];
      }
    }
    if (currentLine.length > 0) {
      rawRows.push(currentLine);
    }

    const orderedLines = buildOrderedLinesFromRows(rawRows, vp.width);
    rawPages.push({ pageNumber: p, width: vp.width, height: vp.height, lines: orderedLines });
  }

  const medianBodyFontSize = median(allFontSizes, 11);

  let totalWords = 0;
  const pages: ExtractedPage[] = rawPages.map(({ pageNumber, width, height, lines }) => {
    const gaps: number[] = [];
    for (let i = 1; i < lines.length; i++) {
      const gap = lines[i - 1].y - lines[i].y;
      if (gap > 2 && gap < 80) gaps.push(gap);
    }
    const baseGap = median(gaps, medianBodyFontSize * 1.35);

    const paragraphs: ExtractedParagraph[] = [];
    let bufferLines: ExtractedLine[] = [];

    const flushParagraph = () => {
      if (bufferLines.length === 0) return;

      // Join lines while healing trailing hyphenation across line wraps
      const combinedSpans: ExtractedSpan[] = [];
      let text = "";
      for (let i = 0; i < bufferLines.length; i++) {
        const line = bufferLines[i];
        const lineSpans = line.spans.map((s) => ({ ...s }));
        if (i > 0) {
          const prevEndsHyphen = /[A-Za-z]-$/.test(text);
          const nextStartsLower = /^[a-z]/.test(line.text);
          if (prevEndsHyphen && nextStartsLower && combinedSpans.length > 0) {
            text = text.slice(0, -1);
            const lastSpan = combinedSpans[combinedSpans.length - 1];
            lastSpan.text = lastSpan.text.replace(/-$/, "");
          } else {
            text += " ";
            if (combinedSpans.length > 0) {
              combinedSpans[combinedSpans.length - 1].text += " ";
            }
          }
        }
        text += line.text;
        combinedSpans.push(...lineSpans);
      }

      const cleanText = text.replace(/\s+/g, " ").trim();
      if (!cleanText) {
        bufferLines = [];
        return;
      }

      const mergedSpans = mergeAdjacentSpans(combinedSpans);
      const avgFontSize =
        bufferLines.reduce((sum, l) => sum + l.fontSize, 0) / bufferLines.length;
      const boldChars = mergedSpans
        .filter((s) => s.bold)
        .reduce((acc, s) => acc + s.text.trim().length, 0);
      const totalChars = Math.max(1, cleanText.length);
      const italicChars = mergedSpans
        .filter((s) => s.italic)
        .reduce((acc, s) => acc + s.text.trim().length, 0);

      const minX = Math.min(...bufferLines.map((l) => l.xMin));
      const maxX = Math.max(...bufferLines.map((l) => l.xMax));
      const centerX = (minX + maxX) / 2;
      const spanRatio = (maxX - minX) / Math.max(1, width);
      const rtl = isRtlText(cleanText);

      let alignment: "left" | "center" | "right" = rtl ? "right" : "left";
      if (
        bufferLines.length <= 2 &&
        spanRatio < 0.72 &&
        Math.abs(centerX - width / 2) < width * 0.08
      ) {
        alignment = "center";
      } else if (!rtl && spanRatio < 0.55 && minX > width * 0.55) {
        alignment = "right";
      }

      paragraphs.push({
        text: cleanText,
        spans: mergedSpans,
        avgFontSize,
        bold: boldChars / totalChars > 0.65,
        italic: italicChars / totalChars > 0.65,
        isBullet: isBulletLine(bufferLines[0].text),
        isRtl: rtl,
        alignment,
      });
      bufferLines = [];
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (bufferLines.length === 0) {
        bufferLines.push(line);
        continue;
      }
      const prev = lines[i - 1];
      const gap = prev.y - line.y;
      const fontChanged = Math.abs(line.fontSize - prev.fontSize) >= 2;
      const largeGap = gap > baseGap * 1.45 || gap < -5; // column jump goes upward (negative gap)
      const bulletStarts = isBulletLine(line.text);
      const prevWasHeading = prev.fontSize >= medianBodyFontSize * 1.2;

      if (largeGap || fontChanged || bulletStarts || prevWasHeading) {
        flushParagraph();
      }
      bufferLines.push(line);
    }
    flushParagraph();

    const plainText = paragraphs.map((p) => p.text).join("\n\n");
    const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
    totalWords += words;

    return {
      pageNumber,
      width,
      height,
      lines,
      paragraphs,
      plainText,
    };
  });

  return {
    pageCount,
    medianBodyFontSize,
    pages,
    wordCount: totalWords,
  };
}

export async function extractStructuredPdfText(
  buffer: ArrayBuffer,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ExtractedDocument> {
  throwIfAborted(signal);
  onProgress?.(10, "Loading PDF document...");
  const pdf = await loadPdfJsDocument(buffer);
  try {
    return await extractStructuredPdfTextFromDoc(pdf, onProgress, signal);
  } finally {
    await pdf.destroy();
  }
}
