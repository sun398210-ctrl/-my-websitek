import { loadPdfJsDocument } from "./pdfjs-loader";
import type { ProgressCallback } from "./types";

export interface ExtractedSpan {
  text: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
}

export interface ExtractedLine {
  y: number;
  fontSize: number;
  text: string;
  spans: ExtractedSpan[];
}

export interface ExtractedPage {
  pageNumber: number;
  lines: ExtractedLine[];
  paragraphs: {
    text: string;
    avgFontSize: number;
    bold: boolean;
    italic: boolean;
    isBullet: boolean;
  }[];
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

export async function extractStructuredPdfText(
  buffer: ArrayBuffer,
  onProgress?: ProgressCallback
): Promise<ExtractedDocument> {
  onProgress?.(10, "Loading PDF document...");
  const pdf = await loadPdfJsDocument(buffer);
  const pageCount = pdf.numPages;

  const allFontSizes: number[] = [];
  const rawPages: { pageNumber: number; lines: ExtractedLine[] }[] = [];

  for (let p = 1; p <= pageCount; p++) {
    const pct = 15 + Math.round((p / pageCount) * 60);
    onProgress?.(pct, `Reading page ${p} of ${pageCount}...`);

    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const styles = content.styles ?? {};

    const pieces: RawTextPiece[] = [];
    for (const item of content.items) {
      if (!("str" in item) || !("transform" in item)) continue;
      if (!item.str) continue;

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

    // Cluster pieces into visual lines.
    const lines: ExtractedLine[] = [];
    let currentLine: RawTextPiece[] = [];

    const flushLine = () => {
      if (currentLine.length === 0) return;
      currentLine.sort((a, b) => a.x - b.x);

      const spans: ExtractedSpan[] = [];
      let lineText = "";
      let prevRight = currentLine[0].x;

      for (let i = 0; i < currentLine.length; i++) {
        const piece = currentLine[i];
        const gap = piece.x - prevRight;
        const needsSpace =
          i > 0 &&
          gap > piece.fontSize * 0.16 &&
          !lineText.endsWith(" ") &&
          !piece.str.startsWith(" ");

        const textSegment = (needsSpace ? " " : "") + piece.str;
        lineText += textSegment;

        const prevSpan = spans[spans.length - 1];
        if (
          prevSpan &&
          prevSpan.bold === piece.bold &&
          prevSpan.italic === piece.italic &&
          Math.abs(prevSpan.fontSize - piece.fontSize) <= 1
        ) {
          prevSpan.text += textSegment;
        } else {
          spans.push({
            text: textSegment,
            fontSize: piece.fontSize,
            bold: piece.bold,
            italic: piece.italic,
          });
        }

        prevRight = piece.x + Math.max(piece.width, piece.str.length * piece.fontSize * 0.45);
      }

      const trimmed = lineText.trim();
      if (trimmed.length > 0) {
        const lineFontSize = median(
          currentLine.map((c) => c.fontSize),
          11
        );
        lines.push({
          y: currentLine[0].y,
          fontSize: lineFontSize,
          text: trimmed,
          spans,
        });
      }
      currentLine = [];
    };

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
        flushLine();
        currentLine.push(piece);
      }
    }
    flushLine();

    rawPages.push({ pageNumber: p, lines });
  }

  const medianBodyFontSize = median(allFontSizes, 11);

  let totalWords = 0;
  const pages: ExtractedPage[] = rawPages.map(({ pageNumber, lines }) => {
    const gaps: number[] = [];
    for (let i = 1; i < lines.length; i++) {
      const gap = lines[i - 1].y - lines[i].y;
      if (gap > 2 && gap < 80) gaps.push(gap);
    }
    const baseGap = median(gaps, medianBodyFontSize * 1.35);

    const paragraphs: ExtractedPage["paragraphs"] = [];
    let bufferLines: ExtractedLine[] = [];

    const flushParagraph = () => {
      if (bufferLines.length === 0) return;
      const text = bufferLines.map((l) => l.text).join(" ").replace(/\s+/g, " ").trim();
      if (!text) {
        bufferLines = [];
        return;
      }
      const avgFontSize =
        bufferLines.reduce((sum, l) => sum + l.fontSize, 0) / bufferLines.length;
      const allSpans = bufferLines.flatMap((l) => l.spans);
      const boldChars = allSpans
        .filter((s) => s.bold)
        .reduce((acc, s) => acc + s.text.trim().length, 0);
      const totalChars = Math.max(1, text.length);
      const italicChars = allSpans
        .filter((s) => s.italic)
        .reduce((acc, s) => acc + s.text.trim().length, 0);

      paragraphs.push({
        text,
        avgFontSize,
        bold: boldChars / totalChars > 0.65,
        italic: italicChars / totalChars > 0.65,
        isBullet: isBulletLine(bufferLines[0].text),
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
      const largeGap = gap > baseGap * 1.45;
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
      lines,
      paragraphs,
      plainText,
    };
  });

  await pdf.destroy();

  return {
    pageCount,
    medianBodyFontSize,
    pages,
    wordCount: totalWords,
  };
}
