import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { safeTextForFont } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface ExcelToPdfOptions {
  orientation?: "landscape" | "portrait";
}

function parseCsvSimple(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    rows.push(currentRow);
  }
  return rows.filter((r) => r.some((c) => c.length > 0));
}

function formatExcelCellValue(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    if ("result" in (val as Record<string, unknown>)) {
      return String((val as { result?: unknown }).result ?? "");
    }
    if ("text" in (val as Record<string, unknown>)) {
      return String((val as { text?: unknown }).text ?? "");
    }
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
  }
  return String(val);
}

export async function convertExcelToPdf(
  file: File,
  options: ExcelToPdfOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected spreadsheet file is empty.");
  }

  const orientation = options.orientation ?? "landscape";
  const lower = file.name.toLowerCase();
  const sheets: { name: string; rows: string[][] }[] = [];

  onProgress?.(12, "Reading spreadsheet data...");

  if (lower.endsWith(".csv")) {
    const text = await file.text();
    const rows = parseCsvSimple(text);
    if (rows.length === 0) {
      throw new Error("The CSV file contains no readable rows.");
    }
    sheets.push({ name: stripExtension(file.name), rows });
  } else if (lower.endsWith(".xls")) {
    throw new Error(
      "Legacy binary .xls format is not supported directly in the browser. Save as .xlsx or .csv and retry."
    );
  } else {
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    const buffer = await file.arrayBuffer();
    await workbook.xlsx.load(buffer);

    workbook.eachSheet((worksheet) => {
      const rows: string[][] = [];
      worksheet.eachRow({ includeEmpty: false }, (row) => {
        const cells: string[] = [];
        const values = row.values as unknown[];
        // ExcelJS row.values is 1-indexed
        for (let c = 1; c < values.length; c++) {
          cells.push(formatExcelCellValue(values[c]));
        }
        if (cells.some((c) => c.trim().length > 0)) {
          rows.push(cells);
        }
      });
      if (rows.length > 0) {
        sheets.push({ name: worksheet.name || "Sheet", rows });
      }
    });
  }

  if (sheets.length === 0) {
    throw new Error("No populated worksheets or rows were found in this file.");
  }

  onProgress?.(48, "Formatting PDF tables...");
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setTitle(stripExtension(file.name));

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = orientation === "landscape" ? 841.89 : 595.28;
  const pageHeight = orientation === "landscape" ? 595.28 : 841.89;
  const margin = 36;
  const tableWidth = pageWidth - margin * 2;
  const rowHeight = 20;
  const fontSize = 8.5;

  let totalRowsRendered = 0;

  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    const sheet = sheets[sIdx];
    const pct = 52 + Math.round(((sIdx + 1) / sheets.length) * 38);
    onProgress?.(pct, `Rendering sheet "${sheet.name}"...`);

    const maxCols = Math.max(1, ...sheet.rows.map((r) => r.length));
    const cappedCols = Math.min(maxCols, 14);
    const colWidths = new Array<number>(cappedCols).fill(tableWidth / cappedCols);

    // Proportional column sizing from content length
    const weights = new Array<number>(cappedCols).fill(4);
    for (const row of sheet.rows.slice(0, 60)) {
      for (let c = 0; c < cappedCols; c++) {
        weights[c] = Math.max(weights[c], Math.min(34, (row[c] ?? "").length + 2));
      }
    }
    const sumWeight = weights.reduce((a, b) => a + b, 0);
    for (let c = 0; c < cappedCols; c++) {
      colWidths[c] = (weights[c] / sumWeight) * tableWidth;
    }

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let cursorY = pageHeight - margin;

    const drawSheetHeader = () => {
      page.drawText(safeTextForFont(fontBold, `${sheet.name}`), {
        x: margin,
        y: cursorY - 12,
        size: 13,
        font: fontBold,
        color: rgb(0.08, 0.14, 0.28),
      });
      cursorY -= 24;
    };

    drawSheetHeader();

    for (let rIdx = 0; rIdx < sheet.rows.length; rIdx++) {
      if (cursorY - rowHeight < margin + 16) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        cursorY = pageHeight - margin;
        drawSheetHeader();
      }

      const row = sheet.rows[rIdx];
      const isHeader = rIdx === 0;
      const cellY = cursorY - rowHeight;

      if (isHeader) {
        page.drawRectangle({
          x: margin,
          y: cellY,
          width: tableWidth,
          height: rowHeight,
          color: rgb(0.15, 0.39, 0.92),
        });
      } else if (rIdx % 2 === 0) {
        page.drawRectangle({
          x: margin,
          y: cellY,
          width: tableWidth,
          height: rowHeight,
          color: rgb(0.96, 0.97, 0.99),
        });
      }

      let cellX = margin;
      for (let c = 0; c < cappedCols; c++) {
        const w = colWidths[c];
        page.drawRectangle({
          x: cellX,
          y: cellY,
          width: w,
          height: rowHeight,
          borderColor: rgb(0.84, 0.87, 0.92),
          borderWidth: 0.4,
        });

        const rawCell = row[c] ?? "";
        const font = isHeader ? fontBold : fontRegular;
        let text = safeTextForFont(font, rawCell);
        const maxTextW = Math.max(10, w - 8);
        while (text.length > 1 && font.widthOfTextAtSize(text, fontSize) > maxTextW) {
          text = text.slice(0, -2) + "…";
        }
        if (text) {
          page.drawText(text, {
            x: cellX + 4,
            y: cellY + 6,
            size: fontSize,
            font,
            color: isHeader ? rgb(1, 1, 1) : rgb(0.12, 0.16, 0.24),
          });
        }
        cellX += w;
      }

      cursorY -= rowHeight;
      totalRowsRendered += 1;
    }
  }

  const allPages = pdfDoc.getPages();
  allPages.forEach((p, idx) => {
    const footer = `Page ${idx + 1} of ${allPages.length} · PDF-Converter7`;
    p.drawText(footer, {
      x: margin,
      y: 16,
      size: 8,
      font: fontRegular,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  onProgress?.(95, "Saving PDF workbook...");
  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([pdfBytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Excel to PDF complete");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}.pdf`,
    summary: `Converted ${sheets.length} sheet(s) (${totalRowsRendered} rows) into a ${allPages.length}-page PDF.`,
    stats: [
      { label: "Sheets", value: String(sheets.length) },
      { label: "Rows", value: String(totalRowsRendered) },
      { label: "PDF Pages", value: String(allPages.length) },
      { label: "PDF Size", value: formatBytes(blob.size) },
    ],
  };
}
