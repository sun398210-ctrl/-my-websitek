import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  analyzePdfDocumentTool,
  askPdfQuestion,
  bakePdfAnnotations,
  compressPdfFile,
  convertExcelToPdf,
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
  indexPdfPagesForChat,
  inspectPdfFormFields,
  loadPdfJsDocument,
  mergePdfFiles,
  organizePdfPages,
  pdfToNotesTool,
  protectPdfFile,
  reorderPdfPagesTool,
  rotatePdfFile,
  splitPdfFile,
  summarizePdfTool,
  unlockPdfFile,
} from "@/lib/pdf-engine";
import { runToolConversion } from "@/lib/pdf-engine/run-tool";

async function makeSamplePdf(
  linesPerPage: string[][],
  name = "sample.pdf"
): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (const lines of linesPerPage) {
    const page = doc.addPage([600, 800]);
    let y = 740;
    for (const line of lines) {
      page.drawText(line, { x: 50, y, size: 12, font });
      y -= 24;
    }
  }

  const bytes = await doc.save();
  return new File([bytes.slice()], name, { type: "application/pdf" });
}

async function makeAcroFormPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([600, 400]);
  const form = doc.getForm();
  const nameField = form.createTextField("FullName");
  nameField.setText("");
  nameField.addToPage(page, { x: 50, y: 300, width: 220, height: 28 });

  const agreeBox = form.createCheckBox("AgreeTerms");
  agreeBox.addToPage(page, { x: 50, y: 240, width: 20, height: 20 });

  const bytes = await doc.save();
  return new File([bytes.slice()], "form.pdf", { type: "application/pdf" });
}

