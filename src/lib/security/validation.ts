export type AllowedFileKind =
  | "pdf"
  | "docx"
  | "xlsx"
  | "pptx"
  | "csv"
  | "txt"
  | "jpg"
  | "png"
  | "webp"
  | "gif"
  | "bmp"
  | "svg"
  | "heic";

export interface MagicSignatureResult {
  valid: boolean;
  detectedKind?: AllowedFileKind;
  reason?: string;
}

export function sanitizeFilename(name: string): string {
  const cleaned = name
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.slice(0, 140) || "document";
}

export function generateTempFileId(extension = "bin"): string {
  const safeExt = extension.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${crypto.randomUUID()}.${safeExt}`;
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}.${safeExt}`;
}

export function sanitizeTextInput(value: string, maxLength = 5000): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function inspectMagicBytes(
  bytes: Uint8Array,
  filename: string
): MagicSignatureResult {
  if (bytes.byteLength === 0) {
    return { valid: false, reason: "The selected file is empty (0 bytes)." };
  }

  const lower = filename.toLowerCase();

  // PDF: "%PDF-" (allowing leading BOM/whitespace within first 1024 bytes per PDF spec)
  const headText = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  if (lower.endsWith(".pdf")) {
    if (headText.includes("%PDF-")) {
      return { valid: true, detectedKind: "pdf" };
    }
    return {
      valid: false,
      reason: "Invalid PDF signature: file does not start with a %PDF- header.",
    };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { valid: true, detectedKind: "png" };
  }

  // JPEG: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { valid: true, detectedKind: "jpg" };
  }

  // GIF: GIF87a / GIF89a
  if (headText.startsWith("GIF87a") || headText.startsWith("GIF89a")) {
    return { valid: true, detectedKind: "gif" };
  }

  // BMP: BM
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return { valid: true, detectedKind: "bmp" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    headText.startsWith("RIFF") &&
    headText.slice(8, 12) === "WEBP"
  ) {
    return { valid: true, detectedKind: "webp" };
  }

  // HEIC / HEIF ISO BMFF: ....ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1)
  if (
    bytes.length >= 12 &&
    headText.slice(4, 8) === "ftyp" &&
    /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1|avci)$/i.test(headText.slice(8, 12))
  ) {
    return { valid: true, detectedKind: "heic" };
  }

  // ZIP-based OpenXML formats (.docx, .xlsx, .pptx): PK\x03\x04
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07)
  ) {
    if (lower.endsWith(".docx")) return { valid: true, detectedKind: "docx" };
    if (lower.endsWith(".xlsx")) return { valid: true, detectedKind: "xlsx" };
    if (lower.endsWith(".pptx")) return { valid: true, detectedKind: "pptx" };
  }

  // SVG / XML / Text / CSV
  if (lower.endsWith(".svg")) {
    const trimmed = headText.trimStart().toLowerCase();
    if (trimmed.includes("<svg")) {
      return { valid: true, detectedKind: "svg" };
    }
    return { valid: false, reason: "Invalid SVG file." };
  }

  if (lower.endsWith(".txt") || lower.endsWith(".csv")) {
    // Reject binary executables disguised as text
    const hasNull = bytes.subarray(0, 512).some((b) => b === 0);
    if (hasNull) {
      return { valid: false, reason: "Binary content detected inside text file." };
    }
    return {
      valid: true,
      detectedKind: lower.endsWith(".csv") ? "csv" : "txt",
    };
  }

  return {
    valid: false,
    reason: `Unsupported or mismatched file signature for "${sanitizeFilename(filename)}".`,
  };
}

export async function validateUploadedFile(
  file: File,
  allowedExtensions: string[],
  maxBytes: number
): Promise<{ ok: true; kind?: AllowedFileKind } | { ok: false; error: string }> {
  if (!file || file.size === 0) {
    return { ok: false, error: `File "${file?.name || "upload"}" is empty (0 bytes).` };
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      ok: false,
      error: `File "${sanitizeFilename(file.name)}" exceeds the ${maxMb} MB limit for your current plan.`,
    };
  }

  const lower = file.name.toLowerCase();
  const extMatches = allowedExtensions.some((ext) => lower.endsWith(ext.toLowerCase()));
  if (!extMatches) {
    return {
      ok: false,
      error: `Invalid file type for "${sanitizeFilename(file.name)}". Allowed: ${allowedExtensions.join(", ")}.`,
    };
  }

  const slice = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const sig = inspectMagicBytes(slice, file.name);
  if (!sig.valid) {
    return { ok: false, error: sig.reason || "Invalid file header." };
  }

  return { ok: true, kind: sig.detectedKind };
}
