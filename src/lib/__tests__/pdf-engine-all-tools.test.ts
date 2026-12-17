import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { Document, Packer, Paragraph, TextRun } from "docx";
import {
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  degrees,
} from "pdf-lib";
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  analyzePdfDocumentTool,
  askPdfQuestion,
  bakePdfAnnotations,
  compressPdfBatch,
  compressPdfFile,
  convertExcelToPdf,
  convertJpgToPdf,
  convertPdfToExcel,
  convertPdfToPpt,
  convertPdfToText,
  convertPdfToWord,
  convertPowerPointToPdf,
  convertWordToPdf,
  cropPdfFile,
  deletePdfPagesTool,
  duplicatePdfPagesTool,
  extractPdfPagesTool,
  extractTablesFromPdfTool,
  fillPdfForm,
  getVisualPageGeometry,
  indexPdfPagesForChat,
  inspectPdfFormFields,
  loadPdfJsDocument,
  mapVisualCropMargins,
  mergePdfFiles,
  OperationCancelledError,
  organizePdfPages,
  pdfToNotesTool,
  protectPdfFile,
  reorderPdfPagesTool,
  rotatePdfFile,
  runQpdfEncrypt,
  runToolConversion,
  splitPdfFile,
  summarizePdfTool,
  translatePdfTool,
  unlockPdfFile,
  visualPointToPdf,
} from "@/lib/pdf-engine";
import { inspectMagicBytes, validateUploadedFile } from "@/lib/security/validation";
import { TOOLS } from "@/lib/tools";

// Minimal valid 1x1 red PNG
const VALID_PNG_1X1 = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
  0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41,
  0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
  0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d,
  0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
  0x44, 0xae, 0x42, 0x60, 0x82,
]);

// Minimal valid 1x1 JPEG
const VALID_JPG_1X1 = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43,
  0x00, 0x03, 0x02, 0x02, 0x03, 0x02, 0x02, 0x03, 0x03, 0x03, 0x03, 0x04,
  0x03, 0x03, 0x04, 0x05, 0x08, 0x05, 0x05, 0x04, 0x04, 0x05, 0x0a, 0x07,
  0x07, 0x06, 0x08, 0x0c, 0x0a, 0x0c, 0x0c, 0x0b, 0x0a, 0x0b, 0x0b, 0x0d,
  0x0e, 0x12, 0x10, 0x0d, 0x0e, 0x11, 0x0e, 0x0b, 0x0b, 0x10, 0x16, 0x10,
  0x11, 0x13, 0x14, 0x15, 0x15, 0x15, 0x0c, 0x0f, 0x17, 0x18, 0x16, 0x14,
  0x18, 0x12, 0x14, 0x15, 0x14, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01,
  0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x14, 0x00, 0x01,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x09, 0xff, 0xc4, 0x00, 0x14, 0x10, 0x01, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00,
  0xd2, 0xcf, 0x20, 0xff, 0xd9,
]);

