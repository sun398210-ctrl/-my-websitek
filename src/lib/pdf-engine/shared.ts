import JSZip from "jszip";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import type { GeneratedOutputItem } from "./types";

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

export function sanitizeWinAnsi(input: string): string {
  let out = "";
  for (const ch of input) {
    if (ch in WINANSI_REPLACEMENTS) {
      out += WINANSI_REPLACEMENTS[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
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

export function safeTextForFont(font: PDFFont, text: string): string {
  const normalized = sanitizeWinAnsi(text);
  try {
    font.widthOfTextAtSize(normalized, 11);
    return normalized;
  } catch {
    return normalized.replace(/[^\x20-\x7E]/g, "?");
  }
}

export function parseHexRgb(hex?: string) {
  const clean = (hex ?? "").replace("#", "").trim();
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return rgb(r, g, b);
  }
  return rgb(0.1, 0.14, 0.22);
}

export function isNodeRuntime(): boolean {
  return (
    typeof process !== "undefined" &&
    Boolean(process.versions?.node) &&
    typeof window === "undefined"
  );
}

export function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

export function createWorkingCanvas(width: number, height: number): AnyCanvas {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(w, h);
  }
  throw new Error("Canvas rendering is unavailable in this environment.");
}

export function disposeCanvas(canvas: AnyCanvas): void {
  canvas.width = 0;
  canvas.height = 0;
}

export async function readValidPdfBuffer(file: File): Promise<ArrayBuffer> {
  if (!file || file.size === 0) {
    throw new Error(`The file "${file?.name || "PDF"}" is empty (0 bytes).`);
  }
  const buffer = await file.arrayBuffer();
  const header = new TextDecoder("latin1").decode(
    new Uint8Array(buffer, 0, Math.min(1024, buffer.byteLength))
  );
  if (!header.includes("%PDF-")) {
    throw new Error(
      `"${file.name}" does not appear to be a valid PDF file (missing %PDF- signature).`
    );
  }
  return buffer;
}

export async function loadPdfLibChecked(
  buffer: ArrayBuffer,
  options: { allowEncrypted?: boolean } = {}
): Promise<PDFDocument> {
  const allowEncrypted = options.allowEncrypted ?? false;
  try {
    const doc = await PDFDocument.load(buffer, {
      ignoreEncryption: allowEncrypted,
    });
    if (doc.isEncrypted && !allowEncrypted) {
      throw new Error(
        "This PDF is password-protected or encrypted. Please unlock it first using our Unlock PDF tool if you have authorization."
      );
    }
    if (doc.getPageCount() === 0) {
      throw new Error("This PDF contains 0 pages.");
    }
    return doc;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (/encrypt|password/i.test(msg)) {
      throw new Error(
        "This PDF is password-protected. Please unlock it first using our Unlock PDF tool if you have authorization."
      );
    }
    throw new Error(
      `Could not parse PDF structure (${msg || "corrupted or unsupported PDF"}).`
    );
  }
}

export async function canvasToBlob(
  canvas: AnyCanvas,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  if (typeof OffscreenCanvas !== "undefined" && canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: mimeType, quality });
  }
  return new Promise((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Browser failed to encode ${mimeType} image.`));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function bundleItemsToZip(items: GeneratedOutputItem[]): Promise<Blob> {
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.name, item.blob);
  }
  return zip.generateAsync({ type: "blob" });
}
