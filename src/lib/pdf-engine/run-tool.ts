import type { ToolSlug } from "@/lib/tools";
import {
  pdfToNotesTool,
  summarizePdfTool,
  translatePdfTool,
} from "./ai-nlp";
import { analyzePdfDocumentTool } from "./analyze-pdf";
import {
  compressPdfBatch,
  type CompressPdfOptions,
  type CompressionLevel,
} from "./compress-pdf";
import { cropPdfFile, type CropPdfOptions } from "./crop-pdf";
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  bakePdfAnnotations,
  type AddPageNumbersOptions,
  type AddWatermarkOptions,
  type PdfOverlayAnnotation,
} from "./edit-bake";
import { convertExcelToPdf, type ExcelToPdfOptions } from "./excel-to-pdf";
import { extractTablesFromPdfTool } from "./extract-tables";
import { fillPdfForm } from "./forms-pdf";
import { convertJpgToPdf, type JpgToPdfOptions } from "./jpg-to-pdf";
import { mergePdfFiles } from "./merge-pdf";
import { imageToTextOcr, ocrPdfFile, type OcrOptions } from "./ocr-pdf";
import {
  deletePdfPagesTool,
  duplicatePdfPagesTool,
  extractPdfPagesTool,
  organizePdfPages,
  reorderPdfPagesTool,
  rotatePdfFile,
  type OrganizedPageSpec,
  type RotatePdfOptions,
} from "./organize-pdf";
import { convertPdfToExcel } from "./pdf-to-excel";
import {
  convertPdfToImages,
  convertPdfToJpg,
  convertPdfToPng,
  type PdfToImageOptions,
} from "./pdf-to-jpg";
import { convertPdfToPpt, type PdfToPptOptions } from "./pdf-to-ppt";
import { convertPdfToText, type PdfToTextOptions } from "./pdf-to-text";
import { convertPdfToWord } from "./pdf-to-word";
import { convertPowerPointToPdf } from "./powerpoint-to-pdf";
import {
  protectPdfFile,
  unlockPdfFile,
  type ProtectPdfOptions,
  type UnlockPdfOptions,
} from "./security-pdf";
import { splitPdfFile, type SplitPdfOptions } from "./split-pdf";
import type { ConversionResult, ProgressCallback } from "./types";
import { convertWordToPdf } from "./word-to-pdf";

export interface UnifiedToolOptions {
  pdfToJpg?: PdfToImageOptions;
  pdfToPng?: PdfToImageOptions;
  pdfToImage?: PdfToImageOptions;
  jpgToPdf?: JpgToPdfOptions;
  splitPdf?: SplitPdfOptions;
  compressPdf?: CompressPdfOptions | { level: CompressionLevel; targetMaxKb?: number };
  cropPdf?: CropPdfOptions;
  pdfToText?: PdfToTextOptions;
  pdfToPpt?: PdfToPptOptions;
  excelToPdf?: ExcelToPdfOptions;
  rotatePdf?: RotatePdfOptions;
  extractPages?: { selectedPages: number[]; rangeText?: string };
  deletePages?: { selectedPages: number[]; rangeText?: string };
  reorderPages?: { order: number[] };
  duplicatePages?: { order: number[] };
  organizePages?: { specs: OrganizedPageSpec[] };
  pageNumbers?: AddPageNumbersOptions;
  watermark?: AddWatermarkOptions;
  annotations?: PdfOverlayAnnotation[];
  fillForm?: { values: Record<string, string | boolean>; flatten?: boolean };
  protectPdf?: ProtectPdfOptions;
  unlockPdf?: UnlockPdfOptions;
  ocr?: OcrOptions;
  summarize?: { mode?: "concise" | "detailed" | "bullets"; engine?: "local" | "cloud"; apiKey?: string };
  notes?: { engine?: "local" | "cloud"; apiKey?: string };
  translate?: { targetLanguage: string; targetLanguageName?: string; apiKey?: string };
}