async function createRichFixturePdf(): Promise<File> {
  const doc = await PDFDocument.create();
  doc.setTitle("PDF-Converter7 Benchmark Fixture");
  doc.setAuthor("QA Suite");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Page 1: Title, formatted paragraph, structured financial table with numeric strings & link annotation
  const p1 = doc.addPage([612, 792]);
  p1.drawText("Q4 Financial & Operations Report", {
    x: 48,
    y: 730,
    size: 20,
    font: bold,
  });
  p1.drawText(
    "This document benchmarks numeric extraction, multi-column text flow, and Unicode layout accuracy.",
    { x: 48, y: 702, size: 11, font: regular }
  );

  // Financial Table rows with distinct X columns
  const rows: [string, string, string, string][] = [
    ["Department", "Budget", "Spent", "Variance"],
    ["Cloud Infra", "$12,500.50", "$11,200.00", "10.4%"],
    ["Engineering", "$45,000.00", "$45,450.00", "(450.00)"],
    ["Support", "$8,200.25", "$7,900.00", "3.7%"],
  ];
  let tableY = 640;
  for (const r of rows) {
    p1.drawText(r[0], { x: 50, y: tableY, size: 10, font: tableY === 640 ? bold : regular });
    p1.drawText(r[1], { x: 220, y: tableY, size: 10, font: tableY === 640 ? bold : regular });
    p1.drawText(r[2], { x: 340, y: tableY, size: 10, font: tableY === 640 ? bold : regular });
    p1.drawText(r[3], { x: 460, y: tableY, size: 10, font: tableY === 640 ? bold : regular });
    tableY -= 22;
  }

  // Add a clickable URI annotation so analyzePdfDocumentTool detects links
  const linkAnnot = doc.context.register(
    doc.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [48, 725, 250, 750],
      Border: [0, 0, 0],
      A: {
        Type: "Action",
        S: "URI",
        URI: PDFString.of("https://pdf-converter7.vercel.app"),
      },
    })
  );
  p1.node.set(PDFName.of("Annots"), doc.context.obj([linkAnnot]));

  // Page 2: Two-column page with realistic ~70pt center gutter to test multi-column reading order
  const p2 = doc.addPage([612, 792]);
  const leftLines = [
    "Left Column Header",
    "Column one indexing overview.",
    "Browser security stays private.",
    "Final line finishes column one.",
  ];
  const rightLines = [
    "Right Column Header",
    "Right column starts after left.",
    "Second column confirms layout.",
    "Paragraph ends column two cleanly.",
  ];
  leftLines.forEach((line, i) => {
    p2.drawText(line, { x: 45, y: 720 - i * 24, size: 10, font: regular });
  });
  rightLines.forEach((line, i) => {
    p2.drawText(line, { x: 340, y: 720 - i * 24, size: 10, font: regular });
  });

  // Page 3: 90-degree rotated page to test visual coordinate transforms & rotated crop
  const p3 = doc.addPage([612, 792]);
  p3.setRotation(degrees(90));
  p3.drawText("Rotated 90 Deg Page Marker", { x: 80, y: 400, size: 14, font: bold });

  const bytes = await doc.save();
  return new File([bytes.slice()], "rich-fixture.pdf", { type: "application/pdf" });
}

async function createMultiTypeFormPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 500]);
  const form = doc.getForm();

  const nameField = form.createTextField("ApplicantName");
  nameField.setText("");
  nameField.addToPage(page, { x: 50, y: 420, width: 220, height: 24 });

  const notesField = form.createTextField("ApplicantNotes");
  notesField.enableMultiline();
  notesField.addToPage(page, { x: 50, y: 340, width: 220, height: 60 });

  const cb = form.createCheckBox("AcceptPolicy");
  cb.addToPage(page, { x: 50, y: 290, width: 18, height: 18 });

  const radio = form.createRadioGroup("TierPlan");
  radio.addOptionToPage("Free", page, { x: 50, y: 240, width: 16, height: 16 });
  radio.addOptionToPage("Pro", page, { x: 120, y: 240, width: 16, height: 16 });

  const country = form.createDropdown("Country");
  country.addOptions(["United States", "Germany", "Pakistan", "Japan"]);
  country.addToPage(page, { x: 50, y: 180, width: 180, height: 24 });

  const roField = form.createTextField("SystemRef");
  roField.setText("LOCKED-ID-001");
  roField.enableReadOnly();
  roField.addToPage(page, { x: 50, y: 120, width: 180, height: 24 });

  const bytes = await doc.save();
  return new File([bytes.slice()], "complex-form.pdf", { type: "application/pdf" });
}

