import { PDFDocument, rgb } from "pdf-lib";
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
    const obj = val as Record<string, unknown>;
    if ("richText" in obj && Array.isArray(obj.richText)) {
      return (obj.richText as { text?: string }[])
        .map((r) => r.text ?? "")
        .join("");
    }
    if ("result" in obj) {
      const res = obj.result;
      if (res instanceof Date) return res.toISOString().slice(0, 10);
      return res !== undefined && res !== null ? String(res) : "";
    }
    if ("text" in obj) {
      return String(obj.text ?? "");
    }
    if ("hyperlink" in obj) {
      return String(obj.text ?? obj.hyperlink ?? "");
    }
    if ("error" in obj) {
      return String(obj.error ?? "");
    }
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
  }
  return String(val);
}

function isNumericDisplay(val: string): boolean {
  const t = val.trim();
  return /^-?[€£¥₹$]?\s*\d{1,3}(?:,\d{3})*(?:\.\d+)?%?$|^\([€£¥₹$]?\s*\d[\d,.]*\)$/.test(
    t
  );
}

export async function convertExcelToPdf(
  file: File,
  options: ExcelToPdfOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (!file || file.size === 0) {
    throw new Error("The selected spreadsheet file is empty.");
  }
  throwIfAborted(signal);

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

  throwIfAborted(signal);
  onProgress?.(46, "Embedding Unicode fonts & formatting tables...");
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDF-Converter7");
  pdfDoc.setTitle(stripExtension(file.name));

  const fonts = await embedUnicodeFontSet(pdfDoc);

  const pageWidth = orientation === "landscape" ? 841.89 : 595.28;
  const pageHeight = orientation === "landscape" ? 595.28 : 841.89;
  const margin = 36;
  const tableWidth = pageWidth - margin * 2;
  const fontSize = 8.5;
  const lineH = 11.5;
  const cellPadY = 5;
  const maxColsPerBand = orientation === "landscape" ? 12 : 8;

  let totalRowsRendered = 0;

  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    throwIfAborted(signal);
    const sheet = sheets[sIdx];
    const pct = 50 + Math.round(((sIdx + 1) / sheets.length) * 40);
    onProgress?.(pct, `Rendering sheet "${sheet.name}"...`);

    const totalCols = Math.max(1, ...sheet.rows.map((r) => r.length));

    // Horizontally paginate wide sheets into column bands so columns 13+ are never dropped
    for (let colStart = 0; colStart < totalCols; colStart += maxColsPerBand) {
      const colEnd = Math.min(totalCols, colStart + maxColsPerBand);
      const bandCols = colEnd - colStart;

      const weights = new Array<number>(bandCols).fill(6);
      for (const row of sheet.rows.slice(0, 80)) {
        for (let c = 0; c < bandCols; c++) {
          const val = row[colStart + c] ?? "";
          weights[c] = Math.max(weights[c], Math.min(34, val.length + 3));
        }
      }
      const sumWeight = weights.reduce((a, b) => a + b, 0);
      const colWidths = weights.map((w) => (w / sumWeight) * tableWidth);

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let cursorY = pageHeight - margin;

      const bandSuffix =
        totalCols > maxColsPerBand ? ` (Cols ${colStart + 1}–${colEnd})` : "";

      const drawSheetHeader = async () => {
        await drawSmartPdfText(pdfDoc, page, fonts, `${sheet.name}${bandSuffix}`, {
          x: margin,
          y: cursorY - 12,
          size: 13,
          bold: true,
          color: rgb(0.08, 0.14, 0.28),
          maxWidth: tableWidth,
        });
        cursorY -= 24;
      };

      await drawSheetHeader();

      for (let rIdx = 0; rIdx < sheet.rows.length; rIdx++) {
        throwIfAborted(signal);
        const row = sheet.rows[rIdx];
        const isHeader = rIdx === 0;

        const wrappedCells = Array.from({ length: bandCols }, (_, c) => {
          const rawCell = row[colStart + c] ?? "";
          const font = isHeader ? fonts.bold : fonts.regular;
          const maxTextW = Math.max(12, colWidths[c] - 8);
          const lines = wrapSmartPdfText(
            rawCell,
            font,
            fonts,
            fontSize,
            maxTextW,
            isHeader,
            false
          );
          return lines.slice(0, 6);
        });

        const maxLines = Math.max(1, ...wrappedCells.map((l) => l.length));
        const rowHeight = maxLines * lineH + cellPadY * 2;

        if (cursorY - rowHeight < margin + 18) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          cursorY = pageHeight - margin;
          await drawSheetHeader();
        }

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
        for (let c = 0; c < bandCols; c++) {
          const w = colWidths[c];
          page.drawRectangle({
            x: cellX,
            y: cellY,
            width: w,
            height: rowHeight,
            borderColor: rgb(0.84, 0.87, 0.92),
            borderWidth: 0.4,
          });

          const rawCell = row[colStart + c] ?? "";
          const lines = wrappedCells[c];
          const align =
            !isHeader && isNumericDisplay(rawCell)
              ? "right"
              : isRtlText(rawCell)
                ? "right"
                : "left";

          for (let lIdx = 0; lIdx < lines.length; lIdx++) {
            await drawSmartPdfText(pdfDoc, page, fonts, lines[lIdx], {
              x: cellX + 4,
              y: cursorY - cellPadY - fontSize - lIdx * lineH + 1,
              size: fontSize,
              bold: isHeader,
              color: isHeader ? rgb(1, 1, 1) : rgb(0.12, 0.16, 0.24),
              maxWidth: Math.max(10, w - 8),
              align,
            });
          }
          cellX += w;
        }

        cursorY -= rowHeight;
        if (colStart === 0) totalRowsRendered += 1;
      }
    }
  }

  const allPages = pdfDoc.getPages();
  allPages.forEach((p, idx) => {
    const footer = `Page ${idx + 1} of ${allPages.length} · PDF-Converter7`;
    p.drawText(footer, {
      x: margin,
      y: 16,
      size: 8,
      font: fonts.regular,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  throwIfAborted(signal);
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
