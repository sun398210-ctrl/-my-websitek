import ExcelJS from "exceljs";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import { isRtlText } from "./unicode-fonts";

interface RawCellPiece {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

interface CellBox {
  xMin: number;
  xMax: number;
  text: string;
}

export interface ParsedExcelValue {
  value: string | number;
  numFmt?: string;
}

export function escapeCsvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function parseStructuredCellValue(raw: string): ParsedExcelValue {
  const trimmed = raw.trim();
  if (!trimmed) return { value: "" };

  // Keep leading-zero codes (e.g. "00421") or phone/date strings as text
  if (/^0\d+/.test(trimmed)) {
    return { value: trimmed };
  }

  // Percentage e.g. 14.5% or -3.25%
  const pctMatch = trimmed.match(/^(-?\d{1,3}(?:,\d{3})*(?:\.\d+)?|-?\d+(?:\.\d+)?)%$/);
  if (pctMatch) {
    const num = Number(pctMatch[1].replace(/,/g, ""));
    if (Number.isFinite(num)) {
      const decimals = (pctMatch[1].split(".")[1] ?? "").length;
      return {
        value: num / 100,
        numFmt: decimals > 0 ? `0.${"0".repeat(Math.min(4, decimals))}%` : "0%",
      };
    }
  }

  // Accounting negative parentheses e.g. ($1,250.50) or (420.00)
  const acctMatch = trimmed.match(/^\(([€£¥₹$])?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?)\)$/);
  if (acctMatch) {
    const sym = acctMatch[1] ?? "";
    const num = -Number(acctMatch[2].replace(/,/g, ""));
    if (Number.isFinite(num)) {
      const decimals = (acctMatch[2].split(".")[1] ?? "").length;
      const fmtBase = decimals > 0 ? `#,##0.${"0".repeat(Math.min(4, decimals))}` : "#,##0";
      return {
        value: num,
        numFmt: sym ? `${sym}${fmtBase};(${sym}${fmtBase})` : `${fmtBase};(${fmtBase})`,
      };
    }
  }

  // Currency prefix e.g. $1,250.50, -€500, £99.95
  const currMatch = trimmed.match(/^(-)?([€£¥₹$])\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?)$/);
  if (currMatch) {
    const sign = currMatch[1] ? -1 : 1;
    const sym = currMatch[2];
    const num = sign * Number(currMatch[3].replace(/,/g, ""));
    if (Number.isFinite(num)) {
      const decimals = (currMatch[3].split(".")[1] ?? "").length;
      const fmtBase = decimals > 0 ? `#,##0.${"0".repeat(Math.min(4, decimals))}` : "#,##0";
      return { value: num, numFmt: `${sym}${fmtBase}` };
    }
  }

  // Plain numbers with optional thousand separators
  if (/^-?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(/,/g, ""));
    if (Number.isFinite(num)) {
      const hasCommas = trimmed.includes(",");
      const decimals = (trimmed.split(".")[1] ?? "").length;
      const numFmt = hasCommas
        ? decimals > 0
          ? `#,##0.${"0".repeat(Math.min(4, decimals))}`
          : "#,##0"
        : undefined;
      return { value: num, numFmt };
    }
  }

  return { value: trimmed };
}

/**
 * Groups PDF text pieces into visual rows and aligns columns via interval merging
 * over multi-cell rows so left-aligned, centered, and right-aligned numeric columns
 * land accurately in the same spreadsheet column.
 */
