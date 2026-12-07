import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export type CompressionLevel = "recommended" | "extreme" | "lossless";

function canvasToJpegBytes(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error("Failed to encode compressed page."));
          return;
        }
        resolve(new Uint8Array(await blob.arrayBuffer()));
      },
      "image/jpeg",
      quality
    );
  });
}

async function runLosslessRepack(buffer: ArrayBuffer): Promise<Uint8Array> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setProducer("PDFMaster");
  doc.setCreator("PDFMaster");
  return doc.save({ useObjectStreams: true, addDefaultPage: false });
}

export async function compressPdfFile(
  file: File,
  level: CompressionLevel = "recommended",
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(10, "Analyzing PDF structure...");
  const originalBuffer = await file.arrayBuffer();
  const originalSize = file.size;
  const baseName = stripExtension(file.name);

  onProgress?.(22, "Running lossless object compaction...");
  const losslessBytes = await runLosslessRepack(originalBuffer);

  let bestBytes: Uint8Array = losslessBytes;
  let methodUsed = "Lossless object compaction";

  const srcDocMeta = await PDFDocument.load(originalBuffer, {
    ignoreEncryption: true,
  });
  const pageCount = srcDocMeta.getPageCount();

  if (level !== "lossless") {
    const scale = level === "extreme" ? 1.0 : 1.35;
    const quality = level === "extreme" ? 0.5 : 0.72;

    onProgress?.(30, "Loading pages for smart image optimization...");
    const pdf = await loadPdfJsDocument(originalBuffer);
    const rebuiltPdf = await PDFDocument.create();
    rebuiltPdf.setProducer("PDFMaster Compressor");

    for (let p = 1; p <= pdf.numPages; p++) {
      const pct = 32 + Math.round((p / pdf.numPages) * 56);
      onProgress?.(pct, `Optimizing page ${p} of ${pdf.numPages}...`);

      const page = await pdf.getPage(p);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport: renderViewport,
        background: "rgb(255,255,255)",
      }).promise;

      const jpgBytes = await canvasToJpegBytes(canvas, quality);
      const embedded = await rebuiltPdf.embedJpg(jpgBytes);
      const outPage = rebuiltPdf.addPage([
        baseViewport.width,
        baseViewport.height,
      ]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });

      canvas.width = 0;
      canvas.height = 0;
    }

    await pdf.destroy();

    onProgress?.(92, "Comparing compressed size...");
    const rasterBytes = await rebuiltPdf.save({ useObjectStreams: true });

    // Pick whichever representation is smaller so tiny vector PDFs never bloat.
    if (rasterBytes.byteLength < bestBytes.byteLength) {
      bestBytes = rasterBytes;
      methodUsed =
        level === "extreme"
          ? "Maximum visual compression"
          : "Balanced smart compression";
    }
  }

  // Never output a file larger than the original if original was already smaller.
  let finalBlob: Blob;
  if (bestBytes.byteLength < originalSize) {
    finalBlob = new Blob([bestBytes.slice()], { type: "application/pdf" });
  } else {
    finalBlob = new Blob([originalBuffer.slice(0)], { type: "application/pdf" });
    methodUsed = "Already optimal (kept smallest valid PDF)";
  }

  const savedBytes = Math.max(0, originalSize - finalBlob.size);
  const savedPct =
    originalSize > 0 ? Math.round((savedBytes / originalSize) * 100) : 0;

  onProgress?.(100, "Compression complete");

  return {
    primaryBlob: finalBlob,
    primaryFilename: `${baseName}-compressed.pdf`,
    summary:
      savedPct > 0
        ? `Reduced file size by ${savedPct}% (${formatBytes(originalSize)} → ${formatBytes(finalBlob.size)}) using ${methodUsed.toLowerCase()}.`
        : `This PDF is already tightly optimized (${formatBytes(finalBlob.size)}). Kept clean smallest valid file.`,
    stats: [
      { label: "Original Size", value: formatBytes(originalSize) },
      { label: "Compressed Size", value: formatBytes(finalBlob.size) },
      { label: "Saved", value: `${savedPct}% (${pageCount} pages)` },
    ],
  };
}
