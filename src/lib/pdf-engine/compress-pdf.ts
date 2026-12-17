import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  decodePDFRawStream,
} from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  bundleItemsToZip,
  canvasToBlob,
  createWorkingCanvas,
  disposeCanvas,
  loadPdfLibChecked,
  readValidPdfBuffer,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type GeneratedOutputItem,
  type ProgressCallback,
} from "./types";
import { runQpdfOptimizeOffThread } from "./workers/pdf-worker-client";

export type CompressionLevel =
  | "lossless"
  | "low"
  | "recommended"
  | "medium"
  | "extreme"
  | "high"
  | "custom"
  | "target";

export interface CompressPdfOptions {
  level: CompressionLevel;
  targetMaxKb?: number;
  customQuality?: number; // 0.25 - 0.95
  customMaxDim?: number; // 600 - 2400 px
  stripMetadata?: boolean;
  preserveVectorText?: boolean;
}

async function runStructuralCompaction(
  doc: PDFDocument,
  stripMetadata: boolean,
  signal?: AbortSignal
): Promise<Uint8Array> {
  if (stripMetadata) {
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
  }
  doc.setProducer("PDF-Converter7");
  doc.setCreator("PDF-Converter7");
  const pdfLibBytes = await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  throwIfAborted(signal);
  const qpdfBytes = await runQpdfOptimizeOffThread(
    pdfLibBytes,
    { externalizeInlineImages: true },
    signal
  );
  if (qpdfBytes && qpdfBytes.byteLength > 0 && qpdfBytes.byteLength < pdfLibBytes.byteLength) {
    return qpdfBytes;
  }
  return pdfLibBytes;
}