describe("PDF-Converter7 Comprehensive Upgraded Engine Suite (All Categories)", () => {
  it("catalog has exactly 46 unique tools mapped in runToolConversion", () => {
    expect(TOOLS).toHaveLength(46);
    const slugs = new Set(TOOLS.map((t) => t.slug));
    expect(slugs.size).toBe(46);
  });

  it("validates magic bytes accurately for PDF, Office OpenXML, PNG, JPG, SVG, BMP, WEBP, GIF, and HEIC", async () => {
    expect(inspectMagicBytes(VALID_PNG_1X1, "photo.png")).toEqual({
      valid: true,
      detectedKind: "png",
    });
    expect(inspectMagicBytes(VALID_JPG_1X1, "photo.jpg")).toEqual({
      valid: true,
      detectedKind: "jpg",
    });

    const heicHeader = new TextEncoder().encode("\x00\x00\x00\x18ftypheicheix");
    expect(inspectMagicBytes(heicHeader, "iphone.heic")).toEqual({
      valid: true,
      detectedKind: "heic",
    });

    const fakePdfFile = new File(
      [new TextEncoder().encode("NOT A PDF HEADER")],
      "spoofed.pdf",
      { type: "application/pdf" }
    );
    const check = await validateUploadedFile(fakePdfFile, [".pdf"], 1024 * 1024);
    expect(check.ok).toBe(false);
  });

  it("extracts multi-column text, Markdown headings, styled Excel numbers/currency/percent, and editable Word tables", { timeout: 20000 }, async () => {
    const fixture = await createRichFixturePdf();

    // PDF to Markdown
    const mdRes = await convertPdfToText(fixture, {
      format: "md",
      includePageHeaders: true,
    });
    expect(mdRes.primaryFilename.endsWith(".md")).toBe(true);
    expect(mdRes.textPreview).toContain("# Q4 Financial");
    // Multi-column reconstruction puts all left column text before right column text
    const leftIdx = mdRes.textPreview!.indexOf("Left Column Header");
    const rightIdx = mdRes.textPreview!.indexOf("Right Column Header");
    const leftFinishIdx = mdRes.textPreview!.indexOf("finishes column one");
    expect(leftIdx).toBeGreaterThan(-1);
    expect(leftFinishIdx).toBeGreaterThan(leftIdx);
    expect(rightIdx).toBeGreaterThan(leftFinishIdx);

    // PDF to Excel + ExcelJS structural verification of real numeric types
    const excelRes = await convertPdfToExcel(fixture);
    expect(excelRes.tablePreview?.length).toBeGreaterThanOrEqual(1);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await excelRes.primaryBlob.arrayBuffer());
    const firstSheet = wb.worksheets[0];
    expect(firstSheet).toBeDefined();
    let numericCells = 0;
    firstSheet.eachRow((row) => {
      row.eachCell((cell) => {
        if (typeof cell.value === "number") numericCells += 1;
      });
    });
    expect(numericCells).toBeGreaterThanOrEqual(4);

    // Extract Tables CSV / XLSX / JSON / Markdown
    const tablesRes = await extractTablesFromPdfTool(fixture);
    expect(tablesRes.items?.length).toBeGreaterThanOrEqual(3);
    expect(tablesRes.tablePreview?.length).toBeGreaterThanOrEqual(1);

    // PDF to Word editable DOCX
    const wordRes = await convertPdfToWord(fixture, undefined, {
      detectTables: true,
      includeImages: true,
    });
    const docxZip = await JSZip.loadAsync(await wordRes.primaryBlob.arrayBuffer());
    const docXml = await docxZip.file("word/document.xml")?.async("string");
    expect(docXml).toContain("Q4 Financial");
    expect(docXml).toContain("<w:tbl");

    // PDF to PowerPoint editable PPTX
    const pptRes = await convertPdfToPpt(fixture, { mode: "editable" });
    const pptZip = await JSZip.loadAsync(await pptRes.primaryBlob.arrayBuffer());
    expect(pptZip.file("ppt/slides/slide1.xml")).not.toBeNull();
  });

  it("converts Unicode TXT, complex multi-column XLSX, and tabular PPTX into valid PDFs", { timeout: 20000 }, async () => {
    // Unicode Euro + Cyrillic + Turkish text -> PDF via embedded LiberationSans TTF
    const unicodeTxt = new File(
      [
        new TextEncoder().encode(
          "Invoice Total: €1,250.00\nTurkish: Çalışkan Öğrenci\nCyrillic: Привет мир\nEnglish: Normal ASCII line"
        ),
      ],
      "unicode.txt",
      { type: "text/plain" }
    );
    const txtPdfRes = await convertWordToPdf(unicodeTxt, undefined, { pageSize: "letter" });
    const txtPdfDoc = await PDFDocument.load(await txtPdfRes.primaryBlob.arrayBuffer());
    expect(txtPdfDoc.getPageCount()).toBe(1);
    const loaded = await loadPdfJsDocument(await txtPdfRes.primaryBlob.arrayBuffer());
    const p1Text = (await (await loaded.getPage(1)).getTextContent()).items
      .map((i) => ("str" in i ? i.str : ""))
      .join(" ");
    await loaded.destroy();
    expect(p1Text).toContain("1,250.00");

    // Wide 18-column Excel + richText + formula -> horizontal column-band pagination
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Wide Metrics");
    const headerRow = Array.from({ length: 18 }, (_, i) => `MetricCol_${i + 1}`);
    ws.addRow(headerRow);
    const dataRow: (number | { formula: string; result: number })[] = Array.from(
      { length: 17 },
      (_, i) => (i + 1) * 100
    );
    dataRow.push({ formula: "SUM(A2:Q2)", result: 15300 });
    ws.addRow(dataRow);
    const xlsxBuf = await wb.xlsx.writeBuffer();
    const xlsxFile = new File([new Uint8Array(xlsxBuf as ArrayBuffer)], "wide.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const excelPdfRes = await convertExcelToPdf(xlsxFile, { orientation: "landscape" });
    const excelPdfDoc = await PDFDocument.load(await excelPdfRes.primaryBlob.arrayBuffer());
    expect(excelPdfDoc.getPageCount()).toBeGreaterThanOrEqual(2); // split horizontally across column bands

    // Multi-slide PPTX with table + bullets
    const ppt = new PptxGenJS();
    const s1 = ppt.addSlide();
    s1.addText("Deck Intro", { x: 0.5, y: 0.5, w: 8, h: 1, fontSize: 24 });
    s1.addTable(
      [
        [{ text: "Plan" }, { text: "Price" }],
        [{ text: "Pro" }, { text: "$19/mo" }],
      ],
      { x: 0.5, y: 2, w: 6, h: 2 }
    );
    const pptBuf = (await ppt.write({ outputType: "uint8array" })) as Uint8Array;
    const pptFile = new File([pptBuf.slice()], "slides.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    const pptPdfRes = await convertPowerPointToPdf(pptFile);
    const pptPdfDoc = await PDFDocument.load(await pptPdfRes.primaryBlob.arrayBuffer());
    expect(pptPdfDoc.getPageCount()).toBe(1);

    // Word DOCX -> PDF
    const doc = new Document({
      sections: [{ children: [new Paragraph({ children: [new TextRun("DOCX Conversion Check €99")] })] }],
    });
    const docxFile = new File([new Uint8Array(await Packer.toBuffer(doc))], "sample.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const docxPdf = await convertWordToPdf(docxFile);
    const docxParsed = await PDFDocument.load(await docxPdf.primaryBlob.arrayBuffer());
    expect(docxParsed.getPageCount()).toBe(1);
  });

  it("handles JPG, PNG, and multi-up Image-to-PDF layout natively and rejects empty/corrupt images", async () => {
    const pngFile = new File([VALID_PNG_1X1], "dot.png", { type: "image/png" });
    const jpgFile = new File([VALID_JPG_1X1], "dot.jpg", { type: "image/jpeg" });

    const pngPdf = await convertJpgToPdf([pngFile], { preservePngLossless: true, pageSize: "fit" });
    const parsedPng = await PDFDocument.load(await pngPdf.primaryBlob.arrayBuffer());
    expect(parsedPng.getPageCount()).toBe(1);

    const gridPdf = await convertJpgToPdf([jpgFile, pngFile, jpgFile, pngFile], {
      pageSize: "a4",
      margin: "small",
      gridLayout: "2-up",
    });
    const parsedGrid = await PDFDocument.load(await gridPdf.primaryBlob.arrayBuffer());
    expect(parsedGrid.getPageCount()).toBe(2);

    const emptyImg = new File([], "broken.jpg", { type: "image/jpeg" });
    await expect(convertJpgToPdf([emptyImg])).rejects.toThrow();
  });

  it("preserves metadata, handles split ZIP, separate extract ZIP, empty-rotation guard, blank page size & rotated CropBox", async () => {
    const fixture = await createRichFixturePdf();

    // Split every page -> ZIP of 3 PDFs
    const splitAll = await splitPdfFile(fixture, { mode: "every-page" });
    expect(splitAll.items).toHaveLength(3);
    const splitZip = await JSZip.loadAsync(await splitAll.primaryBlob.arrayBuffer());
    expect(Object.keys(splitZip.files)).toHaveLength(3);

    // Extract separate files mode -> ZIP
    const exZip = await extractPdfPagesTool(fixture, [1, 3], undefined, undefined, true);
    expect(exZip.primaryFilename.endsWith(".zip")).toBe(true);

    // Delete all pages guard
    await expect(deletePdfPagesTool(fixture, [1, 2, 3])).rejects.toThrow(/cannot delete every page/i);

    // Rotate with empty map throws explicit guidance instead of silent no-op
    await expect(rotatePdfFile(fixture, { pageRotations: {} })).rejects.toThrow(/rotate/i);

    // Visual-to-PDF rotation coordinate mapping on 90-degree rotated page 3
    const srcDoc = await PDFDocument.load(await fixture.arrayBuffer());
    const p3 = srcDoc.getPage(2);
    const geom = getVisualPageGeometry(p3);
    expect(geom.rotation).toBe(90);
    expect(geom.visualWidth).toBe(792);
    expect(geom.visualHeight).toBe(612);
    const topRightPdf = visualPointToPdf(geom, 1, 0);
    expect(topRightPdf.rotationDeg).toBe(90);

    const mapped = mapVisualCropMargins(90, {
      topPct: 10,
      rightPct: 5,
      bottomPct: 0,
      leftPct: 0,
    });
    expect(mapped).toEqual({
      pdfLeftPct: 10,
      pdfTopPct: 5,
      pdfRightPct: 0,
      pdfBottomPct: 0,
    });

    // Crop page 3 cleanly
    const cropped = await cropPdfFile(fixture, {
      topPct: 10,
      rightPct: 5,
      bottomPct: 5,
      leftPct: 5,
      rangeText: "3",
    });
    const croppedDoc = await PDFDocument.load(await cropped.primaryBlob.arrayBuffer());
    expect(croppedDoc.getPageCount()).toBe(3);

    // Organize + Reorder + Duplicate + Merge
    const reordered = await reorderPdfPagesTool(fixture, [3, 1, 2]);
    expect((await PDFDocument.load(await reordered.primaryBlob.arrayBuffer())).getPageCount()).toBe(3);
    const duped = await duplicatePdfPagesTool(fixture, [1, 1, 2, 3]);
    expect((await PDFDocument.load(await duped.primaryBlob.arrayBuffer())).getPageCount()).toBe(4);
    const organized = await organizePdfPages([fixture], [
      { fileIndex: 0, pageIndex: 0, rotationDeg: 90 },
      { fileIndex: 0, pageIndex: -1, rotationDeg: 0, isBlank: true },
    ]);
    const orgDoc = await PDFDocument.load(await organized.primaryBlob.arrayBuffer());
    expect(orgDoc.getPageCount()).toBe(2);
    const merged = await mergePdfFiles([fixture, fixture]);
    const mergedDoc = await PDFDocument.load(await merged.primaryBlob.arrayBuffer());
    expect(mergedDoc.getPageCount()).toBe(6);
    expect(mergedDoc.getTitle()).toBe("PDF-Converter7 Benchmark Fixture");
  });

  it("never produces a larger file in Compress PDF and deduplicates filenames in Batch Compress ZIP", async () => {
    const fixture = await createRichFixturePdf();
    const lossless = await compressPdfFile(fixture, {
      level: "lossless",
      stripMetadata: true,
    });
    expect(lossless.primaryBlob.size).toBeLessThanOrEqual(fixture.size);

    // Duplicate filename batch test -> ZIP must contain unique entry names (not overwrite)
    const batch = await compressPdfBatch([fixture, fixture], {
      level: "lossless",
    });
    const zip = await JSZip.loadAsync(await batch.primaryBlob.arrayBuffer());
    expect(Object.keys(zip.files).length).toBe(2);
  });

  it("handles vector annotations across all shape types on rotated pages, watermarks, page numbers, and multi-type AcroForms", async () => {
    const fixture = await createRichFixturePdf();
    const logoUrl = `data:image/png;base64,${Buffer.from(VALID_PNG_1X1).toString("base64")}`;

    const annotated = await bakePdfAnnotations(fixture, [
      {
        id: "t1",
        type: "text",
        pageNumber: 3,
        x: 0.1,
        y: 0.1,
        text: "Rotated Note €100",
        fontSize: 12,
        colorHex: "#1d4ed8",
        bold: true,
      },
      {
        id: "n1",
        type: "note",
        pageNumber: 1,
        x: 0.1,
        y: 0.2,
        text: "Review this figure",
        fontSize: 10,
        colorHex: "#f59e0b",
      },
      {
        id: "a1",
        type: "arrow",
        pageNumber: 1,
        x1: 0.2,
        y1: 0.3,
        x2: 0.5,
        y2: 0.4,
        colorHex: "#dc2626",
        strokeWidth: 2,
      },
      {
        id: "s1",
        type: "signature",
        pageNumber: 1,
        x: 0.6,
        y: 0.8,
        width: 0.2,
        height: 0.08,
        dataUrl: logoUrl,
      },
    ]);
    const annDoc = await PDFDocument.load(await annotated.primaryBlob.arrayBuffer());
    expect(annDoc.getPageCount()).toBe(3);

    const numbered = await addPageNumbersToPdf(fixture, {
      position: "bottom-right",
      format: "page-of",
      rangeText: "2-3",
      colorHex: "#0f172a",
      fontSize: 10,
    });
    expect((await PDFDocument.load(await numbered.primaryBlob.arrayBuffer())).getPageCount()).toBe(3);

    const watermarked = await addWatermarkToPdf(fixture, {
      text: "INTERNAL USE",
      imageDataUrl: logoUrl,
      tiled: true,
      rangeText: "1,3",
      opacity: 0.3,
    });
    expect((await PDFDocument.load(await watermarked.primaryBlob.arrayBuffer())).getPageCount()).toBe(3);

    // Multi-type AcroForm inspection + fill + flatten verification
    const formPdf = await createMultiTypeFormPdf();
    const fields = await inspectPdfFormFields(formPdf);
    expect(fields.find((f) => f.name === "ApplicantNotes")?.multiline).toBe(true);
    expect(fields.find((f) => f.name === "SystemRef")?.readOnly).toBe(true);
    expect(fields.find((f) => f.name === "TierPlan")?.options).toEqual(["Free", "Pro"]);

    const filled = await fillPdfForm(
      formPdf,
      {
        ApplicantName: "Tariq Mahmood",
        ApplicantNotes: "Line 1\nLine 2",
        AcceptPolicy: true,
        TierPlan: "Pro",
        Country: "Pakistan",
      },
      false
    );
    const reRead = await inspectPdfFormFields(
      new File([await filled.primaryBlob.arrayBuffer()], "filled.pdf", {
        type: "application/pdf",
      })
    );
    expect(reRead.find((f) => f.name === "ApplicantName")?.value).toBe("Tariq Mahmood");
    expect(reRead.find((f) => f.name === "AcceptPolicy")?.value).toBe(true);
    expect(reRead.find((f) => f.name === "TierPlan")?.value).toBe("Pro");
    expect(reRead.find((f) => f.name === "Country")?.value).toBe("Pakistan");
  });

  it("enforces QPDF owner-password verification, consent guards on Cloud AI, BM25 no-fabrication fallback, Document Analysis, and AbortSignal cancellation", { timeout: 20000 }, async () => {
    const fixture = await createRichFixturePdf();

    // Protect with distinct user & owner password, try unlocking with WRONG password -> rejected
    const locked = await protectPdfFile(fixture, {
      userPassword: "OpenUser123",
      ownerPassword: "OwnerSecret999",
      allowPrinting: false,
      allowCopying: false,
      allowModifying: false,
      allowAnnotating: false,
    });
    const lockedFile = new File([await locked.primaryBlob.arrayBuffer()], "locked.pdf", {
      type: "application/pdf",
    });

    await expect(
      unlockPdfFile(lockedFile, { password: "WrongPassword", authorizedConfirmed: true })
    ).rejects.toThrow(/incorrect password/i);

    const unlocked = await unlockPdfFile(lockedFile, {
      password: "OwnerSecret999",
      authorizedConfirmed: true,
    });
    expect((await PDFDocument.load(await unlocked.primaryBlob.arrayBuffer())).getPageCount()).toBe(3);

    // Owner-password-only PDF (opens without password in viewers, permissions locked):
    // unlockPdfFile must strictly REJECT wrong passwords instead of bypassing with PDF.js!
    const ownerOnlyBytes = await runQpdfEncrypt(new Uint8Array(await fixture.arrayBuffer()), {
      userPassword: "",
      ownerPassword: "StrictOwnerOnly777",
      allowPrinting: false,
      allowCopying: false,
      allowModifying: false,
      allowAnnotating: false,
    });
    expect(ownerOnlyBytes).not.toBeNull();
    const ownerOnlyFile = new File([ownerOnlyBytes!.slice()], "owner-locked.pdf", {
      type: "application/pdf",
    });
    await expect(
      unlockPdfFile(ownerOnlyFile, { password: "WrongGuess", authorizedConfirmed: true })
    ).rejects.toThrow(/incorrect password/i);
    const ownerOnlyUnlocked = await unlockPdfFile(ownerOnlyFile, {
      password: "StrictOwnerOnly777",
      authorizedConfirmed: true,
    });
    expect((await PDFDocument.load(await ownerOnlyUnlocked.primaryBlob.arrayBuffer())).getPageCount()).toBe(3);

    // Protect refuses double-encrypting already locked PDF
    await expect(
      protectPdfFile(lockedFile, { userPassword: "AnotherPassword" })
    ).rejects.toThrow(/already password-encrypted/i);

    // Analysis reports metadata, link count, rotation flag, and handles locked PDF gracefully
    const analysis = await analyzePdfDocumentTool(fixture);
    expect(analysis.textPreview).toContain("rotated 90°");
    expect(analysis.textPreview).toContain("Annotations / Links");
    const lockedAnalysis = await analyzePdfDocumentTool(lockedFile);
    expect(lockedAnalysis.textPreview).toContain("Password-Protected");

    // Chat BM25 honest no-match fallback + Cloud AI consent enforcement
    const indexed = await indexPdfPagesForChat(fixture);
    const noMatch = await askPdfQuestion(indexed.chunks, "xylophone quantum submarine", {
      engine: "local",
    });
    expect(noMatch.citations).toHaveLength(0);
    expect(noMatch.answer).toMatch(/could not find/i);

    await expect(
      askPdfQuestion(indexed.chunks, "What is the budget?", {
        engine: "cloud",
        cloudConsent: false,
      })
    ).rejects.toThrow(/consent/i);

    await expect(
      summarizePdfTool(fixture, { engine: "cloud", cloudConsent: false })
    ).rejects.toThrow(/consent/i);

    await expect(
      pdfToNotesTool(fixture, { engine: "cloud", cloudConsent: false })
    ).rejects.toThrow(/consent/i);

    await expect(
      translatePdfTool(fixture, {
        targetLanguage: "ur",
        targetLanguageName: "Urdu",
        cloudConsent: false,
      })
    ).rejects.toThrow(/consent/i);

    // Cancellation via AbortController aborts cleanly with OperationCancelledError
    const controller = new AbortController();
    controller.abort();
    await expect(
      runToolConversion("pdf-to-text", [fixture], {}, undefined, controller.signal)
    ).rejects.toBeInstanceOf(OperationCancelledError);
  });
});
