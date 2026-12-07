export type ProgressCallback = (percent: number, message: string) => void;

export interface GeneratedOutputItem {
  name: string;
  blob: Blob;
  previewUrl?: string;
  meta?: string;
}

export interface ConversionResult {
  primaryBlob: Blob;
  primaryFilename: string;
  summary: string;
  stats: { label: string; value: string }[];
  textPreview?: string;
  items?: GeneratedOutputItem[];
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? Math.round(value) : value.toFixed(1)} ${units[idx]}`;
}

export function stripExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? filename.slice(0, dot) : filename;
}
