import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

interface DocBlock {
  kind: "h1" | "h2" | "h3" | "p" | "li";
  runs: { text: string; bold: boolean; italic: boolean }[];
}

const WINANSI_REPLACEMENTS: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201A": ",",
  "\u201C": '"',
  "\u201D": '"',
  "\u201E": '"',
  "\u2013": "-",
  "\u2014": "--",
  "\u2015": "--",
  "\u2026": "...",
  "\u2022": "*",
  "\u25CF": "*",
  "\u25E6": "-",
  "\u25AA": "-",
  "\u00A0": " ",
  "\u200B": "",
  "\u200C": "",
  "\u200D": "",
  "\uFEFF": "",
  "\u2192": "->",
  "\u2190": "<-",
  "\u2713": "[x]",
  "\u2714": "[x]",
  "\u00D7": "x",
  "\u2212": "-",
};

function hasNonWinAnsiUnicode(input: string): boolean {
  for (const ch of input) {
    if (ch in WINANSI_REPLACEMENTS) continue;
    const code = ch.charCodeAt(0);
    if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255) || code === 9 || code === 10 || code === 13) {
      continue;
    }
    return true;
  }
  return false;
}

async function renderUnicodeLineToPngBytes(
  text: string,
  fontSize: number,
  bold: boolean,
  italic: boolean,
  maxWidth: number,
  isRtl: boolean
): Promise<{ pngBytes: Uint8Array; width: number; height: number } | null> {
  if (typeof document === "undefined") return null;
  const dpr = 2;
  const linePx = Math.ceil(fontSize * 1.45);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(maxWidth * dpr));
  canvas.height = Math.max(1, Math.ceil(linePx * dpr));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, maxWidth, linePx);
  ctx.font = `${italic ? "italic " : ""}${bold ? "700 " : "400 "}${fontSize}px system-ui, -apple-system, 'Segoe UI', 'Noto Sans Arabic', 'Noto Sans Devanagari', sans-serif`;
  ctx.fillStyle = "#1e293b";
  ctx.textBaseline = "middle";
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillText(text, isRtl ? maxWidth : 0, linePx / 2, maxWidth);

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) return null;
  return {
    pngBytes: new Uint8Array(await blob.arrayBuffer()),
    width: maxWidth,
    height: linePx,
  };
}