export function extractPageRowsFromPieces(pieces: RawCellPiece[]): {
  rows: string[][];
  colSpanHints: { rowIdx: number; colIdx: number; span: number }[];
} {
  if (pieces.length === 0) return { rows: [], colSpanHints: [] };

  const sorted = [...pieces].sort((a, b) => {
    const dy = b.y - a.y;
    if (Math.abs(dy) > Math.max(3, Math.min(a.fontSize, b.fontSize) * 0.45)) {
      return dy;
    }
    return a.x - b.x;
  });

  const lineGroups: RawCellPiece[][] = [];
  let current: RawCellPiece[] = [];
  for (const p of sorted) {
    if (current.length === 0) {
      current.push(p);
      continue;
    }
    const ref = current[0];
    const yTol = Math.max(3, Math.max(ref.fontSize, p.fontSize) * 0.45);
    if (Math.abs(p.y - ref.y) <= yTol) {
      current.push(p);
    } else {
      lineGroups.push(current);
      current = [p];
    }
  }
  if (current.length > 0) lineGroups.push(current);

  const rawRows: CellBox[][] = [];
  for (const group of lineGroups) {
    group.sort((a, b) => a.x - b.x);
    const cells: CellBox[] = [];
    let cellText = "";
    let cellXMin = group[0].x;
    let prevRight = group[0].x;

    for (let i = 0; i < group.length; i++) {
      const piece = group[i];
      const pieceW = Math.max(piece.width, piece.str.length * piece.fontSize * 0.45);
      const gap = piece.x - prevRight;
      const columnGapThreshold = Math.max(10, piece.fontSize * 0.95);

      if (i > 0 && gap > columnGapThreshold) {
        if (cellText.trim()) {
          cells.push({ xMin: cellXMin, xMax: prevRight, text: cellText.trim() });
        }
        cellText = piece.str;
        cellXMin = piece.x;
      } else {
        const needsSpace =
          i > 0 &&
          gap > piece.fontSize * 0.16 &&
          !cellText.endsWith(" ") &&
          !piece.str.startsWith(" ");
        cellText += (needsSpace ? " " : "") + piece.str;
      }
      prevRight = Math.max(prevRight, piece.x + pieceW);
    }

    if (cellText.trim()) {
      cells.push({ xMin: cellXMin, xMax: prevRight, text: cellText.trim() });
    }
    if (cells.length > 0) {
      rawRows.push(cells);
    }
  }

  // Prefer intervals from multi-cell rows to discover clean column bands
  const multiCellBoxes = rawRows
    .filter((r) => r.length >= 2)
    .flat();
  const intervalPool = multiCellBoxes.length >= 2 ? multiCellBoxes : rawRows.flat();

  const sortedBoxes = [...intervalPool].sort((a, b) => a.xMin - b.xMin);
  const colBands: { xMin: number; xMax: number }[] = [];
  for (const box of sortedBoxes) {
    const last = colBands[colBands.length - 1];
    // Merge into band if intervals overlap or gap is tiny (< 8pt)
    if (last && box.xMin <= last.xMax + 8) {
      last.xMax = Math.max(last.xMax, box.xMax);
    } else {
      colBands.push({ xMin: box.xMin, xMax: box.xMax });
    }
  }

  if (colBands.length <= 1) {
    return {
      rows: rawRows.map((cells) => cells.map((c) => c.text)),
      colSpanHints: [],
    };
  }

  const colSpanHints: { rowIdx: number; colIdx: number; span: number }[] = [];
  const rows = rawRows.map((cells, rowIdx) => {
    const rowArray = new Array<string>(colBands.length).fill("");
    for (const cell of cells) {
      // Find overlapping bands
      const overlapping: number[] = [];
      for (let c = 0; c < colBands.length; c++) {
        const overlap = Math.min(cell.xMax, colBands[c].xMax) - Math.max(cell.xMin, colBands[c].xMin);
        if (overlap > 0) overlapping.push(c);
      }

      let targetIdx = 0;
      if (overlapping.length > 0) {
        // Pick band with maximum overlap
        let bestOverlap = -1;
        for (const c of overlapping) {
          const ov = Math.min(cell.xMax, colBands[c].xMax) - Math.max(cell.xMin, colBands[c].xMin);
          if (ov > bestOverlap) {
            bestOverlap = ov;
            targetIdx = c;
          }
        }
        // Record merged-cell span hint when a single cell cleanly spans multiple bands
        if (overlapping.length > 1 && cells.length > 1) {
          colSpanHints.push({
            rowIdx,
            colIdx: overlapping[0],
            span: overlapping.length,
          });
          targetIdx = overlapping[0];
        }
      } else {
        const cellCenter = (cell.xMin + cell.xMax) / 2;
        let bestDist = Infinity;
        for (let c = 0; c < colBands.length; c++) {
          const bandCenter = (colBands[c].xMin + colBands[c].xMax) / 2;
          const dist = Math.abs(cellCenter - bandCenter);
          if (dist < bestDist) {
            bestDist = dist;
            targetIdx = c;
          }
        }
      }

      rowArray[targetIdx] = rowArray[targetIdx]
        ? `${rowArray[targetIdx]} ${cell.text}`
        : cell.text;
    }

    while (rowArray.length > 1 && rowArray[rowArray.length - 1] === "") {
      rowArray.pop();
    }
    return rowArray;
  });

  return { rows, colSpanHints };
}