describe("PDF-Converter7 Functional PDF Engine Suite", () => {
  it("merges, splits, extracts, deletes, reorders, rotates, duplicates & organizes PDFs accurately", async () => {
    const pdfA = await makeSamplePdf([["Page A1 Content"], ["Page A2 Content"]], "a.pdf");
    const pdfB = await makeSamplePdf([["Page B1 Content"]], "b.pdf");

    const merged = await mergePdfFiles([pdfA, pdfB]);
    const mergedDoc = await PDFDocument.load(await merged.primaryBlob.arrayBuffer());
    expect(mergedDoc.getPageCount()).toBe(3);

    const extracted = await extractPdfPagesTool(
      new File([await merged.primaryBlob.arrayBuffer()], "merged.pdf", {
        type: "application/pdf",
      }),
      [1, 3]
    );
    const exDoc = await PDFDocument.load(await extracted.primaryBlob.arrayBuffer());
    expect(exDoc.getPageCount()).toBe(2);

    const deleted = await deletePdfPagesTool(
      new File([await merged.primaryBlob.arrayBuffer()], "merged.pdf", {
        type: "application/pdf",
      }),
      [2]
    );
    const delDoc = await PDFDocument.load(await deleted.primaryBlob.arrayBuffer());
    expect(delDoc.getPageCount()).toBe(2);

    const reordered = await reorderPdfPagesTool(
      new File([await merged.primaryBlob.arrayBuffer()], "merged.pdf", {
        type: "application/pdf",
      }),
      [3, 1, 2]
    );
    const reDoc = await PDFDocument.load(await reordered.primaryBlob.arrayBuffer());
    expect(reDoc.getPageCount()).toBe(3);

    const duplicated = await duplicatePdfPagesTool(pdfB, [1, 1, 1]);
    const dupDoc = await PDFDocument.load(await duplicated.primaryBlob.arrayBuffer());
    expect(dupDoc.getPageCount()).toBe(3);

    const rotated = await rotatePdfFile(pdfB, { angle: 90 });
    const rotDoc = await PDFDocument.load(await rotated.primaryBlob.arrayBuffer());
    expect(rotDoc.getPage(0).getRotation().angle).toBe(90);

    const splitBurst = await splitPdfFile(pdfA, { mode: "every-page" });
    expect(splitBurst.items?.length).toBe(2);
    const zip = await JSZip.loadAsync(await splitBurst.primaryBlob.arrayBuffer());
    expect(Object.keys(zip.files)).toHaveLength(2);

    const organized = await organizePdfPages([pdfA], [
      { fileIndex: 0, pageIndex: 1, rotationDeg: 180 },
      { fileIndex: 0, pageIndex: -1, isBlank: true },
    ]);
    const orgDoc = await PDFDocument.load(await organized.primaryBlob.arrayBuffer());
    expect(orgDoc.getPageCount()).toBe(2);
  });

  it("compresses PDFs cleanly with lossless Smart Size Guard", async () => {
    const sample = await makeSamplePdf([
      ["Quarterly Financials Summary", "Revenue grew cleanly across Europe and North America."],
    ]);
    const res = await compressPdfFile(sample, "lossless");
    expect(res.primaryBlob.size).toBeGreaterThan(100);
    const outDoc = await PDFDocument.load(await res.primaryBlob.arrayBuffer());
    expect(outDoc.getPageCount()).toBe(1);
  });

  it("adds page numbers, watermarks, vector edits, and fills/flattens AcroForms", async () => {
    const sample = await makeSamplePdf([["Page 1 Body"], ["Page 2 Body"]]);
    const numbered = await addPageNumbersToPdf(sample, {
      position: "bottom-center",
      format: "page-of",
    });
    expect(numbered.primaryBlob.size).toBeGreaterThan(200);

    const watermarked = await addWatermarkToPdf(sample, {
      text: "INTERNAL DRAFT",
      opacity: 0.25,
    });
    expect(watermarked.primaryBlob.size).toBeGreaterThan(200);

    const bakedText = await bakePdfAnnotations(sample, [
      {
        id: "t1",
        type: "text",
        pageNumber: 1,
        x: 0.2,
        y: 0.2,
        text: "Approved by Legal",
        colorHex: "#0f172a",
        fontSize: 12,
      },
    ]);
    expect(bakedText.primaryBlob.size).toBeGreaterThan(200);

    const formFile = await makeAcroFormPdf();
    const fields = await inspectPdfFormFields(formFile);
    expect(fields.map((f) => f.name)).toEqual(["FullName", "AgreeTerms"]);

    const filled = await fillPdfForm(
      formFile,
      { FullName: "Jane Doe", AgreeTerms: true },
      true
    );
    const filledDoc = await PDFDocument.load(await filled.primaryBlob.arrayBuffer());
    expect(filledDoc.getForm().getFields()).toHaveLength(0);
  });

  it("encrypts with protectPdfFile and decrypts only with authorization & valid password", { timeout: 15000 }, async () => {
    const sample = await makeSamplePdf([["Confidential Merger Memo 2026"]]);
    const secret = "S3curePass!";

    const protectedRes = await protectPdfFile(sample, {
      userPassword: secret,
      allowPrinting: true,
      allowCopying: false,
    });
    expect(protectedRes.stats.some((s) => /AES-256/i.test(s.value))).toBe(true);

    const lockedFile = new File(
      [await protectedRes.primaryBlob.arrayBuffer()],
      "locked.pdf",
      { type: "application/pdf" }
    );

    // 1. Opening without password via PDF.js must throw Password error
    await expect(
      loadPdfJsDocument(await lockedFile.arrayBuffer())
    ).rejects.toThrow(/password-protected/i);

    // 2. Opening with wrong password must fail cleanly
    await expect(
      loadPdfJsDocument(await lockedFile.arrayBuffer(), { password: "WrongPassword" })
    ).rejects.toThrow(/incorrect password/i);

    // 3. Opening with right password must succeed
    const verified = await loadPdfJsDocument(await lockedFile.arrayBuffer(), {
      password: secret,
    });
    expect(verified.numPages).toBe(1);
    await verified.destroy();

    // 4. unlockPdfFile refuses without legal authorization checkbox
    await expect(
      unlockPdfFile(lockedFile, { password: secret, authorizedConfirmed: false })
    ).rejects.toThrow(/legal authorization/i);

    // 5. unlockPdfFile refuses wrong password even when checkbox is checked
    await expect(
      unlockPdfFile(lockedFile, { password: "wrong", authorizedConfirmed: true })
    ).rejects.toThrow(/incorrect password/i);

    // 6. unlockPdfFile succeeds with authorization + right password via QPDF WASM
    const unlockedRes = await unlockPdfFile(lockedFile, {
      password: secret,
      authorizedConfirmed: true,
    });
    const unlockedDoc = await PDFDocument.load(
      await unlockedRes.primaryBlob.arrayBuffer()
    );
    expect(unlockedDoc.getPageCount()).toBe(1);
  });

  it("extracts PDF text, Word, Excel tables, PowerPoint slides, AI summaries, notes & BM25 Q&A", { timeout: 15000 }, async () => {
    const reportPdf = await makeSamplePdf([
      [
        "Annual Revenue Report 2026",
        "Item          Q1          Q2",
        "Cloud Docs    1250        1840",
        "Browser OCR   940         1120",
        "Client-side security keeps sensitive records strictly inside local RAM.",
      ],
    ]);

    const txtRes = await convertPdfToText(reportPdf);
    expect(txtRes.textPreview).toContain("Annual Revenue Report 2026");

    const wordRes = await convertPdfToWord(reportPdf);
    expect(wordRes.primaryFilename.endsWith(".docx")).toBe(true);
    const docxZip = await JSZip.loadAsync(await wordRes.primaryBlob.arrayBuffer());
    expect(docxZip.file("word/document.xml")).not.toBeNull();

    const excelRes = await convertPdfToExcel(reportPdf);
    expect(excelRes.primaryFilename.endsWith(".xlsx")).toBe(true);
    const xlsxZip = await JSZip.loadAsync(await excelRes.primaryBlob.arrayBuffer());
    expect(xlsxZip.file("xl/workbook.xml")).not.toBeNull();

    const tablesRes = await extractTablesFromPdfTool(reportPdf);
    expect(tablesRes.items?.some((i) => i.name.endsWith(".json"))).toBe(true);
    expect(tablesRes.items?.some((i) => i.name.endsWith(".md"))).toBe(true);

    const pptRes = await convertPdfToPpt(reportPdf, { mode: "editable" });
    expect(pptRes.primaryFilename.endsWith(".pptx")).toBe(true);

    const analysisRes = await analyzePdfDocumentTool(reportPdf);
    expect(analysisRes.textPreview).toContain("PDF Document Analysis");

    const summaryRes = await summarizePdfTool(reportPdf, {
      mode: "bullets",
      engine: "local",
    });
    expect(summaryRes.textPreview).toContain("Document Summary");

    const notesRes = await pdfToNotesTool(reportPdf, { engine: "local" });
    expect(notesRes.textPreview).toContain("Study Notes");

    const indexed = await indexPdfPagesForChat(reportPdf);
    const qa = await askPdfQuestion(indexed.chunks, "Where does security keep records?", {
      engine: "local",
    });
    expect(qa.answer).toContain("local RAM");
  });

  it("converts Word (.docx/.txt), Excel (.xlsx/.csv), and PowerPoint (.pptx) to valid PDFs", { timeout: 15000 }, async () => {
    // 1. Real .docx built with docx package
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ children: [new TextRun("Hello Word to PDF Test")] }),
          ],
        },
      ],
    });
    const docxBuf = await Packer.toBuffer(doc);
    const docxFile = new File([new Uint8Array(docxBuf)], "resume.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const wordPdf = await convertWordToPdf(docxFile);
    const wordParsed = await PDFDocument.load(await wordPdf.primaryBlob.arrayBuffer());
    expect(wordParsed.getPageCount()).toBeGreaterThanOrEqual(1);

    // 2. Real .xlsx built with exceljs
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Sales");
    ws.addRow(["Region", "Revenue"]);
    ws.addRow(["North America", 4500]);
    const xlsxBuf = await wb.xlsx.writeBuffer();
    const xlsxFile = new File([new Uint8Array(xlsxBuf as ArrayBuffer)], "sales.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const excelPdf = await convertExcelToPdf(xlsxFile);
    const excelParsed = await PDFDocument.load(await excelPdf.primaryBlob.arrayBuffer());
    expect(excelParsed.getPageCount()).toBeGreaterThanOrEqual(1);

    // 3. Real .pptx built with pptxgenjs
    const ppt = new PptxGenJS();
    const slide = ppt.addSlide();
    slide.addText("Quarterly Slide Title", { x: 1, y: 1, fontSize: 22 });
    const pptBuf = (await ppt.write({ outputType: "uint8array" })) as Uint8Array;
    const pptFile = new File([pptBuf.slice()], "deck.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    const pptPdf = await convertPowerPointToPdf(pptFile);
    const pptParsed = await PDFDocument.load(await pptPdf.primaryBlob.arrayBuffer());
    expect(pptParsed.getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it("rejects empty (0 byte) and corrupted fake PDF files clearly", async () => {
    const emptyFile = new File([], "empty.pdf", { type: "application/pdf" });
    await expect(convertPdfToText(emptyFile)).rejects.toThrow(/empty/i);

    const fakePdf = new File(
      [new TextEncoder().encode("<html><script>alert(1)</script></html>")],
      "corrupt.pdf",
      { type: "application/pdf" }
    );
    await expect(mergePdfFiles([fakePdf, fakePdf])).rejects.toThrow(/valid PDF file/i);
    await expect(splitPdfFile(fakePdf, { mode: "every-page" })).rejects.toThrow(
      /valid PDF file|No PDF header found/i
    );
  });

  it("crops page margins losslessly via cropPdfFile and supports target KB compression", async () => {
    const sample = await makeSamplePdf([["Header Content", "Body Margin Crop Test"], ["Page Two Crop Test"]], "crop-sample.pdf");
    const cropped = await cropPdfFile(sample, {
      topPct: 10,
      rightPct: 5,
      bottomPct: 10,
      leftPct: 5,
    });
    const croppedDoc = await PDFDocument.load(await cropped.primaryBlob.arrayBuffer());
    expect(croppedDoc.getPageCount()).toBe(2);
    const box = croppedDoc.getPages()[0].getCropBox();
    expect(Math.round(box.width)).toBe(540);
    expect(Math.round(box.height)).toBe(640);

    const compressed = await compressPdfFile(sample, {
      level: "target",
      targetMaxKb: 200,
    });
    expect(compressed.primaryBlob.size).toBeLessThanOrEqual(200 * 1024);
  });

  it("dispatches tools cleanly via code-split runToolConversion and batch compresses multiple PDFs into a ZIP", async () => {
    const f1 = await makeSamplePdf([["Invoice 101 | Amount $120"]], "inv1.pdf");
    const f2 = await makeSamplePdf([["Invoice 102 | Amount $240"]], "inv2.pdf");

    const mergedViaRouter = await runToolConversion("merge-pdf", [f1, f2]);
    const mergedDoc = await PDFDocument.load(await mergedViaRouter.primaryBlob.arrayBuffer());
    expect(mergedDoc.getPageCount()).toBe(2);

    const textViaRouter = await runToolConversion("pdf-to-text", [f1]);
    expect(await textViaRouter.primaryBlob.text()).toContain("Invoice 101");

    const cropViaRouter = await runToolConversion("crop-pdf", [f1], {
      cropPdf: { topPct: 5, rightPct: 5, bottomPct: 5, leftPct: 5 },
    });
    expect(cropViaRouter.primaryBlob.size).toBeGreaterThan(200);

    const batchZip = await runToolConversion("batch-compress-pdf", [f1, f2], {
      compressPdf: { level: "lossless" },
    });
    expect(batchZip.primaryFilename).toMatch(/\.zip$/i);
    const zip = await JSZip.loadAsync(await batchZip.primaryBlob.arrayBuffer());
    const entryNames = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
    expect(entryNames).toHaveLength(2);
  });

  it("fails loudly on corrupted Office and non-PDF inputs without fake conversions", async () => {
    const garbageDocx = new File([new Uint8Array([1, 2, 3, 4])], "bad.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    await expect(convertWordToPdf(garbageDocx)).rejects.toThrow();

    const garbageXlsx = new File([new Uint8Array([9, 8, 7, 6])], "bad.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    await expect(convertExcelToPdf(garbageXlsx)).rejects.toThrow();

    const garbagePptx = new File([new Uint8Array([5, 5, 5, 5])], "bad.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    await expect(convertPowerPointToPdf(garbagePptx)).rejects.toThrow();
  });
});
