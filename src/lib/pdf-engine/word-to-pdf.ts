import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { canvasToBlob, createWorkingCanvas, disposeCanvas } from "./shared";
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
  isRtlText,
  measureSmartTextWidth,
  pickUnicodeFont,
  safeVectorText,
  type UnicodeFontSet,
} from "./unicode-fonts";

export interface WordToPdfOptions {
  pageSize?: "a4" | "letter";
}

type DocBlock =
  | {
      kind: "h1" | "h2" | "h3" | "p" | "li";
      runs: { text: string; bold: boolean; italic: boolean }[];
      align?: "left" | "center" | "right";
    }
  | {
      kind: "table";
      rows: { cells: string[]; isHeader: boolean }[];
    }
  | {
      kind: "image";
      src: string;
      alt?: string;
    };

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
      const kind: "h1" | "h2" | "h3" | "p" | "li" =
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
        runs: [{ text: kind === "li" ? `• ${text}` : text, bold: kind !== "p", italic: false }],
      });
    }
    return blocks;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks: DocBlock[] = [];

  const pushImgsInside = (el: Element) => {
    for (const img of Array.from(el.querySelectorAll("img"))) {
      const src = img.getAttribute("src");
      if (src) {
        blocks.push({ kind: "image", src, alt: img.getAttribute("alt") ?? undefined });
      }
    }
  };

  const pushRuns = (kind: "h1" | "h2" | "h3" | "p" | "li", el: Element) => {
    const runs = extractInlineRuns(el);
    const joined = runs.map((r) => r.text).join("").trim();
    if (joined) {
      blocks.push({ kind, runs });
    }
    pushImgsInside(el);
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
      } else if (tag === "img") {
        const src = child.getAttribute("src");
        if (src) blocks.push({ kind: "image", src, alt: child.getAttribute("alt") ?? undefined });
      } else if (tag === "li") {
        pushRuns("li", child);
      } else if (tag === "ul" || tag === "ol") {
        let idx = 0;
        for (const li of Array.from(child.children)) {
          if (li.tagName.toLowerCase() === "li") {
            idx += 1;
            const prefix = tag === "ol" ? `${idx}. ` : "• ";
            const runs = extractInlineRuns(li);
            if (runs.map((r) => r.text).join("").trim()) {
              blocks.push({
                kind: "li",
                runs: [{ text: prefix, bold: true, italic: false }, ...runs],
              });
            }
            pushImgsInside(li);
          }
        }
      } else if (tag === "table") {
        const rows: { cells: string[]; isHeader: boolean }[] = [];
        for (const row of Array.from(child.querySelectorAll("tr"))) {
          const thCount = row.querySelectorAll("th").length;
          const cells = Array.from(row.querySelectorAll("th,td")).map((c) =>
            (c.textContent ?? "").replace(/\s+/g, " ").trim()
          );
          if (cells.some((c) => c.length > 0)) {
            rows.push({
              cells,
              isHeader: thCount > 0 || rows.length === 0,
            });
          }
        }
        if (rows.length > 0) {
          blocks.push({ kind: "table", rows });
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

async function embedDataUrlImage(pdfDoc: PDFDocument, dataUrl: string) {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/i);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const binStr = atob(match[2]);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  try {
    if (mime.includes("png")) return await pdfDoc.embedPng(bytes);
    if (mime.includes("jpeg") || mime.includes("jpg")) return await pdfDoc.embedJpg(bytes);
    if (typeof createImageBitmap !== "undefined") {
      const blob = new Blob([bytes], { type: mime });
      const bmp = await createImageBitmap(blob);
      const canvas = createWorkingCanvas(bmp.width, bmp.height);
      const ctx = canvas.getContext("2d") as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (ctx) {
        ctx.drawImage(bmp, 0, 0);
        bmp.close();
        const pngBlob = await canvasToBlob(canvas, "image/png");
        disposeCanvas(canvas);
        return await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
      }
      bmp.close();
      disposeCanvas(canvas);
    }
  } catch {
    return null;
  }
  return null;
}

function wrapUnicodeLine(
  text: string,
  maxWidth: number,
  fontSize: number,
  bold: boolean,
  italic: boolean,
  fonts: UnicodeFontSet
): string[] {
  const font = pickUnicodeFont(fonts, bold, italic);
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let curr = "";
  for (const w of words) {
    const next = curr ? `${curr} ${w}` : w;
    if (measureSmartTextWidth(next, font, fonts, fontSize, bold, italic) > maxWidth && curr) {
      lines.push(curr);
      curr = w;
    } else {
      curr = next;
    }
  }
  if (curr) lines.push(curr);
  return lines.length > 0 ? lines : [text];
}

export async function convertWordToPdf(
  file: File,
  onProgress?: ProgressCallback,
  options: WordToPdfOptions = {},
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected Word or text file is empty.");
  }
  throwIfAborted(signal);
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
    onProgress?.(32, "Parsing .docx styles, tables, and images...");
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

  throwIfAborted(signal);
  onProgress?.(55, "Embedding Unicode fonts & laying out PDF pages...");

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(stripExtension(file.name));
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setProducer("PDF-Converter7 Browser Converter");

  const fonts = await embedUnicodeFontSet(pdfDoc);

  const isLetter = options.pageSize === "letter";
  const pageWidth = isLetter ? 612 : 595.28;
  const pageHeight = isLetter ? 792 : 841.89;
  const marginX = 54;
  const marginTop = 58;
  const marginBottom = 54;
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
    throwIfAborted(signal);
    if (bIdx % 8 === 0) {
      const pct = 60 + Math.round((bIdx / Math.max(1, blocks.length)) * 30);
      onProgress?.(pct, "Rendering formatted Word elements...");
    }

    const block = blocks[bIdx];

    if (block.kind === "image") {
      const embeddedImg = await embedDataUrlImage(pdfDoc, block.src);
      if (embeddedImg) {
        const scale = Math.min(
          1,
          maxContentWidth / Math.max(1, embeddedImg.width),
          (pageHeight - marginTop - marginBottom - 40) / Math.max(1, embeddedImg.height)
        );
        const drawW = embeddedImg.width * scale;
        const drawH = embeddedImg.height * scale;
        ensureSpace(drawH + 14);
        page.drawImage(embeddedImg, {
          x: marginX + (maxContentWidth - drawW) / 2,
          y: cursorY - drawH,
          width: drawW,
          height: drawH,
        });
        cursorY -= drawH + 14;
      }
      continue;
    }

    if (block.kind === "table") {
      const colCount = Math.max(1, ...block.rows.map((r) => r.cells.length));
      const colW = maxContentWidth / colCount;
      const cellFontSize = 9.5;
      const cellLineH = 13;
      const cellPadY = 6;

      for (const row of block.rows) {
        const wrappedCols = Array.from({ length: colCount }, (_, cIdx) =>
          wrapUnicodeLine(
            row.cells[cIdx] ?? "",
            Math.max(20, colW - 10),
            cellFontSize,
            row.isHeader,
            false,
            fonts
          )
        );
        const maxLines = Math.max(1, ...wrappedCols.map((l) => l.length));
        const rowH = maxLines * cellLineH + cellPadY * 2;
        ensureSpace(rowH + 2);

        const rowBottomY = cursorY - rowH;
        if (row.isHeader) {
          page.drawRectangle({
            x: marginX,
            y: rowBottomY,
            width: maxContentWidth,
            height: rowH,
            color: rgb(0.15, 0.39, 0.92),
          });
        }

        for (let cIdx = 0; cIdx < colCount; cIdx++) {
          const cx = marginX + cIdx * colW;
          page.drawRectangle({
            x: cx,
            y: rowBottomY,
            width: colW,
            height: rowH,
            borderColor: rgb(0.8, 0.84, 0.9),
            borderWidth: 0.5,
          });
          const lines = wrappedCols[cIdx];
          for (let lIdx = 0; lIdx < lines.length; lIdx++) {
            await drawSmartPdfText(pdfDoc, page, fonts, lines[lIdx], {
              x: cx + 5,
              y: cursorY - cellPadY - cellFontSize - lIdx * cellLineH + 2,
              size: cellFontSize,
              bold: row.isHeader,
              color: row.isHeader ? rgb(1, 1, 1) : rgb(0.12, 0.16, 0.24),
              maxWidth: Math.max(16, colW - 10),
            });
          }
        }
        cursorY -= rowH;
      }
      cursorY -= 12;
      continue;
    }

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

    const rawParagraphText = block.runs
      .map((r) => r.text)
      .join("")
      .replace(/\s+/g, " ")
      .trim();

    if (!rawParagraphText) {
      cursorY -= spaceAfter;
      continue;
    }

    // If any segment requires complex script shaping (Arabic/Urdu/Hindi/CJK), render per-line cleanly
    if (!fonts.canEncode(rawParagraphText)) {
      const isBoldBlock = block.kind.startsWith("h") || block.runs.some((r) => r.bold);
      const isItalicBlock = block.runs.every((r) => r.italic);
      const rtl = isRtlText(rawParagraphText);
      const wrapped = wrapUnicodeLine(
        rawParagraphText,
        availableWidth,
        fontSize,
        isBoldBlock,
        isItalicBlock,
        fonts
      );
      for (const wLine of wrapped) {
        ensureSpace(lineHeight);
        await drawSmartPdfText(pdfDoc, page, fonts, wLine, {
          x: marginX + indent,
          y: cursorY,
          size: fontSize,
          bold: isBoldBlock,
          italic: isItalicBlock,
          color: textColor,
          maxWidth: availableWidth,
          align: rtl ? "right" : block.align ?? "left",
        });
        cursorY -= lineHeight;
      }
      cursorY -= spaceAfter;
      continue;
    }

    // Flatten runs into word tokens keeping inline bold/italic metadata with full Unicode font
    const tokens: { text: string; bold: boolean; italic: boolean }[] = [];
    for (const run of block.runs) {
      const parts = run.text.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        tokens.push({
          text: part,
          bold: run.bold || block.kind.startsWith("h"),
          italic: run.italic,
        });
      }
    }

    type LineToken = { text: string; font: ReturnType<typeof pickUnicodeFont>; width: number };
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
      const font = pickUnicodeFont(fonts, tok.bold, tok.italic);
      const cleanText = safeVectorText(font, fonts, tok.text);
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

  pages.forEach((p, idx) => {
    const label = `Page ${idx + 1} of ${pages.length}`;
    const labelWidth = fonts.regular.widthOfTextAtSize(label, 9);
    p.drawText(label, {
      x: (pageWidth - labelWidth) / 2,
      y: 28,
      size: 9,
      font: fonts.regular,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  throwIfAborted(signal);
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
