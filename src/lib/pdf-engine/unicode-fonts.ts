import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { canvasToBlob, createWorkingCanvas, disposeCanvas, isNodeRuntime, sanitizeWinAnsi } from "./shared";

export interface UnicodeFontSet {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  boldItalic: PDFFont;
  isUnicode: boolean;
  canEncode: (text: string) => boolean;
}

type FontWeightVariant = "regular" | "bold" | "italic" | "boldItalic";

const FONT_FILENAMES: Record<FontWeightVariant, string> = {
  regular: "LiberationSans-Regular.ttf",
  bold: "LiberationSans-Bold.ttf",
  italic: "LiberationSans-Italic.ttf",
  boldItalic: "LiberationSans-BoldItalic.ttf",
};

const cachedFontBytes: Partial<Record<FontWeightVariant, Uint8Array>> = {};
let cachedFontChecker: ((cp: number) => boolean) | null = null;
const docFontCache = new WeakMap<PDFDocument, UnicodeFontSet>();

const COMPLEX_SCRIPT_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0B80-\u0BFF\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0590-\u05FF]/;

const RTL_SCRIPT_REGEX =
  /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function hasComplexScript(text: string): boolean {
  return COMPLEX_SCRIPT_REGEX.test(text);
}

export function isRtlText(text: string): boolean {
  return RTL_SCRIPT_REGEX.test(text);
}

async function loadFontBytes(variant: FontWeightVariant): Promise<Uint8Array | null> {
  if (cachedFontBytes[variant]) {
    return cachedFontBytes[variant]!;
  }
  const filename = FONT_FILENAMES[variant];
  try {
    let bytes: Uint8Array | null = null;
    if (isNodeRuntime()) {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const fullPath = path.join(process.cwd(), "public", "standard_fonts", filename);
      const buf = await fs.readFile(fullPath);
      bytes = new Uint8Array(buf);
    } else {
      const res = await fetch(`/standard_fonts/${filename}`);
      if (res.ok) {
        bytes = new Uint8Array(await res.arrayBuffer());
      }
    }
    if (bytes && bytes.byteLength > 0) {
      cachedFontBytes[variant] = bytes;
      if (variant === "regular" && !cachedFontChecker) {
        try {
          const fkFont = fontkit.create(bytes);
          cachedFontChecker = (cp: number) => fkFont.hasGlyphForCodePoint(cp);
        } catch {
          cachedFontChecker = null;
        }
      }
      return bytes;
    }
  } catch {
    // Fall back to StandardFonts
  }
  return null;
}

function canEncodeWithLiberation(text: string): boolean {
  if (!cachedFontChecker) return false;
  if (hasComplexScript(text)) return false;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (cp === 9 || cp === 10 || cp === 13 || cp === 32 || cp === 0x00a0) continue;
    if (!cachedFontChecker(cp)) {
      return false;
    }
  }
  return true;
}

export async function embedUnicodeFontSet(pdfDoc: PDFDocument): Promise<UnicodeFontSet> {
  const existing = docFontCache.get(pdfDoc);
  if (existing) return existing;

  const [regBytes, boldBytes, italBytes, biBytes] = await Promise.all([
    loadFontBytes("regular"),
    loadFontBytes("bold"),
    loadFontBytes("italic"),
    loadFontBytes("boldItalic"),
  ]);

  if (regBytes && boldBytes && italBytes && biBytes) {
    try {
      pdfDoc.registerFontkit(fontkit);
      const [regular, bold, italic, boldItalic] = await Promise.all([
        pdfDoc.embedFont(regBytes, { subset: true }),
        pdfDoc.embedFont(boldBytes, { subset: true }),
        pdfDoc.embedFont(italBytes, { subset: true }),
        pdfDoc.embedFont(biBytes, { subset: true }),
      ]);
      const set: UnicodeFontSet = {
        regular,
        bold,
        italic,
        boldItalic,
        isUnicode: true,
        canEncode: canEncodeWithLiberation,
      };
      docFontCache.set(pdfDoc, set);
      return set;
    } catch {
      // Fallback to StandardFonts below
    }
  }

  const [regular, bold, italic, boldItalic] = await Promise.all([
    pdfDoc.embedFont(StandardFonts.Helvetica),
    pdfDoc.embedFont(StandardFonts.HelveticaBold),
    pdfDoc.embedFont(StandardFonts.HelveticaOblique),
    pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
  ]);

  const fallbackSet: UnicodeFontSet = {
    regular,
    bold,
    italic,
    boldItalic,
    isUnicode: false,
    canEncode: (text: string) => {
      try {
        regular.widthOfTextAtSize(sanitizeWinAnsi(text), 11);
        return sanitizeWinAnsi(text) === text;
      } catch {
        return false;
      }
    },
  };
  docFontCache.set(pdfDoc, fallbackSet);
  return fallbackSet;
}

export function pickUnicodeFont(
  fonts: UnicodeFontSet,
  bold = false,
  italic = false
): PDFFont {
  if (bold && italic) return fonts.boldItalic;
  if (bold) return fonts.bold;
  if (italic) return fonts.italic;
  return fonts.regular;
}

export function safeVectorText(font: PDFFont, fonts: UnicodeFontSet, text: string): string {
  if (fonts.isUnicode && fonts.canEncode(text)) {
    return text.replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\u00A0/g, " ");
  }
  const win = sanitizeWinAnsi(text);
  try {
    font.widthOfTextAtSize(win, 11);
    return win;
  } catch {
    return win.replace(/[^\x20-\x7E]/g, "?");
  }
}

