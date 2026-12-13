import JSZip from "jszip";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { formatBytes, stripExtension, type ConversionResult, type ProgressCallback } from "./types";

interface RawCellPiece {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

function escapeXml(value: string): string {
  // Remove XML 1.0 illegal control characters first.
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
  return cleaned
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function columnIndexToLetter(index: number): string {
  let n = index + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function escapeCsvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

function parseNumericCell(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  // Match standard integers or decimals (optionally with commas, e.g. 1,250.50).
  if (!/^-?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(/,/g, "");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

function buildWorksheetXml(rows: string[][]): string {
  const rowXml = rows
    .map((row, rowIdx) => {
      const rNum = rowIdx + 1;
      const cellsXml = row
        .map((cellValue, colIdx) => {
          const cellRef = `${columnIndexToLetter(colIdx)}${rNum}`;
          const trimmed = cellValue.trim();
          if (!trimmed) return "";

          const numeric = parseNumericCell(trimmed);
          if (numeric !== null && !/^0\d+/.test(trimmed)) {
            return `<c r="${cellRef}"><v>${numeric}</v></c>`;
          }
          return `<c r="${cellRef}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(
            trimmed
          )}</t></is></c>`;
        })
        .filter(Boolean)
        .join("");
      return `<row r="${rNum}">${cellsXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

async function buildXlsxBlob(sheets: { name: string; rows: string[][] }[]): Promise<Blob> {
  const zip = new JSZip();

  const sheetEntries = sheets.map((sheet, idx) => ({
    id: idx + 1,
    rId: `rId${idx + 1}`,
    name: sheet.name.slice(0, 31).replace(/[\\/*?:[\]]/g, " "),
    rows: sheet.rows,
  }));

  const contentTypesOverrides = sheetEntries
    .map(
      (s) =>
        `<Override PartName="/xl/worksheets/sheet${s.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("");

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${contentTypesOverrides}
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  const sheetsTag = sheetEntries
    .map(
      (s) => `<sheet name="${escapeXml(s.name)}" sheetId="${s.id}" r:id="${s.rId}"/>`
    )
    .join("");

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${sheetsTag}</sheets>
</workbook>`
  );

  const workbookRels = sheetEntries
    .map(
      (s) =>
        `<Relationship Id="${s.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.id}.xml"/>`
    )
    .join("");

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${workbookRels}
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
  <fills count="1"><fill><patternFill patternType="none"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>`
  );

  for (const sheet of sheetEntries) {
    zip.file(`xl/worksheets/sheet${sheet.id}.xml`, buildWorksheetXml(sheet.rows));
  }

  return zip.generateAsync({
    type: "blob",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

function extractPageRows(pieces: RawCellPiece[]): string[][] {
  if (pieces.length === 0) return [];

  // Sort top-to-bottom (higher Y first), then left-to-right.
  const sorted = [...pieces].sort((a, b) => {
    const dy = b.y - a.y;
    if (Math.abs(dy) > Math.max(3, Math.min(a.fontSize, b.fontSize) * 0.45)) {
      return dy;
    }
    return a.x - b.x;
  });

  // Group into horizontal rows.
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

  // Split each row into cells using horizontal gap detection.
  const rawRows: { x: number; text: string }[][] = [];
  const columnAnchors: number[] = [];

  for (const group of lineGroups) {
    group.sort((a, b) => a.x - b.x);
    const cells: { x: number; text: string }[] = [];
    let cellText = "";
    let cellX = group[0].x;
    let prevRight = group[0].x;

    for (let i = 0; i < group.length; i++) {
      const piece = group[i];
      const gap = piece.x - prevRight;
      const columnGapThreshold = Math.max(10, piece.fontSize * 0.95);

      if (i > 0 && gap > columnGapThreshold) {
        if (cellText.trim()) {
          cells.push({ x: cellX, text: cellText.trim() });
          columnAnchors.push(cellX);
        }
        cellText = piece.str;
        cellX = piece.x;
      } else {
        const needsSpace =
          i > 0 &&
          gap > piece.fontSize * 0.16 &&
          !cellText.endsWith(" ") &&
          !piece.str.startsWith(" ");
        cellText += (needsSpace ? " " : "") + piece.str;
      }

      prevRight =
        piece.x +
        Math.max(piece.width, piece.str.length * piece.fontSize * 0.45);
    }

    if (cellText.trim()) {
      cells.push({ x: cellX, text: cellText.trim() });
      columnAnchors.push(cellX);
    }
    if (cells.length > 0) {
      rawRows.push(cells);
    }
  }

  // Cluster column anchor X-positions so aligned table columns land in the same Excel column.
  columnAnchors.sort((a, b) => a - b);
  const columns: number[] = [];
  for (const x of columnAnchors) {
    if (columns.length === 0 || x - columns[columns.length - 1] > 28) {
      columns.push(x);
    }
  }

  if (columns.length <= 1) {
    return rawRows.map((cells) => cells.map((c) => c.text));
  }

  return rawRows.map((cells) => {
    const rowArray = new Array<string>(columns.length).fill("");
    for (const cell of cells) {
      let bestIdx = 0;
      let bestDist = Math.abs(cell.x - columns[0]);
      for (let c = 1; c < columns.length; c++) {
        const dist = Math.abs(cell.x - columns[c]);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = c;
        }
      }
      rowArray[bestIdx] = rowArray[bestIdx]
        ? `${rowArray[bestIdx]} ${cell.text}`
        : cell.text;
    }
    // Trim trailing empty cells for cleaner output.
    while (rowArray.length > 1 && rowArray[rowArray.length - 1] === "") {
      rowArray.pop();
    }
    return rowArray;
  });
}

export async function extractPdfTablesCore(
  buffer: ArrayBuffer,
  filename: string,
  onProgress?: ProgressCallback
) {
  onProgress?.(10, "Loading PDF document...");
  const pdf = await loadPdfJsDocument(buffer);
  const pageCount = pdf.numPages;

  const sheets: { name: string; rows: string[][] }[] = [];
  const allCsvRows: string[] = [];
  let totalRows = 0;
  let totalCells = 0;

  for (let p = 1; p <= pageCount; p++) {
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

    const rows = extractPageRows(pieces);
    const safeRows = rows.length > 0 ? rows : [["(No selectable text detected on this page)"]];
    sheets.push({ name: `Page ${p}`, rows: safeRows });
    totalRows += rows.length;
    totalCells += rows.reduce((sum, r) => sum + r.filter(Boolean).length, 0);

    for (const r of rows) {
      allCsvRows.push(r.map(escapeCsvCell).join(","));
    }
  }

  await pdf.destroy();

  onProgress?.(88, "Building Excel (.xlsx) workbook...");
  const baseName = stripExtension(filename);
  const xlsxBlob = await buildXlsxBlob(sheets);
  const csvContent = "\uFEFF" + allCsvRows.join("\r\n");
  const csvBlob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });

  return {
    baseName,
    pageCount,
    sheets,
    allCsvRows,
    totalRows,
    totalCells,
    xlsxBlob,
    csvBlob,
  };
}

export async function convertPdfToExcel(
  file: File,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected PDF file is empty (0 bytes).");
  }
  const buffer = await file.arrayBuffer();
  const core = await extractPdfTablesCore(buffer, file.name, onProgress);

  onProgress?.(100, "Excel spreadsheet ready!");
  const previewLines = core.allCsvRows.slice(0, 35).join("\n");

  return {
    primaryBlob: core.xlsxBlob,
    primaryFilename: `${core.baseName}.xlsx`,
    summary: `Extracted ${core.totalRows} rows and ${core.totalCells} cells across ${core.pageCount} worksheet${core.pageCount === 1 ? "" : "s"}.`,
    textPreview: previewLines || "(No tabular text extracted)",
    stats: [
      { label: "Worksheets", value: String(core.pageCount) },
      { label: "Extracted Rows", value: String(core.totalRows) },
      { label: "Cells", value: String(core.totalCells) },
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