function wrapUnicodeText(text: string, maxWidth: number, fontSize: number, bold: boolean): string[] {
  if (typeof document === "undefined") return [text];
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return [text];
  ctx.font = `${bold ? "700 " : "400 "}${fontSize}px system-ui, -apple-system, 'Segoe UI', 'Noto Sans Arabic', 'Noto Sans Devanagari', sans-serif`;

  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let curr = "";
  for (const w of words) {
    const next = curr ? `${curr} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && curr) {
      lines.push(curr);
      curr = w;
    } else {
      curr = next;
    }
  }
  if (curr) lines.push(curr);
  canvas.width = 0;
  canvas.height = 0;
  return lines.length > 0 ? lines : [text];
}

function sanitizeWinAnsi(input: string): string {
  let out = "";
  for (const ch of input) {
    if (ch in WINANSI_REPLACEMENTS) {
      out += WINANSI_REPLACEMENTS[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    // Basic printable ASCII + Latin-1 supplement supported by WinAnsi.
    if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) {
      out += ch;
    } else if (code === 9 || code === 10 || code === 13) {
      out += " ";
    } else {
      out += "?";
    }
  }
  return out;
}

function canMeasureWithStandardFont(font: PDFFont, text: string): boolean {
  try {
    font.widthOfTextAtSize(text, 11);
    return true;
  } catch {
    return false;
  }
}

function extractInlineRuns(
  node: Node,
  bold = false,
  italic = false
): { text: string; bold: boolean; italic: boolean }[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const raw = node.textContent ?? "";
    if (!raw) return [];
    return [{ text: raw, bold, italic }];
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return [];

  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === "br") {
    return [{ text: "\n", bold, italic }];
  }
  const nextBold = bold || tag === "strong" || tag === "b" || tag === "th";
  const nextItalic = italic || tag === "em" || tag === "i";

  const runs: { text: string; bold: boolean; italic: boolean }[] = [];
  for (const child of Array.from(el.childNodes)) {
    runs.push(...extractInlineRuns(child, nextBold, nextItalic));
  }
  return runs;
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function parseHtmlToBlocks(html: string): DocBlock[] {
  if (typeof DOMParser === "undefined") {
    const blocks: DocBlock[] = [];
    const blockRegex = /<(h1|h2|h3|h4|h5|h6|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let match: RegExpExecArray | null;
    while ((match = blockRegex.exec(html)) !== null) {
      const tag = match[1].toLowerCase();
      const text = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim();
      if (!text) continue;
      const kind: DocBlock["kind"] =
        tag === "h1"
          ? "h1"
          : tag === "h2"
          ? "h2"
          : tag.startsWith("h")
          ? "h3"
          : tag === "li"
          ? "li"
          : "p";
      blocks.push({
        kind,
        runs: [{ text: kind === "li" ? `* ${text}` : text, bold: kind !== "p", italic: false }],
      });
    }
    return blocks;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks: DocBlock[] = [];

  const pushRuns = (kind: DocBlock["kind"], el: Element) => {
    const runs = extractInlineRuns(el);
    const joined = runs.map((r) => r.text).join("").trim();
    if (!joined) return;
    blocks.push({ kind, runs });
  };

  const walk = (root: Element) => {
    for (const child of Array.from(root.children)) {
      const tag = child.tagName.toLowerCase();
      if (tag === "h1") {
        pushRuns("h1", child);
      } else if (tag === "h2") {
        pushRuns("h2", child);
      } else if (tag === "h3" || tag === "h4" || tag === "h5" || tag === "h6") {
        pushRuns("h3", child);
      } else if (tag === "li") {
        pushRuns("li", child);
      } else if (tag === "ul" || tag === "ol") {
        for (const li of Array.from(child.children)) {
          if (li.tagName.toLowerCase() === "li") {
            const prefix =
              tag === "ol"
                ? `${Array.from(child.children).indexOf(li) + 1}. `
                : "* ";
            const runs = extractInlineRuns(li);
            if (runs.map((r) => r.text).join("").trim()) {
              blocks.push({
                kind: "li",
                runs: [{ text: prefix, bold: true, italic: false }, ...runs],
              });
            }
          }
        }
      } else if (tag === "table") {
        for (const row of Array.from(child.querySelectorAll("tr"))) {
          const cells = Array.from(row.querySelectorAll("th,td"))
            .map((c) => (c.textContent ?? "").trim())
            .filter(Boolean);
          if (cells.length > 0) {
            blocks.push({
              kind: "p",
              runs: [
                {
                  text: cells.join("   |   "),
                  bold: row.querySelectorAll("th").length > 0,
                  italic: false,
                },
              ],
            });
          }
        }
      } else if (tag === "p" || tag === "blockquote") {
        pushRuns("p", child);
      } else {
        walk(child);
      }
    }
  };

  walk(doc.body);
  return blocks;
}

export async function convertWordToPdf(
  file: File,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected Word or text file is empty.");
  }
  onProgress?.(12, "Reading Word document...");
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  const arrayBuffer = await file.arrayBuffer();

  let blocks: DocBlock[] = [];
  let plainPreview = "";

  if (ext === "txt") {
    const text = new TextDecoder().decode(arrayBuffer);
    plainPreview = text;
    blocks = text
      .split(/\r?\n\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => ({
        kind: "p" as const,
        runs: [{ text: p.replace(/\r?\n/g, " "), bold: false, italic: false }],
      }));
  } else if (ext === "doc") {
    throw new Error(
      "Legacy binary .doc format is not supported directly in the browser. Please save as .docx in Word, LibreOffice, or Google Docs and try again."
    );
  } else {
    onProgress?.(32, "Parsing .docx styles and paragraphs...");
    const mammothModule = await import("mammoth");
    const mammoth = mammothModule.default ?? mammothModule;
    const mammothInput =
      typeof window === "undefined"
        ? { buffer: Buffer.from(arrayBuffer) }
        : { arrayBuffer };
    const htmlRes = await mammoth.convertToHtml(mammothInput);
    const textRes = await mammoth.extractRawText(mammothInput);
    plainPreview = textRes.value;
    blocks = parseHtmlToBlocks(htmlRes.value);
  }

  if (blocks.length === 0) {
    const fallbackText = plainPreview.trim() || "Empty document";
    blocks = [
      {
        kind: "p",
        runs: [{ text: fallbackText, bold: false, italic: false }],
      },
    ];
  }

  onProgress?.(58, "Laying out PDF pages...");

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(stripExtension(file.name));
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setProducer("PDF-Converter7 Browser Converter");

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const fontBoldItalic = await pdfDoc.embedFont(
    StandardFonts.HelveticaBoldOblique
  );

  const pickFont = (bold: boolean, italic: boolean) => {
    if (bold && italic) return fontBoldItalic;
    if (bold) return fontBold;
    if (italic) return fontItalic;
    return fontRegular;
  };

  // A4 dimensions in points
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 56;
  const marginTop = 60;
  const marginBottom = 56;
  const maxContentWidth = pageWidth - marginX * 2;

  const pages: PDFPage[] = [];
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  pages.push(page);
  let cursorY = pageHeight - marginTop;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < marginBottom) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      pages.push(page);
      cursorY = pageHeight - marginTop;
    }
  };

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    if (bIdx % 10 === 0) {
      const pct = 60 + Math.round((bIdx / Math.max(1, blocks.length)) * 28);
      onProgress?.(pct, "Rendering formatted typography...");
    }

    const block = blocks[bIdx];
    const fontSize =
      block.kind === "h1"
        ? 20
        : block.kind === "h2"
          ? 15
          : block.kind === "h3"
            ? 12.5
            : 11;
    const lineHeight = fontSize * 1.45;
    const spaceBefore =
      block.kind === "h1"
        ? 10
        : block.kind === "h2"
          ? 8
          : block.kind === "h3"
            ? 6
            : 0;
    const spaceAfter =
      block.kind === "h1"
        ? 10
        : block.kind === "h2"
          ? 8
          : block.kind === "li"
            ? 5
            : 9;
    const indent = block.kind === "li" ? 16 : 0;
    const availableWidth = maxContentWidth - indent;
    const textColor =
      block.kind === "h1"
        ? rgb(0.08, 0.14, 0.28)
        : block.kind === "h2"
          ? rgb(0.1, 0.25, 0.55)
          : rgb(0.12, 0.16, 0.22);

    cursorY -= spaceBefore;

    const rawParagraphText = block.runs.map((r) => r.text).join("").replace(/\s+/g, " ").trim();
    if (rawParagraphText && hasNonWinAnsiUnicode(rawParagraphText) && typeof document !== "undefined") {
      const isBoldBlock = block.kind.startsWith("h") || block.runs.some((r) => r.bold);
      const isItalicBlock = block.runs.every((r) => r.italic);
      const isRtlBlock = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
        rawParagraphText
      );
      const wrapped = wrapUnicodeText(rawParagraphText, availableWidth, fontSize, isBoldBlock);
      for (const wLine of wrapped) {
        ensureSpace(lineHeight);
        const rendered = await renderUnicodeLineToPngBytes(
          wLine,
          fontSize,
          isBoldBlock,
          isItalicBlock,
          availableWidth,
          isRtlBlock
        );
        if (rendered) {
          const img = await pdfDoc.embedPng(rendered.pngBytes);
          page.drawImage(img, {
            x: marginX + indent,
            y: cursorY - rendered.height + fontSize * 0.85,
            width: rendered.width,
            height: rendered.height,
          });
        }
        cursorY -= lineHeight;
      }
      cursorY -= spaceAfter;
      continue;
    }

    // Flatten runs into word tokens keeping style metadata
    const tokens: { text: string; bold: boolean; italic: boolean }[] = [];
    for (const run of block.runs) {
      const safe = sanitizeWinAnsi(run.text);
      const parts = safe.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        tokens.push({
          text: part,
          bold: run.bold || block.kind.startsWith("h"),
          italic: run.italic,
        });
      }
    }

    type LineToken = { text: string; font: PDFFont; width: number };
    const lines: LineToken[][] = [];
    let currentLine: LineToken[] = [];
    let currentWidth = 0;

    for (const tok of tokens) {
      if (tok.text === "\n") {
        lines.push(currentLine);
        currentLine = [];
        currentWidth = 0;
        continue;
      }
      const font = pickFont(tok.bold, tok.italic);
      const cleanText = canMeasureWithStandardFont(font, tok.text)
        ? tok.text
        : tok.text.replace(/[^\x20-\x7E]/g, "?");
      const w = font.widthOfTextAtSize(cleanText, fontSize);

      if (currentLine.length === 0 && /^\s+$/.test(cleanText)) {
        continue;
      }

      if (currentWidth + w > availableWidth && currentLine.length > 0 && !/^\s+$/.test(cleanText)) {
        lines.push(currentLine);
        currentLine = [{ text: cleanText, font, width: w }];
        currentWidth = w;
      } else {
        currentLine.push({ text: cleanText, font, width: w });
        currentWidth += w;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    for (const line of lines) {
      ensureSpace(lineHeight);
      let drawX = marginX + indent;
      for (const seg of line) {
        page.drawText(seg.text, {
          x: drawX,
          y: cursorY,
          size: fontSize,
          font: seg.font,
          color: textColor,
        });
        drawX += seg.width;
      }
      cursorY -= lineHeight;
    }

    if (block.kind === "h1") {
      page.drawLine({
        start: { x: marginX, y: cursorY + 4 },
        end: { x: pageWidth - marginX, y: cursorY + 4 },
        thickness: 0.75,
        color: rgb(0.85, 0.9, 0.98),
      });
    }

    cursorY -= spaceAfter;
  }

  // Subtle footer with page numbers
  pages.forEach((p, idx) => {
    const label = `Page ${idx + 1} of ${pages.length}`;
    const labelWidth = fontRegular.widthOfTextAtSize(label, 9);
    p.drawText(label, {
      x: (pageWidth - labelWidth) / 2,
      y: 28,
      size: 9,
      font: fontRegular,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  onProgress?.(94, "Generating PDF file...");
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const filename = `${stripExtension(file.name)}.pdf`;

  onProgress?.(100, "PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Converted "${file.name}" into a ${pages.length}-page PDF document.`,
    stats: [
      { label: "Pages", value: String(pages.length) },
      { label: "Input Size", value: formatBytes(file.size) },
      { label: "PDF Size", value: formatBytes(blob.size) },
    ],
  };
}