export function measureSmartTextWidth(
  text: string,
  font: PDFFont,
  fonts: UnicodeFontSet,
  fontSize: number,
  bold = false,
  italic = false
): number {
  if (fonts.canEncode(text)) {
    try {
      return font.widthOfTextAtSize(text, fontSize);
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") {
    const canvas = createWorkingCanvas(16, 16);
    const ctx = canvas.getContext("2d") as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (ctx) {
      ctx.font = `${italic ? "italic " : ""}${bold ? "700 " : "400 "}${fontSize}px system-ui, -apple-system, 'Segoe UI', 'Noto Sans Arabic', 'Noto Naskh Arabic', 'Noto Sans Devanagari', sans-serif`;
      const w = ctx.measureText(text).width;
      disposeCanvas(canvas);
      return w;
    }
    disposeCanvas(canvas);
  }
  return font.widthOfTextAtSize(safeVectorText(font, fonts, text), fontSize);
}

function rgbToCss(color: RGB): string {
  const c = color as unknown as { red: number; green: number; blue: number };
  const r = Math.round((c.red ?? 0.1) * 255);
  const g = Math.round((c.green ?? 0.14) * 255);
  const b = Math.round((c.blue ?? 0.22) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

export interface SmartTextDrawOptions {
  x: number;
  y: number;
  size: number;
  bold?: boolean;
  italic?: boolean;
  color?: RGB;
  opacity?: number;
  maxWidth?: number;
  align?: "left" | "center" | "right";
  rotateDeg?: number;
}

/**
 * Draws vector Unicode text via LiberationSans when glyphs exist, and cleanly falls back
 * to high-DPI canvas-shaped PNG embedding for complex RTL/Indic/CJK scripts so Arabic,
 * Urdu, Hindi, Chinese, Japanese, etc. never degrade to "????".
 */
export async function drawSmartPdfText(
  pdfDoc: PDFDocument,
  page: PDFPage,
  fonts: UnicodeFontSet,
  text: string,
  opts: SmartTextDrawOptions
): Promise<void> {
  const clean = text.replace(/\r?\n/g, " ").trim();
  if (!clean) return;

  const font = pickUnicodeFont(fonts, Boolean(opts.bold), Boolean(opts.italic));
  const color = opts.color ?? rgb(0.1, 0.14, 0.22);

  if (fonts.canEncode(clean)) {
    const safe = safeVectorText(font, fonts, clean);
    let drawX = opts.x;
    if (opts.maxWidth && opts.align && opts.align !== "left") {
      const tw = font.widthOfTextAtSize(safe, opts.size);
      if (opts.align === "center") {
        drawX = opts.x + Math.max(0, (opts.maxWidth - tw) / 2);
      } else if (opts.align === "right") {
        drawX = opts.x + Math.max(0, opts.maxWidth - tw);
      }
    }
    page.drawText(safe, {
      x: drawX,
      y: opts.y,
      size: opts.size,
      font,
      color,
      opacity: opts.opacity,
      rotate: opts.rotateDeg ? degrees(opts.rotateDeg) : undefined,
    });
    return;
  }

  const canRenderCanvas =
    typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined";

  if (canRenderCanvas) {
    const rtl = isRtlText(clean);
    const dpr = 3;
    const boxHeight = Math.ceil(opts.size * 1.55);
    const measuredWidth = Math.ceil(
      measureSmartTextWidth(clean, font, fonts, opts.size, opts.bold, opts.italic) + 8
    );
    const boxWidth = opts.maxWidth ? Math.max(12, Math.ceil(opts.maxWidth)) : Math.max(12, measuredWidth);

    const canvas = createWorkingCanvas(boxWidth * dpr, boxHeight * dpr);
    const ctx = canvas.getContext("2d") as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;

    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, boxWidth, boxHeight);
      ctx.font = `${opts.italic ? "italic " : ""}${opts.bold ? "700 " : "400 "}${opts.size}px system-ui, -apple-system, 'Segoe UI', 'Noto Sans Arabic', 'Noto Naskh Arabic', 'Noto Sans Devanagari', sans-serif`;
      ctx.fillStyle = rgbToCss(color);
      ctx.textBaseline = "middle";
      ctx.direction = rtl ? "rtl" : "ltr";

      const resolvedAlign = opts.align ?? (rtl ? "right" : "left");
      ctx.textAlign = resolvedAlign;
      const anchorX =
        resolvedAlign === "center"
          ? boxWidth / 2
          : resolvedAlign === "right"
            ? boxWidth - 2
            : 2;

      ctx.fillText(clean, anchorX, boxHeight / 2, boxWidth - 4);
      const blob = await canvasToBlob(canvas, "image/png");
      disposeCanvas(canvas);
      const pngBytes = new Uint8Array(await blob.arrayBuffer());
      const img = await pdfDoc.embedPng(pngBytes);
      page.drawImage(img, {
        x: opts.x,
        y: opts.y - opts.size * 0.28,
        width: boxWidth,
        height: boxHeight,
        opacity: opts.opacity ?? 1,
        rotate: opts.rotateDeg ? degrees(opts.rotateDeg) : undefined,
      });
      return;
    }
    disposeCanvas(canvas);
  }

  // Non-canvas Node fallback
  page.drawText(safeVectorText(font, fonts, clean), {
    x: opts.x,
    y: opts.y,
    size: opts.size,
    font,
    color,
    opacity: opts.opacity,
    rotate: opts.rotateDeg ? degrees(opts.rotateDeg) : undefined,
  });
}

export function wrapSmartPdfText(
  text: string,
  font: PDFFont,
  fonts: UnicodeFontSet,
  fontSize: number,
  maxWidth: number,
  bold = false,
  italic = false
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (
      measureSmartTextWidth(candidate, font, fonts, fontSize, bold, italic) > maxWidth &&
      current
    ) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}
