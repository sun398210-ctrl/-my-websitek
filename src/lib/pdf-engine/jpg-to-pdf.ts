import { PDFDocument } from "pdf-lib";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface JpgToPdfOptions {
  pageSize?: "fit" | "a4" | "letter";
  margin?: "none" | "small" | "medium";
}

const PAGE_DIMENSIONS = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

const MARGINS = {
  none: 0,
  small: 24,
  medium: 48,
};

async function normalizeImageToJpegBytes(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Could not create canvas context for image processing.");
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image conversion failed."))),
      "image/jpeg",
      0.92
    );
  });
  canvas.width = 0;
  canvas.height = 0;
  return new Uint8Array(await blob.arrayBuffer());
}

export async function convertJpgToPdf(
  files: File[],
  options: JpgToPdfOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please add at least one image file.");
  }

  const pageSize = options.pageSize ?? "a4";
  const marginPt = MARGINS[options.margin ?? "small"];

  onProgress?.(8, "Creating PDF document...");
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator("PDFMaster");
  pdfDoc.setProducer("PDFMaster Browser Converter");

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const pct = 12 + Math.round(((i + 1) / files.length) * 76);
    onProgress?.(pct, `Embedding image ${i + 1} of ${files.length}...`);

    const lower = file.name.toLowerCase();
    const mime = file.type.toLowerCase();
    const rawBytes = new Uint8Array(await file.arrayBuffer());

    let embeddedImage;
    try {
      if (mime === "image/png" || lower.endsWith(".png")) {
        embeddedImage = await pdfDoc.embedPng(rawBytes);
      } else if (
        mime === "image/jpeg" ||
        mime === "image/jpg" ||
        lower.endsWith(".jpg") ||
        lower.endsWith(".jpeg")
      ) {
        embeddedImage = await pdfDoc.embedJpg(rawBytes);
      } else {
        const normalized = await normalizeImageToJpegBytes(file);
        embeddedImage = await pdfDoc.embedJpg(normalized);
      }
    } catch {
      // Fallback via browser canvas if image has non-standard JPEG/PNG header
      const normalized = await normalizeImageToJpegBytes(file);
      embeddedImage = await pdfDoc.embedJpg(normalized);
    }

    const imgW = embeddedImage.width;
    const imgH = embeddedImage.height;

    if (pageSize === "fit") {
      const page = pdfDoc.addPage([imgW + marginPt * 2, imgH + marginPt * 2]);
      page.drawImage(embeddedImage, {
        x: marginPt,
        y: marginPt,
        width: imgW,
        height: imgH,
      });
    } else {
      const baseDim = PAGE_DIMENSIONS[pageSize];
      const isLandscape = imgW > imgH * 1.15;
      const targetW = isLandscape ? baseDim.height : baseDim.width;
      const targetH = isLandscape ? baseDim.width : baseDim.height;

      const page = pdfDoc.addPage([targetW, targetH]);
      const availW = Math.max(40, targetW - marginPt * 2);
      const availH = Math.max(40, targetH - marginPt * 2);
      const ratio = Math.min(availW / imgW, availH / imgH);

      const drawW = imgW * ratio;
      const drawH = imgH * ratio;
      const x = (targetW - drawW) / 2;
      const y = (targetH - drawH) / 2;

      page.drawImage(embeddedImage, { x, y, width: drawW, height: drawH });
    }
  }

  onProgress?.(94, "Saving PDF...");
  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([pdfBytes.slice()], { type: "application/pdf" });
  const baseName =
    files.length === 1 ? stripExtension(files[0].name) : "images-combined";
  const filename = `${baseName}.pdf`;

  onProgress?.(100, "PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: filename,
    summary: `Combined ${files.length} image${files.length === 1 ? "" : "s"} into a ${files.length}-page PDF.`,
    stats: [
      { label: "Images", value: String(files.length) },
      { label: "Page Size", value: pageSize.toUpperCase() },
      { label: "PDF Size", value: formatBytes(blob.size) },
    ],
  };
}