export async function buildStyledXlsxBlob(
  sheets: {
    name: string;
    rows: string[][];
    colSpanHints?: { rowIdx: number; colIdx: number; span: number }[];
  }[]
): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "PDF-Converter7";
  wb.created = new Date();

  const usedNames = new Set<string>();
  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    const sheet = sheets[sIdx];
    let safeName = (sheet.name || `Page ${sIdx + 1}`)
      .slice(0, 31)
      .replace(/[\\/*?:[\]]/g, " ")
      .trim() || `Sheet ${sIdx + 1}`;
    if (usedNames.has(safeName)) {
      safeName = `${safeName.slice(0, 26)}_${sIdx + 1}`;
    }
    usedNames.add(safeName);

    const hasRtl = sheet.rows.some((r) => r.some((c) => isRtlText(c)));
    const ws = wb.addWorksheet(safeName, {
      views: hasRtl ? [{ rightToLeft: true }] : undefined,
    });

    const colWidths: number[] = [];
    for (let rIdx = 0; rIdx < sheet.rows.length; rIdx++) {
      const rowValues = sheet.rows[rIdx];
      const excelRow = ws.addRow(
        rowValues.map((cell) => parseStructuredCellValue(cell).value)
      );

      for (let cIdx = 0; cIdx < rowValues.length; cIdx++) {
        const raw = rowValues[cIdx] ?? "";
        const parsed = parseStructuredCellValue(raw);
        const excelCell = excelRow.getCell(cIdx + 1);
        if (parsed.numFmt) {
          excelCell.numFmt = parsed.numFmt;
        }
        excelCell.alignment = {
          vertical: "middle",
          horizontal: typeof parsed.value === "number" ? "right" : hasRtl ? "right" : "left",
          wrapText: true,
        };
        if (rIdx === 0 && rowValues.length > 1) {
          excelCell.font = { bold: true, color: { argb: "FFFFFFFF" } };
          excelCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF1D4ED8" },
          };
        }
        colWidths[cIdx] = Math.max(colWidths[cIdx] ?? 10, Math.min(44, raw.length + 4));
      }
    }

    if (sheet.colSpanHints) {
      for (const hint of sheet.colSpanHints) {
        try {
          ws.mergeCells(
            hint.rowIdx + 1,
            hint.colIdx + 1,
            hint.rowIdx + 1,
            hint.colIdx + hint.span
          );
        } catch {
          // Skip overlapping merge ranges safely
        }
      }
    }

    colWidths.forEach((w, idx) => {
      ws.getColumn(idx + 1).width = w;
    });
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer as ArrayBuffer)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export async function extractPdfTablesCore(
  buffer: ArrayBuffer,
  filename: string,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
) {
  throwIfAborted(signal);
  onProgress?.(10, "Loading PDF document...");
  const pdf = await loadPdfJsDocument(buffer);
  const pageCount = pdf.numPages;

  const sheets: {
    name: string;
    rows: string[][];
    colSpanHints: { rowIdx: number; colIdx: number; span: number }[];
  }[] = [];
  const allCsvRows: string[] = [];
  let totalRows = 0;
  let totalCells = 0;
  let numericCells = 0;

  try {
    for (let p = 1; p <= pageCount; p++) {
      throwIfAborted(signal);
      const pct = 15 + Math.round((p / pageCount) * 65);
      onProgress?.(pct, `Extracting tables from page ${p} of ${pageCount}...`);

      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const pieces: RawCellPiece[] = [];

      for (const item of content.items) {
        if (!("str" in item) || !("transform" in item)) continue;
        if (!item.str || !item.str.trim()) continue;
        const t = item.transform as number[];
        const fontSize = Math.max(
          6,
          Math.round(Math.hypot(t[0], t[1]) || item.height || 11)
        );
        pieces.push({
          str: item.str,
          x: t[4] ?? 0,
          y: t[5] ?? 0,
          width: item.width ?? 0,
          fontSize,
        });
      }

      const { rows, colSpanHints } = extractPageRowsFromPieces(pieces);
      const safeRows = rows.length > 0 ? rows : [["(No selectable text detected on this page)"]];
      sheets.push({ name: `Page ${p}`, rows: safeRows, colSpanHints });
      totalRows += rows.length;
      for (const r of rows) {
        for (const cell of r) {
          if (cell) {
            totalCells += 1;
            if (typeof parseStructuredCellValue(cell).value === "number") {
              numericCells += 1;
            }
          }
        }
        allCsvRows.push(r.map(escapeCsvCell).join(","));
      }
    }
  } finally {
    await pdf.destroy();
  }

  throwIfAborted(signal);
  onProgress?.(88, "Building styled Excel (.xlsx) workbook...");
  const baseName = stripExtension(filename);
  const xlsxBlob = await buildStyledXlsxBlob(sheets);
  const csvContent = "\uFEFF" + allCsvRows.join("\r\n");
  const csvBlob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });

  return {
    baseName,
    pageCount,
    sheets,
    allCsvRows,
    totalRows,
    totalCells,
    numericCells,
    xlsxBlob,
    csvBlob,
  };
}

export async function convertPdfToExcel(
  file: File,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const core = await extractPdfTablesCore(buffer, file.name, onProgress, signal);

  onProgress?.(100, "Excel spreadsheet ready!");
  const previewLines = core.allCsvRows.slice(0, 35).join("\n");

  return {
    primaryBlob: core.xlsxBlob,
    primaryFilename: `${core.baseName}.xlsx`,
    summary: `Extracted ${core.totalRows} rows and ${core.totalCells} cells (${core.numericCells} numeric) across ${core.pageCount} worksheet${core.pageCount === 1 ? "" : "s"}.`,
    textPreview: previewLines || "(No tabular text extracted)",
    tablePreview: core.sheets.slice(0, 5).map((s) => ({
      title: s.name,
      rows: s.rows.slice(0, 40),
    })),
    stats: [
      { label: "Worksheets", value: String(core.pageCount) },
      { label: "Extracted Rows", value: String(core.totalRows) },
      { label: "Numeric Cells", value: String(core.numericCells) },
      { label: "XLSX Size", value: formatBytes(core.xlsxBlob.size) },
    ],
    items: [
      {
        name: `${core.baseName}.csv`,
        blob: core.csvBlob,
        meta: `CSV Spreadsheet · ${formatBytes(core.csvBlob.size)}`,
      },
    ],
  };
}
