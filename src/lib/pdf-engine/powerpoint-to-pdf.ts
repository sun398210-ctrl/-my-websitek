import JSZip from "jszip";
import { PDFDocument, rgb, type RGB } from "pdf-lib";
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
  wrapSmartPdfText,
} from "./unicode-fonts";

interface SlideParagraph {
  text: string;
  fontSizePt: number;
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
  color?: RGB;
}

interface ParsedSlideBox {
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
  fillColor?: RGB;
  paragraphs: SlideParagraph[];
}

interface ParsedSlideTable {
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
  rows: string[][];
}

interface ParsedSlideMedia {
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
  bytes: Uint8Array;
  ext: string;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function getElementsByLocalName(root: Document | Element, localName: string): Element[] {
  const all = root.getElementsByTagName("*");
  const matched: Element[] = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i].localName === localName) {
      matched.push(all[i]);
    }
  }
  return matched;
}

function parseSrgbColor(el: Element | undefined | null): RGB | undefined {
  if (!el) return undefined;
  const srgb = getElementsByLocalName(el, "srgbClr")[0];
  const hex = srgb?.getAttribute("val");
  if (hex && /^[0-9a-f]{6}$/i.test(hex)) {
    return rgb(
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255
    );
  }
  return undefined;
}

function resolvePptTargetPath(target: string): string {
  const clean = target.replace(/\\/g, "/");
  if (clean.startsWith("/")) return clean.slice(1);
  if (clean.startsWith("../")) return `ppt/${clean.replace(/^(\.\.\/)+/, "")}`;
  if (clean.startsWith("ppt/")) return clean;
  return `ppt/${clean}`.replace(/ppt\/ppt\//g, "ppt/");
}

async function embedAnySlideMedia(pdfDoc: PDFDocument, m: ParsedSlideMedia) {
  if (m.ext === "png") return pdfDoc.embedPng(m.bytes);
  if (m.ext === "jpg" || m.ext === "jpeg") return pdfDoc.embedJpg(m.bytes);
  if (typeof createImageBitmap !== "undefined") {
    const mime =
      m.ext === "webp"
        ? "image/webp"
        : m.ext === "gif"
          ? "image/gif"
          : m.ext === "bmp"
            ? "image/bmp"
            : "image/png";
    const bmp = await createImageBitmap(new Blob([m.bytes.slice()], { type: mime }));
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
      return pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
    }
    bmp.close();
    disposeCanvas(canvas);
  }
  return null;
}

