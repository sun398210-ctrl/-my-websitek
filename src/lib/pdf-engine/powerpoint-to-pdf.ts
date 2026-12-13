import JSZip from "jszip";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { safeTextForFont } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

interface SlideParagraph {
  text: string;
  fontSizePt: number;
  bold: boolean;
}

interface ParsedSlideBox {
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
  paragraphs: SlideParagraph[];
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

export async function convertPowerPointToPdf(
  file: File,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected PowerPoint file is empty.");
  }
  if (file.name.toLowerCase().endsWith(".ppt")) {
    throw new Error(
      "Legacy binary .ppt files cannot be parsed directly in the browser. Save your presentation as .pptx in PowerPoint, Google Slides, or LibreOffice first."
    );
  }

  onProgress?.(10, "Unpacking .pptx presentation...");
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  const presXmlFile = zip.file("ppt/presentation.xml");
  if (!presXmlFile) {
    throw new Error("Invalid .pptx archive: missing ppt/presentation.xml.");
  }

  const presXmlText = await presXmlFile.async("text");

  // Non-DOM fallback (e.g. Node SSR / Vitest without DOMParser)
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
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    for (let sIdx = 0; sIdx < slidePaths.length; sIdx++) {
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
        const font = firstLine ? fontBold : fontRegular;
        const size = firstLine ? 20 : 13;
        firstLine = false;
        if (cursorY > 28) {
          page.drawText(safeTextForFont(font, lineText), {
            x: 42,
            y: cursorY,
            size,
            font,
            color: rgb(0.08, 0.12, 0.2),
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
  const slideWidthEmu = Number(sldSz?.getAttribute("cx") || 12192000); // default 16:9 13.333in
  const slideHeightEmu = Number(sldSz?.getAttribute("cy") || 6858000);

  // Determine slide order via presentation.xml.rels
  const presRelsFile = zip.file("ppt/_rels/presentation.xml.rels");
  const relTargetMap = new Map<string, string>();
  if (presRelsFile) {
    const relDoc = parser.parseFromString(
      await presRelsFile.async("text"),
      "application/xml"
    );
    for (const rel of getElementsByLocalName(relDoc, "Relationship")) {
      const id = rel.getAttribute("Id");
      const target = rel.getAttribute("Target");
      if (id && target) {
        const normalized = target.startsWith("/") ? target.slice(1) : `ppt/${target}`;
        relTargetMap.set(id, normalized.replace(/ppt\/ppt\//g, "ppt/"));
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

  // Convert EMU to PDF points (1 inch = 914400 EMU = 72 pt)
  const pdfW = Math.max(360, (slideWidthEmu / 914400) * 72);
  const pdfH = Math.max(240, (slideHeightEmu / 914400) * 72);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setTitle(stripExtension(file.name));
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  for (let sIdx = 0; sIdx < slidePaths.length; sIdx++) {
    const slidePath = slidePaths[sIdx];
    const pct = 18 + Math.round(((sIdx + 1) / slidePaths.length) * 70);
    onProgress?.(pct, `Rendering slide ${sIdx + 1} of ${slidePaths.length}...`);

    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

    const slideDoc = parser.parseFromString(
      await slideFile.async("text"),
      "application/xml"
    );

    // Load slide relationships for embedded pictures
    const slideFilename = slidePath.split("/").pop() ?? "";
    const slideRelsPath = `ppt/slides/_rels/${slideFilename}.rels`;
    const slideRelsMap = new Map<string, string>();
    const slideRelsFile = zip.file(slideRelsPath);
    if (slideRelsFile) {
      const sRelDoc = parser.parseFromString(
        await slideRelsFile.async("text"),
        "application/xml"
      );
      for (const rel of getElementsByLocalName(sRelDoc, "Relationship")) {
        const id = rel.getAttribute("Id");
        const target = rel.getAttribute("Target");
        if (id && target) {
          const resolved = target.replace("../", "ppt/");
          slideRelsMap.set(id, resolved);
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
      const x = Number(off?.getAttribute("x") || 0) / slideWidthEmu;
      const y = Number(off?.getAttribute("y") || 0) / slideHeightEmu;
      const w = Number(extEl?.getAttribute("cx") || slideWidthEmu * 0.4) / slideWidthEmu;
      const h = Number(extEl?.getAttribute("cy") || slideHeightEmu * 0.4) / slideHeightEmu;

      mediaItems.push({
        xRatio: x,
        yRatio: y,
        wRatio: w,
        hRatio: h,
        bytes: await mediaZipFile.async("uint8array"),
        ext: mediaPath.split(".").pop()?.toLowerCase() ?? "png",
      });
    }

    const boxes: ParsedSlideBox[] = [];
    for (const sp of getElementsByLocalName(slideDoc, "sp")) {
      const txBody = getElementsByLocalName(sp, "txBody")[0];
      if (!txBody) continue;

      const paragraphs: SlideParagraph[] = [];
      for (const pEl of getElementsByLocalName(txBody, "p")) {
        const textRuns = getElementsByLocalName(pEl, "t");
        const text = textRuns.map((t) => t.textContent ?? "").join("").trim();
        if (!text) continue;

        const rPr = getElementsByLocalName(pEl, "rPr")[0];
        const szAttr = rPr?.getAttribute("sz");
        const fontSizePt = szAttr ? Math.max(9, Math.min(44, Number(szAttr) / 100)) : 16;
        const bold = rPr?.getAttribute("b") === "1" || fontSizePt >= 24;
        paragraphs.push({ text, fontSizePt, bold });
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
        paragraphs,
      });
    }

    const page = pdfDoc.addPage([pdfW, pdfH]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pdfW,
      height: pdfH,
      color: rgb(1, 1, 1),
    });

    // Draw embedded images first
    for (const m of mediaItems) {
      try {
        const embedded =
          m.ext === "png"
            ? await pdfDoc.embedPng(m.bytes)
            : m.ext === "jpg" || m.ext === "jpeg"
              ? await pdfDoc.embedJpg(m.bytes)
              : null;
        if (embedded) {
          const drawW = Math.max(20, m.wRatio * pdfW);
          const drawH = Math.max(20, m.hRatio * pdfH);
          const drawX = m.xRatio * pdfW;
          const drawY = pdfH - m.yRatio * pdfH - drawH;
          page.drawImage(embedded, {
            x: drawX,
            y: drawY,
            width: drawW,
            height: drawH,
          });
        }
      } catch {
        // Skip unsupported raster format
      }
    }

    // Draw text shapes
    for (const box of boxes) {
      const boxX = Math.max(24, box.xRatio * pdfW);
      const maxW = Math.max(120, box.wRatio * pdfW);
      let cursorY = pdfH - Math.max(24, box.yRatio * pdfH) - 18;

      for (const para of box.paragraphs) {
        const font = para.bold ? fontBold : fontRegular;
        const size = Math.max(9, Math.min(34, para.fontSizePt * 0.85));
        const words = safeTextForFont(font, para.text).split(/\s+/);
        let line = "";

        for (const word of words) {
          const candidate = line ? `${line} ${word}` : word;
          if (font.widthOfTextAtSize(candidate, size) > maxW && line) {
            if (cursorY > 20) {
              page.drawText(line, {
                x: boxX,
                y: cursorY,
                size,
                font,
                color: rgb(0.08, 0.12, 0.2),
              });
            }
            cursorY -= size * 1.35;
            line = word;
          } else {
            line = candidate;
          }
        }
        if (line && cursorY > 20) {
          page.drawText(line, {
            x: boxX,
            y: cursorY,
            size,
            font,
            color: rgb(0.08, 0.12, 0.2),
          });
          cursorY -= size * 1.55;
        }
      }
    }
  }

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
