import { extractPdfTablesCore } from "./pdf-to-excel";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export async function extractTablesFromPdfTool(
  file: File,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractPdfTablesCore(buffer, file.name, onProgress, signal);
  const baseName = stripExtension(file.name);

  // Build JSON and Markdown representations in addition to XLSX & CSV
  const jsonRecords = extracted.sheets.map((sheet) => {
    const [headers, ...body] = sheet.rows;
    return {
      page: sheet.name,
      headers: headers ?? [],
      rows: body,
    };
  });
  const jsonBlob = new Blob([JSON.stringify(jsonRecords, null, 2)], {
    type: "application/json",
  });

  const mdSections = extracted.sheets
    .map((sheet) => {
      if (sheet.rows.length === 0) return `### ${sheet.name}\n_No rows detected_`;
      const maxCols = Math.max(...sheet.rows.map((r) => r.length));
      const pad = (r: string[]) =>
        Array.from({ length: maxCols }, (_, i) => (r[i] ?? "").replace(/\|/g, "\\|"));
      const header = pad(sheet.rows[0]);
      const sep = header.map(() => "---");
      const body = sheet.rows.slice(1).map(pad);
      return [
        `### ${sheet.name}`,
        `| ${header.join(" | ")} |`,
        `| ${sep.join(" | ")} |`,
        ...body.map((r) => `| ${r.join(" | ")} |`),
      ].join("\n");
    })
    .join("\n\n");
  const mdBlob = new Blob([mdSections], { type: "text/markdown;charset=utf-8" });

  onProgress?.(100, "Tables extracted");

  return {
    primaryBlob: extracted.xlsxBlob,
    primaryFilename: `${baseName}-tables.xlsx`,
    summary: `Detected ${extracted.totalRows} structured rows and ${extracted.totalCells} cells (${extracted.numericCells} numeric) across ${extracted.pageCount} page(s). Download as Excel, CSV, JSON, or Markdown.`,
    textPreview: mdSections.slice(0, 2200),
    tablePreview: extracted.sheets.slice(0, 5).map((s) => ({
      title: s.name,
      rows: s.rows.slice(0, 40),
    })),
    stats: [
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Rows", value: String(extracted.totalRows) },
      { label: "Numeric Cells", value: String(extracted.numericCells) },
      { label: "XLSX Size", value: formatBytes(extracted.xlsxBlob.size) },
    ],
    items: [
      {
        name: `${baseName}-tables.csv`,
        blob: extracted.csvBlob,
        meta: `CSV · ${formatBytes(extracted.csvBlob.size)}`,
      },
      {
        name: `${baseName}-tables.json`,
        blob: jsonBlob,
        meta: `JSON · ${formatBytes(jsonBlob.size)}`,
      },
      {
        name: `${baseName}-tables.md`,
        blob: mdBlob,
        meta: `Markdown · ${formatBytes(mdBlob.size)}`,
      },
    ],
  };
}