export async function convertPowerPointToPdf(
  file: File,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected PowerPoint file is empty.");
  }
  if (file.name.toLowerCase().endsWith(".ppt")) {
    throw new Error(
      "Legacy binary .ppt files cannot be parsed directly in the browser. Save your presentation as .pptx in PowerPoint, Google Slides, or LibreOffice first."
    );
  }

  throwIfAborted(signal);
  onProgress?.(10, "Unpacking .pptx presentation...");
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  const presXmlFile = zip.file("ppt/presentation.xml");
  if (!presXmlFile) {
    throw new Error("Invalid .pptx archive: missing ppt/presentation.xml.");
  }

  const presXmlText = await presXmlFile.async("text");

  // Non-DOM fallback (Node SSR / Vitest without DOMParser)
  if (typeof DOMParser === "undefined") {
    const sldSzMatch = presXmlText.match(/sldSz[^>]*cx="(\d+)"[^>]*cy="(\d+)"/i);
    const slideWidthEmu = Number(sldSzMatch?.[1] || 12192000);
    const slideHeightEmu = Number(sldSzMatch?.[2] || 6858000);
    const pdfW = Math.max(360, (slideWidthEmu / 914400) * 72);
    const pdfH = Math.max(240, (slideHeightEmu / 914400) * 72);

    const slidePaths = Object.keys(zip.files)
      .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
      .sort((a, b) => {
        const na = Number(a.match(/(\d+)\.xml$/)?.[1] ?? 0);
        const nb = Number(b.match(/(\d+)\.xml$/)?.[1] ?? 0);
        return na - nb;
      });

    if (slidePaths.length === 0) {
      throw new Error("No slides were found inside this .pptx presentation.");
    }

    const pdfDoc = await PDFDocument.create();
    pdfDoc.setCreator("PDF-Converter7");
    pdfDoc.setTitle(stripExtension(file.name));
    const fonts = await embedUnicodeFontSet(pdfDoc);

    for (let sIdx = 0; sIdx < slidePaths.length; sIdx++) {
      throwIfAborted(signal);
      const slideFile = zip.file(slidePaths[sIdx]);
      if (!slideFile) continue;
      const slideXml = await slideFile.async("text");
      const page = pdfDoc.addPage([pdfW, pdfH]);
      page.drawRectangle({ x: 0, y: 0, width: pdfW, height: pdfH, color: rgb(1, 1, 1) });

      let cursorY = pdfH - 54;
      const paraMatches = slideXml.matchAll(/<a:p\b[^>]*>([\s\S]*?)<\/a:p>/gi);
      let firstLine = true;
      for (const pm of paraMatches) {
        const textParts = Array.from(pm[1].matchAll(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/gi)).map((m) =>
          decodeXmlEntities(m[1])
        );
        const lineText = textParts.join("").trim();
        if (!lineText) continue;
        const size = firstLine ? 20 : 13;
        const bold = firstLine;
        firstLine = false;
        if (cursorY > 28) {
          await drawSmartPdfText(pdfDoc, page, fonts, lineText, {
            x: 42,
            y: cursorY,
            size,
            bold,
            color: rgb(0.08, 0.12, 0.2),
            maxWidth: pdfW - 84,
          });
          cursorY -= size * 1.5;
        }
      }
    }

    const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
    const blob = new Blob([pdfBytes.slice()], { type: "application/pdf" });
    onProgress?.(100, "Presentation PDF ready");
    return {
      primaryBlob: blob,
      primaryFilename: `${stripExtension(file.name)}.pdf`,
      summary: `Converted ${pdfDoc.getPageCount()} PowerPoint slide(s) into a portable PDF.`,
      stats: [
        { label: "Slides", value: String(pdfDoc.getPageCount()) },
        { label: "Input Size", value: formatBytes(file.size) },
        { label: "PDF Size", value: formatBytes(blob.size) },
      ],
    };
  }

  const parser = new DOMParser();
  const presDoc = parser.parseFromString(presXmlText, "application/xml");
  const sldSz = getElementsByLocalName(presDoc, "sldSz")[0];
  const slideWidthEmu = Number(sldSz?.getAttribute("cx") || 12192000);
  const slideHeightEmu = Number(sldSz?.getAttribute("cy") || 6858000);

  const presRelsFile = zip.file("ppt/_rels/presentation.xml.rels");
  const relTargetMap = new Map<string, string>();
  if (presRelsFile) {
    const relDoc = parser.parseFromString(await presRelsFile.async("text"), "application/xml");
    for (const rel of getElementsByLocalName(relDoc, "Relationship")) {
      const id = rel.getAttribute("Id");
      const target = rel.getAttribute("Target");
      if (id && target) {
        relTargetMap.set(id, resolvePptTargetPath(target));
      }
    }
  }

  const sldIdEls = getElementsByLocalName(presDoc, "sldId");
  let slidePaths = sldIdEls
    .map((el) => {
      const rId =
        el.getAttribute("r:id") ||
        el.getAttributeNS(
          "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
          "id"
        );
      return rId ? relTargetMap.get(rId) : undefined;
    })
    .filter((p): p is string => Boolean(p));

  if (slidePaths.length === 0) {
    slidePaths = Object.keys(zip.files)
      .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
      .sort((a, b) => {
        const na = Number(a.match(/(\d+)\.xml$/)?.[1] ?? 0);
        const nb = Number(b.match(/(\d+)\.xml$/)?.[1] ?? 0);
        return na - nb;
      });
  }

  if (slidePaths.length === 0) {
    throw new Error("No slides were found inside this .pptx presentation.");
  }

  const pdfW = Math.max(360, (slideWidthEmu / 914400) * 72);
  const pdfH = Math.max(240, (slideHeightEmu / 914400) * 72);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setTitle(stripExtension(file.name));
  const fonts = await embedUnicodeFontSet(pdfDoc);

  for (let sIdx = 0; sIdx < slidePaths.length; sIdx++) {
    throwIfAborted(signal);
    const slidePath = slidePaths[sIdx];
    const pct = 18 + Math.round(((sIdx + 1) / slidePaths.length) * 70);
    onProgress?.(pct, `Rendering slide ${sIdx + 1} of ${slidePaths.length}...`);

    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

    const slideDoc = parser.parseFromString(await slideFile.async("text"), "application/xml");

    const bgEl = getElementsByLocalName(slideDoc, "bg")[0];
    const bgColor = parseSrgbColor(bgEl) ?? rgb(1, 1, 1);

    const slideFilename = slidePath.split("/").pop() ?? "";
    const slideRelsPath = `ppt/slides/_rels/${slideFilename}.rels`;
    const slideRelsMap = new Map<string, string>();
    const slideRelsFile = zip.file(slideRelsPath);
    if (slideRelsFile) {
      const sRelDoc = parser.parseFromString(await slideRelsFile.async("text"), "application/xml");
      for (const rel of getElementsByLocalName(sRelDoc, "Relationship")) {
        const id = rel.getAttribute("Id");
        const target = rel.getAttribute("Target");
        if (id && target) {
          slideRelsMap.set(id, resolvePptTargetPath(target));
        }
      }
    }

    const mediaItems: ParsedSlideMedia[] = [];
    for (const pic of getElementsByLocalName(slideDoc, "pic")) {
      const blip = getElementsByLocalName(pic, "blip")[0];
      const rEmbed =
        blip?.getAttribute("r:embed") ||
        blip?.getAttributeNS(
          "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
          "embed"
        );
      if (!rEmbed) continue;
      const mediaPath = slideRelsMap.get(rEmbed);
      if (!mediaPath) continue;
      const mediaZipFile = zip.file(mediaPath);
      if (!mediaZipFile) continue;

      const xfrm = getElementsByLocalName(pic, "xfrm")[0];
      const off = xfrm ? getElementsByLocalName(xfrm, "off")[0] : undefined;
      const extEl = xfrm ? getElementsByLocalName(xfrm, "ext")[0] : undefined;
      mediaItems.push({
        xRatio: Number(off?.getAttribute("x") || 0) / slideWidthEmu,
        yRatio: Number(off?.getAttribute("y") || 0) / slideHeightEmu,
        wRatio: Number(extEl?.getAttribute("cx") || slideWidthEmu * 0.4) / slideWidthEmu,
        hRatio: Number(extEl?.getAttribute("cy") || slideHeightEmu * 0.4) / slideHeightEmu,
        bytes: await mediaZipFile.async("uint8array"),
        ext: mediaPath.split(".").pop()?.toLowerCase() ?? "png",
      });
    }

    const boxes: ParsedSlideBox[] = [];
    for (const sp of getElementsByLocalName(slideDoc, "sp")) {
      const txBody = getElementsByLocalName(sp, "txBody")[0];
      if (!txBody) continue;

      const spPr = getElementsByLocalName(sp, "spPr")[0];
      const fillColor = spPr ? parseSrgbColor(getElementsByLocalName(spPr, "solidFill")[0]) : undefined;

      const paragraphs: SlideParagraph[] = [];
      let bulletIdx = 0;
      for (const pEl of getElementsByLocalName(txBody, "p")) {
        const textRuns = getElementsByLocalName(pEl, "t");
        let text = textRuns.map((t) => t.textContent ?? "").join("").trim();
        if (!text) continue;

        const pPr = getElementsByLocalName(pEl, "pPr")[0];
        const algn = pPr?.getAttribute("algn");
        const hasBullet =
          Boolean(pPr && getElementsByLocalName(pPr, "buChar").length > 0) ||
          Boolean(pPr && getElementsByLocalName(pPr, "buAutoNum").length > 0);
        if (hasBullet && !/^[•\-*]/.test(text)) {
          bulletIdx += 1;
          text =
            pPr && getElementsByLocalName(pPr, "buAutoNum").length > 0
              ? `${bulletIdx}. ${text}`
              : `• ${text}`;
        }

        const rPr = getElementsByLocalName(pEl, "rPr")[0];
        const szAttr = rPr?.getAttribute("sz");
        const fontSizePt = szAttr ? Math.max(9, Math.min(44, Number(szAttr) / 100)) : 16;
        const bold = rPr?.getAttribute("b") === "1" || fontSizePt >= 24;
        const italic = rPr?.getAttribute("i") === "1";
        const color = rPr ? parseSrgbColor(rPr) : undefined;
        const align: "left" | "center" | "right" =
          algn === "ctr"
            ? "center"
            : algn === "r" || isRtlText(text)
              ? "right"
              : "left";

        paragraphs.push({ text, fontSizePt, bold, italic, align, color });
      }
      if (paragraphs.length === 0) continue;

      const xfrm = getElementsByLocalName(sp, "xfrm")[0];
      const off = xfrm ? getElementsByLocalName(xfrm, "off")[0] : undefined;
      const extEl = xfrm ? getElementsByLocalName(xfrm, "ext")[0] : undefined;

      boxes.push({
        xRatio: Number(off?.getAttribute("x") || slideWidthEmu * 0.06) / slideWidthEmu,
        yRatio: Number(off?.getAttribute("y") || slideHeightEmu * 0.08) / slideHeightEmu,
        wRatio: Number(extEl?.getAttribute("cx") || slideWidthEmu * 0.86) / slideWidthEmu,
        hRatio: Number(extEl?.getAttribute("cy") || slideHeightEmu * 0.7) / slideHeightEmu,
        fillColor,
        paragraphs,
      });
    }

    const tables: ParsedSlideTable[] = [];
    for (const gf of getElementsByLocalName(slideDoc, "graphicFrame")) {
      const tbl = getElementsByLocalName(gf, "tbl")[0];
      if (!tbl) continue;
      const rows: string[][] = [];
      for (const tr of getElementsByLocalName(tbl, "tr")) {
        const cells = getElementsByLocalName(tr, "tc").map((tc) =>
          getElementsByLocalName(tc, "t")
            .map((t) => t.textContent ?? "")
            .join("")
            .trim()
        );
        if (cells.length > 0) rows.push(cells);
      }
      if (rows.length === 0) continue;
      const xfrm = getElementsByLocalName(gf, "xfrm")[0];
      const off = xfrm ? getElementsByLocalName(xfrm, "off")[0] : undefined;
      const extEl = xfrm ? getElementsByLocalName(xfrm, "ext")[0] : undefined;
      tables.push({
        xRatio: Number(off?.getAttribute("x") || slideWidthEmu * 0.06) / slideWidthEmu,
        yRatio: Number(off?.getAttribute("y") || slideHeightEmu * 0.2) / slideHeightEmu,
        wRatio: Number(extEl?.getAttribute("cx") || slideWidthEmu * 0.86) / slideWidthEmu,
        hRatio: Number(extEl?.getAttribute("cy") || slideHeightEmu * 0.5) / slideHeightEmu,
        rows,
      });
    }

    const page = pdfDoc.addPage([pdfW, pdfH]);
    page.drawRectangle({ x: 0, y: 0, width: pdfW, height: pdfH, color: bgColor });

    // Embedded images
    for (const m of mediaItems) {
      try {
        const embedded = await embedAnySlideMedia(pdfDoc, m);
        if (embedded) {
          const drawW = Math.max(20, m.wRatio * pdfW);
          const drawH = Math.max(20, m.hRatio * pdfH);
          const drawX = m.xRatio * pdfW;
          const drawY = pdfH - m.yRatio * pdfH - drawH;
          page.drawImage(embedded, { x: drawX, y: drawY, width: drawW, height: drawH });
        }
      } catch {
        // Skip corrupt media stream
      }
    }

    // Slide tables
    for (const tbl of tables) {
      const tx = Math.max(20, tbl.xRatio * pdfW);
      const tw = Math.max(160, tbl.wRatio * pdfW);
      const th = Math.max(60, tbl.hRatio * pdfH);
      const rowH = Math.max(18, th / tbl.rows.length);
      const colCount = Math.max(1, ...tbl.rows.map((r) => r.length));
      const colW = tw / colCount;
      let ty = pdfH - Math.max(20, tbl.yRatio * pdfH);

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const rowTop = ty;
        const rowBottom = rowTop - rowH;
        if (rIdx === 0) {
          page.drawRectangle({
            x: tx,
            y: rowBottom,
            width: tw,
            height: rowH,
            color: rgb(0.15, 0.39, 0.92),
          });
        }
        for (let cIdx = 0; cIdx < colCount; cIdx++) {
          const cx = tx + cIdx * colW;
          page.drawRectangle({
            x: cx,
            y: rowBottom,
            width: colW,
            height: rowH,
            borderColor: rgb(0.75, 0.8, 0.88),
            borderWidth: 0.5,
          });
          await drawSmartPdfText(pdfDoc, page, fonts, tbl.rows[rIdx][cIdx] ?? "", {
            x: cx + 4,
            y: rowBottom + rowH / 2 - 4,
            size: 10,
            bold: rIdx === 0,
            color: rIdx === 0 ? rgb(1, 1, 1) : rgb(0.1, 0.14, 0.22),
            maxWidth: Math.max(12, colW - 8),
          });
        }
        ty -= rowH;
      }
    }

    // Text shapes
    for (const box of boxes) {
      const boxX = Math.max(24, box.xRatio * pdfW);
      const boxYTop = pdfH - Math.max(24, box.yRatio * pdfH);
      const maxW = Math.max(120, box.wRatio * pdfW);
      const boxH = Math.max(24, box.hRatio * pdfH);

      if (box.fillColor) {
        page.drawRectangle({
          x: boxX,
          y: boxYTop - boxH,
          width: maxW,
          height: boxH,
          color: box.fillColor,
        });
      }

      let cursorY = boxYTop - 18;
      for (const para of box.paragraphs) {
        const font = para.bold ? fonts.bold : fonts.regular;
        const size = Math.max(9, Math.min(34, para.fontSizePt * 0.85));
        const wrapped = wrapSmartPdfText(
          para.text,
          font,
          fonts,
          size,
          maxW,
          para.bold,
          para.italic
        );

        for (const line of wrapped) {
          if (cursorY <= 20) break;
          await drawSmartPdfText(pdfDoc, page, fonts, line, {
            x: boxX,
            y: cursorY,
            size,
            bold: para.bold,
            italic: para.italic,
            color: para.color ?? rgb(0.08, 0.12, 0.2),
            maxWidth: maxW,
            align: para.align,
          });
          cursorY -= size * 1.35;
        }
        cursorY -= size * 0.25;
      }
    }
  }

  throwIfAborted(signal);
  onProgress?.(94, "Saving PDF slides...");
  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([pdfBytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Presentation PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}.pdf`,
    summary: `Converted ${pdfDoc.getPageCount()} PowerPoint slide${pdfDoc.getPageCount() === 1 ? "" : "s"} into a portable PDF.`,
    stats: [
      { label: "Slides", value: String(pdfDoc.getPageCount()) },
      { label: "Input Size", value: formatBytes(file.size) },
      { label: "PDF Size", value: formatBytes(blob.size) },
    ],
  };
}