export async function runToolConversion(
  slug: ToolSlug,
  files: File[],
  options: UnifiedToolOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  switch (slug) {
    case "pdf-to-word":
      return convertPdfToWord(files[0], onProgress);
    case "pdf-to-excel":
      return convertPdfToExcel(files[0], onProgress);
    case "pdf-to-ppt":
      return convertPdfToPpt(files[0], options.pdfToPpt, onProgress);
    case "pdf-to-jpg":
      return convertPdfToJpg(files[0], options.pdfToJpg, onProgress);
    case "pdf-to-png":
      return convertPdfToPng(files[0], options.pdfToPng, onProgress);
    case "pdf-to-text":
      return convertPdfToText(files[0], options.pdfToText, onProgress);
    case "pdf-to-image":
      return convertPdfToImages(
        files[0],
        {
          format: options.pdfToImage?.format ?? "png",
          scale: options.pdfToImage?.scale ?? 2,
          quality: options.pdfToImage?.quality ?? 0.9,
          extractEmbeddedOnly: options.pdfToImage?.extractEmbeddedOnly ?? true,
        },
        onProgress
      );
    case "word-to-pdf":
      return convertWordToPdf(files[0], onProgress);
    case "excel-to-pdf":
      return convertExcelToPdf(files[0], options.excelToPdf, onProgress);
    case "powerpoint-to-pdf":
      return convertPowerPointToPdf(files[0], onProgress);
    case "jpg-to-pdf":
      return convertJpgToPdf(files, options.jpgToPdf, onProgress);
    case "png-to-pdf":
      return convertJpgToPdf(
        files,
        { ...options.jpgToPdf, preservePngLossless: true },
        onProgress
      );
    case "image-to-pdf":
      return convertJpgToPdf(files, options.jpgToPdf, onProgress);
    case "heic-to-pdf":
      return convertJpgToPdf(files, options.jpgToPdf, onProgress);
    case "merge-pdf":
      return mergePdfFiles(files, onProgress);
    case "crop-pdf":
      return cropPdfFile(files[0], options.cropPdf, onProgress);
    case "split-pdf":
      return splitPdfFile(
        files[0],
        options.splitPdf ?? { mode: "every-page" },
        onProgress
      );
    case "extract-pdf-pages":
      return extractPdfPagesTool(
        files[0],
        options.extractPages?.selectedPages ?? [1],
        options.extractPages?.rangeText,
        onProgress
      );
    case "delete-pdf-pages":
      return deletePdfPagesTool(
        files[0],
        options.deletePages?.selectedPages ?? [],
        options.deletePages?.rangeText,
        onProgress
      );
    case "reorder-pdf-pages":
      return reorderPdfPagesTool(
        files[0],
        options.reorderPages?.order ?? [1],
        onProgress
      );
    case "rotate-pdf":
      return rotatePdfFile(files[0], options.rotatePdf, onProgress);
    case "organize-pdf":
      return organizePdfPages(
        files,
        options.organizePages?.specs ?? [],
        onProgress
      );
    case "duplicate-pdf-pages":
      return duplicatePdfPagesTool(
        files[0],
        options.duplicatePages?.order ?? [1, 1],
        onProgress
      );
    case "compress-pdf":
      return compressPdfBatch(
        files,
        options.compressPdf ?? { level: "recommended" },
        onProgress
      );
    case "batch-compress-pdf":
      return compressPdfBatch(
        files,
        options.compressPdf ?? { level: "recommended" },
        onProgress
      );
    case "edit-pdf":
    case "add-text-to-pdf":
    case "add-images-to-pdf":
    case "annotate-pdf":
    case "highlight-pdf":
    case "draw-on-pdf":
    case "sign-pdf":
    case "redact-pdf":
      return bakePdfAnnotations(files[0], options.annotations ?? [], onProgress);
    case "add-page-numbers":
      return addPageNumbersToPdf(files[0], options.pageNumbers, onProgress);
    case "add-watermark":
      return addWatermarkToPdf(
        files[0],
        options.watermark ?? { text: "CONFIDENTIAL" },
        onProgress
      );
    case "fill-pdf-forms":
      if (options.annotations && options.annotations.length > 0) {
        return bakePdfAnnotations(files[0], options.annotations, onProgress);
      }
      return fillPdfForm(
        files[0],
        options.fillForm?.values ?? {},
        options.fillForm?.flatten ?? false,
        onProgress
      );
    case "unlock-pdf":
      return unlockPdfFile(
        files[0],
        options.unlockPdf ?? { password: "", authorizedConfirmed: false },
        onProgress
      );
    case "protect-pdf":
      return protectPdfFile(
        files[0],
        options.protectPdf ?? { userPassword: "" },
        onProgress
      );
    case "ai-pdf-summarizer":
      return summarizePdfTool(files[0], options.summarize, onProgress);
    case "pdf-to-notes":
      return pdfToNotesTool(files[0], options.notes, onProgress);
    case "pdf-translator":
      return translatePdfTool(
        files[0],
        options.translate ?? { targetLanguage: "es", targetLanguageName: "Spanish" },
        onProgress
      );
    case "extract-tables-from-pdf":
      return extractTablesFromPdfTool(files[0], onProgress);
    case "ocr-pdf":
      return ocrPdfFile(files[0], options.ocr, onProgress);
    case "image-to-text":
      return imageToTextOcr(files[0], options.ocr, onProgress);
    case "pdf-document-analysis":
      return analyzePdfDocumentTool(files[0], onProgress);
    case "chat-with-pdf":
      return summarizePdfTool(files[0], { mode: "bullets" }, onProgress);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