async function recompressEmbeddedImagesInPlace(
  buffer: ArrayBuffer,
  maxDim: number,
  jpegQuality: number,
  stripMetadata: boolean,
  signal?: AbortSignal
): Promise<{ bytes: Uint8Array; recompressedImages: number }> {
  const canCanvas =
    (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") &&
    typeof createImageBitmap === "function";

  const doc = await loadPdfLibChecked(buffer, { allowEncrypted: false });
  if (!canCanvas) {
    return {
      bytes: await runStructuralCompaction(doc, stripMetadata, signal),
      recompressedImages: 0,
    };
  }

  // Track all SMask references so transparency masks are never converted to RGB JPEG
  const smaskRefs = new Set<PDFRef>();
  const indirectObjects = doc.context.enumerateIndirectObjects();
  for (const [, obj] of indirectObjects) {
    if (obj instanceof PDFRawStream) {
      const sm = obj.dict.get(PDFName.of("SMask"));
      if (sm instanceof PDFRef) smaskRefs.add(sm);
    }
  }

  let recompressedImages = 0;

  for (const [ref, obj] of indirectObjects) {
    throwIfAborted(signal);
    if (!(obj instanceof PDFRawStream)) continue;
    if (smaskRefs.has(ref)) continue;

    const dict = obj.dict;
    if (dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    if (dict.get(PDFName.of("ImageMask")) !== undefined) continue;
    if (dict.get(PDFName.of("SMask")) !== undefined) continue;
    if (dict.get(PDFName.of("Mask")) !== undefined) continue;
    if (obj.contents.byteLength < 4096) continue;

    const wObj = doc.context.lookupMaybe(dict.get(PDFName.of("Width")), PDFNumber);
    const hObj = doc.context.lookupMaybe(dict.get(PDFName.of("Height")), PDFNumber);
    const imgW = wObj?.asNumber() ?? 0;
    const imgH = hObj?.asNumber() ?? 0;
    if (imgW < 48 || imgH < 48) continue;

    const filterObj = dict.get(PDFName.of("Filter"));
    const filterName = filterObj instanceof PDFName ? filterObj.asString() : "";

    const csObj = dict.get(PDFName.of("ColorSpace"));
    const csName = csObj instanceof PDFName ? csObj.asString() : "";
    if (csName && csName !== "/DeviceRGB" && csName !== "/DeviceGray") {
      continue;
    }

    let canvasW = imgW;
    let canvasH = imgH;
    const longest = Math.max(imgW, imgH);
    if (longest > maxDim) {
      const ratio = maxDim / longest;
      canvasW = Math.max(16, Math.round(imgW * ratio));
      canvasH = Math.max(16, Math.round(imgH * ratio));
    }

    let jpgBytes: Uint8Array | null = null;

    try {
      if (filterName === "/DCTDecode") {
        const bmp = await createImageBitmap(
          new Blob([obj.contents.slice()], { type: "image/jpeg" })
        );
        const canvas = createWorkingCanvas(canvasW, canvasH);
        const ctx = canvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (ctx) {
          ctx.drawImage(bmp, 0, 0, canvasW, canvasH);
          bmp.close();
          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", jpegQuality);
          jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
        } else {
          bmp.close();
        }
        disposeCanvas(canvas);
      } else if (filterName === "/FlateDecode") {
        const bpcObj = doc.context.lookupMaybe(
          dict.get(PDFName.of("BitsPerComponent")),
          PDFNumber
        );
        const bpc = bpcObj?.asNumber() ?? 8;
        if (bpc !== 8) continue;

        const decodedStream = decodePDFRawStream(obj);
        const rawPixels = decodedStream.decode();
        const channels = csName === "/DeviceGray" ? 1 : 3;
        if (rawPixels.length < imgW * imgH * channels) continue;

        const rgba = new Uint8ClampedArray(imgW * imgH * 4);
        if (channels === 3) {
          for (let px = 0, src = 0; px < rgba.length; px += 4, src += 3) {
            rgba[px] = rawPixels[src];
            rgba[px + 1] = rawPixels[src + 1];
            rgba[px + 2] = rawPixels[src + 2];
            rgba[px + 3] = 255;
          }
        } else {
          for (let px = 0, src = 0; px < rgba.length; px += 4, src += 1) {
            const g = rawPixels[src];
            rgba[px] = g;
            rgba[px + 1] = g;
            rgba[px + 2] = g;
            rgba[px + 3] = 255;
          }
        }

        const srcCanvas = createWorkingCanvas(imgW, imgH);
        const srcCtx = srcCanvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (!srcCtx) {
          disposeCanvas(srcCanvas);
          continue;
        }
        srcCtx.putImageData(new ImageData(rgba, imgW, imgH), 0, 0);

        const dstCanvas = createWorkingCanvas(canvasW, canvasH);
        const dstCtx = dstCanvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (dstCtx) {
          dstCtx.drawImage(srcCanvas as CanvasImageSource, 0, 0, canvasW, canvasH);
          const jpgBlob = await canvasToBlob(dstCanvas, "image/jpeg", jpegQuality);
          jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
        }
        disposeCanvas(srcCanvas);
        disposeCanvas(dstCanvas);
      }
    } catch {
      jpgBytes = null;
    }

    if (jpgBytes && jpgBytes.byteLength < obj.contents.byteLength * 0.92) {
      const newStream = doc.context.stream(jpgBytes, {
        Type: "XObject",
        Subtype: "Image",
        Width: canvasW,
        Height: canvasH,
        ColorSpace: "DeviceRGB",
        BitsPerComponent: 8,
        Filter: "DCTDecode",
      });
      doc.context.assign(ref, newStream);
      recompressedImages += 1;
    }
  }

  const outBytes = await runStructuralCompaction(doc, stripMetadata, signal);
  return { bytes: outBytes, recompressedImages };
}

async function renderScaledCompressedBytes(
  originalBuffer: ArrayBuffer,
  scale: number,
  quality: number,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<Uint8Array> {
  const pdf = await loadPdfJsDocument(originalBuffer);
  const rebuiltPdf = await PDFDocument.create();
  rebuiltPdf.setProducer("PDF-Converter7 Compressor");

  try {
    for (let p = 1; p <= pdf.numPages; p++) {
      throwIfAborted(signal);
      const pct = 32 + Math.round((p / pdf.numPages) * 56);
      onProgress?.(pct, `Optimizing page ${p} of ${pdf.numPages}...`);

      const page = await pdf.getPage(p);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      const canvas = createWorkingCanvas(renderViewport.width, renderViewport.height);
      const ctx = canvas.getContext("2d") as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!ctx) {
        disposeCanvas(canvas);
        throw new Error("Could not initialize 2D canvas context.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas: canvas as HTMLCanvasElement,
        canvasContext: ctx as CanvasRenderingContext2D,
        viewport: renderViewport,
        background: "rgb(255,255,255)",
      }).promise;

      const jpgBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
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

      disposeCanvas(canvas);
    }
  } finally {
    await pdf.destroy();
  }

  return rebuiltPdf.save({ useObjectStreams: true });
}

async function compressSinglePdf(
  file: File,
  options: CompressPdfOptions,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<{
  blob: Blob;
  filename: string;
  originalSize: number;
  pageCount: number;
  methodUsed: string;
  preservedVectors: boolean;
}> {
  throwIfAborted(signal);
  const level = options.level;
  const stripMetadata = options.stripMetadata ?? true;
  const originalBuffer = await readValidPdfBuffer(file);
  const originalSize = file.size;
  const baseName = stripExtension(file.name);

  onProgress?.(16, `Analyzing PDF structure for ${file.name}...`);
  const srcDoc = await loadPdfLibChecked(originalBuffer, { allowEncrypted: false });
  const pageCount = srcDoc.getPageCount();

  onProgress?.(28, `Compacting PDF streams for ${file.name}...`);
  const losslessBytes = await runStructuralCompaction(srcDoc, stripMetadata, signal);

  let bestBytes: Uint8Array = losslessBytes;
  let methodUsed = "Lossless object & flate compaction";
  let preservedVectors = true;

  if (level === "low" || level === "recommended" || level === "medium" || level === "custom") {
    const maxDim =
      level === "custom"
        ? Math.max(400, Math.min(2600, options.customMaxDim ?? 1280))
        : level === "low"
          ? 1800
          : 1280;
    const quality =
      level === "custom"
        ? Math.max(0.25, Math.min(0.95, options.customQuality ?? 0.7))
        : level === "low"
          ? 0.84
          : 0.68;

    onProgress?.(55, `Optimizing embedded images (vector text preserved)...`);
    const inPlace = await recompressEmbeddedImagesInPlace(
      losslessBytes.byteLength < originalSize
        ? losslessBytes.slice().buffer
        : originalBuffer,
      maxDim,
      quality,
      stripMetadata,
      signal
    );
    if (inPlace.bytes.byteLength < bestBytes.byteLength) {
      bestBytes = inPlace.bytes;
      methodUsed =
        inPlace.recompressedImages > 0
          ? `Vector-preserving optimization (${inPlace.recompressedImages} image(s) recompressed)`
          : "Vector & stream compaction";
    }
  } else if (level === "extreme" || level === "high") {
    onProgress?.(45, `Optimizing embedded images aggressively...`);
    const inPlace = await recompressEmbeddedImagesInPlace(
      losslessBytes.byteLength < originalSize
        ? losslessBytes.slice().buffer
        : originalBuffer,
      960,
      0.48,
      stripMetadata,
      signal
    );
    if (inPlace.bytes.byteLength < bestBytes.byteLength) {
      bestBytes = inPlace.bytes;
      methodUsed = `Vector-preserving high compression (${inPlace.recompressedImages} image(s))`;
    }

    const canRasterFallback =
      !options.preserveVectorText &&
      (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined");

    if (canRasterFallback && bestBytes.byteLength > originalSize * 0.72) {
      onProgress?.(65, `Running maximum page bitmap optimization...`);
      const rasterBytes = await renderScaledCompressedBytes(
        originalBuffer,
        1.0,
        0.5,
        onProgress,
        signal
      );
      if (rasterBytes.byteLength < bestBytes.byteLength * 0.92) {
        bestBytes = rasterBytes;
        preservedVectors = false;
        methodUsed = "Maximum bitmap compression";
      }
    }
  } else if (level === "target" && options.targetMaxKb && options.targetMaxKb > 0) {
    const targetBytes = Math.round(options.targetMaxKb * 1024);
    if (losslessBytes.byteLength <= targetBytes) {
      bestBytes = losslessBytes;
      methodUsed = `Lossless vector (under ${options.targetMaxKb} KB target)`;
    } else {
      // First try vector-preserving in-place image passes
      for (const [dim, q] of [
        [1200, 0.62],
        [900, 0.45],
        [720, 0.32],
      ] as const) {
        throwIfAborted(signal);
        const inPlace = await recompressEmbeddedImagesInPlace(
          losslessBytes.byteLength < originalSize
            ? losslessBytes.slice().buffer
            : originalBuffer,
          dim,
          q,
          stripMetadata,
          signal
        );
        if (inPlace.bytes.byteLength < bestBytes.byteLength) {
          bestBytes = inPlace.bytes;
        }
        if (bestBytes.byteLength <= targetBytes) {
          methodUsed = `Vector-preserving target fit (<= ${options.targetMaxKb} KB)`;
          break;
        }
      }

      const canRaster =
        bestBytes.byteLength > targetBytes &&
        !options.preserveVectorText &&
        (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined");

      if (canRaster) {
        const steps: Array<[number, number]> = [
          [1.3, 0.72],
          [1.1, 0.58],
          [0.95, 0.46],
          [0.8, 0.35],
          [0.68, 0.25],
          [0.55, 0.18],
        ];
        for (let i = 0; i < steps.length; i++) {
          const [scale, quality] = steps[i];
          onProgress?.(
            45 + Math.round((i / steps.length) * 45),
            `Fitting under ${options.targetMaxKb} KB (pass ${i + 1}/${steps.length})...`
          );
          const candidate = await renderScaledCompressedBytes(
            originalBuffer,
            scale,
            quality,
            undefined,
            signal
          );
          if (candidate.byteLength < bestBytes.byteLength) {
            bestBytes = candidate;
            preservedVectors = false;
          }
          if (candidate.byteLength <= targetBytes) {
            bestBytes = candidate;
            preservedVectors = false;
            methodUsed = `Target size fit (<= ${options.targetMaxKb} KB)`;
            break;
          }
        }
      }
    }
  }

  // Smart Size Guard: NEVER return an output larger than the uploaded original
  let finalBlob: Blob;
  if (bestBytes.byteLength < originalSize) {
    finalBlob = new Blob([bestBytes.slice()], { type: "application/pdf" });
  } else {
    finalBlob = new Blob([originalBuffer.slice(0)], { type: "application/pdf" });
    preservedVectors = true;
    methodUsed = "Already optimal (kept original — compression would not shrink file)";
  }

  return {
    blob: finalBlob,
    filename: `${baseName}-compressed.pdf`,
    originalSize,
    pageCount,
    methodUsed,
    preservedVectors,
  };
}

function normalizeCompressOptions(
  levelOrOptions: CompressionLevel | CompressPdfOptions
): CompressPdfOptions {
  return typeof levelOrOptions === "string"
    ? { level: levelOrOptions }
    : levelOrOptions;
}

export async function compressPdfFile(
  file: File,
  levelOrOptions: CompressionLevel | CompressPdfOptions = "recommended",
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  onProgress?.(8, "Analyzing PDF structure...");
  const opts = normalizeCompressOptions(levelOrOptions);
  const res = await compressSinglePdf(file, opts, onProgress, signal);

  const savedBytes = Math.max(0, res.originalSize - res.blob.size);
  const savedPct =
    res.originalSize > 0 ? Math.round((savedBytes / res.originalSize) * 100) : 0;

  onProgress?.(100, "Compression complete");

  return {
    primaryBlob: res.blob,
    primaryFilename: res.filename,
    summary:
      savedBytes > 0
        ? `Reduced file size by ${formatBytes(savedBytes)} (${savedPct}%: ${formatBytes(res.originalSize)} → ${formatBytes(res.blob.size)}) using ${res.methodUsed.toLowerCase()}.`
        : `This PDF is already tightly optimized (${formatBytes(res.blob.size)}). Kept original file without inflation (0 bytes / 0% change).`,
    stats: [
      { label: "Original Size", value: formatBytes(res.originalSize) },
      { label: "Compressed Size", value: formatBytes(res.blob.size) },
      { label: "Saved", value: `${formatBytes(savedBytes)} (${savedPct}%)` },
      { label: "Text Vectors", value: res.preservedVectors ? "Preserved" : "Rasterized" },
    ],
  };
}

export async function compressPdfBatch(
  files: File[],
  levelOrOptions: CompressionLevel | CompressPdfOptions = "recommended",
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  if (files.length === 0) {
    throw new Error("Please select at least one PDF file.");
  }
  const opts = normalizeCompressOptions(levelOrOptions);
  if (files.length === 1) {
    return compressPdfFile(files[0], opts, onProgress, signal);
  }

  const items: GeneratedOutputItem[] = [];
  const usedNames = new Set<string>();
  let totalOriginal = 0;
  let totalCompressed = 0;

  for (let i = 0; i < files.length; i++) {
    throwIfAborted(signal);
    const file = files[i];
    const basePct = Math.round((i / files.length) * 88);
    onProgress?.(Math.max(6, basePct), `Compressing ${i + 1}/${files.length}: ${file.name}...`);
    const res = await compressSinglePdf(
      file,
      opts,
      (subPct, msg) => {
        const mapped = basePct + Math.round((subPct / 100) * (88 / files.length));
        onProgress?.(Math.min(90, mapped), `[${i + 1}/${files.length}] ${msg}`);
      },
      signal
    );
    totalOriginal += res.originalSize;
    totalCompressed += res.blob.size;
    const savedBytes = Math.max(0, res.originalSize - res.blob.size);
    const fileSavedPct =
      res.originalSize > 0 ? Math.round((savedBytes / res.originalSize) * 100) : 0;

    let entryName = res.filename;
    let dupCounter = 2;
    while (usedNames.has(entryName)) {
      entryName = `${stripExtension(file.name)} (${dupCounter})-compressed.pdf`;
      dupCounter += 1;
    }
    usedNames.add(entryName);

    items.push({
      name: entryName,
      blob: res.blob,
      meta: `${formatBytes(res.originalSize)} → ${formatBytes(res.blob.size)} (${formatBytes(savedBytes)} / ${fileSavedPct}% saved)`,
    });
  }

  throwIfAborted(signal);
  onProgress?.(94, "Bundling compressed PDFs into ZIP...");
  const zipBlob = await bundleItemsToZip(items);
  const totalSavedBytes = Math.max(0, totalOriginal - totalCompressed);
  const totalSavedPct =
    totalOriginal > 0 ? Math.round((totalSavedBytes / totalOriginal) * 100) : 0;

  onProgress?.(100, "Batch compression complete");

  return {
    primaryBlob: zipBlob,
    primaryFilename: "compressed-pdfs-batch.zip",
    summary: `Compressed ${files.length} PDFs (${formatBytes(totalOriginal)} → ${formatBytes(totalCompressed)}, saved ${formatBytes(totalSavedBytes)} / ${totalSavedPct}% overall).`,
    stats: [
      { label: "Files Processed", value: String(files.length) },
      { label: "Original Total", value: formatBytes(totalOriginal) },
      { label: "Compressed Total", value: formatBytes(totalCompressed) },
      { label: "Total Saved", value: `${formatBytes(totalSavedBytes)} (${totalSavedPct}%)` },
    ],
    items,
  };
}
