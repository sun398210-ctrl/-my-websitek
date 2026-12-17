import type { ToolSlug } from "@/lib/tools";
import type { CompressionLevel, CompressPdfOptions } from "./compress-pdf";
import type { CropPdfOptions } from "./crop-pdf";
import type {
  AddPageNumbersOptions,
  AddWatermarkOptions,
  PdfOverlayAnnotation,
} from "./edit-bake";
import type { ExcelToPdfOptions } from "./excel-to-pdf";
import type { JpgToPdfOptions } from "./jpg-to-pdf";
import type { OcrOptions } from "./ocr-pdf";
import type { OrganizedPageSpec, RotatePdfOptions } from "./organize-pdf";
import type { PdfToImageOptions } from "./pdf-to-jpg";
import type { PdfToPptOptions } from "./pdf-to-ppt";
import type { PdfToTextOptions } from "./pdf-to-text";
import type { PdfToWordOptions } from "./pdf-to-word";
import type { ProtectPdfOptions, UnlockPdfOptions } from "./security-pdf";
import type { SplitPdfOptions } from "./split-pdf";
import type { ConversionResult, ProgressCallback } from "./types";
import type { WordToPdfOptions } from "./word-to-pdf";

export interface UnifiedToolOptions {
  pdfToWord?: PdfToWordOptions;
  wordToPdf?: WordToPdfOptions;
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
  extractPages?: { selectedPages: number[]; rangeText?: string; separateFiles?: boolean };
  deletePages?: { selectedPages: number[]; rangeText?: string };
  reorderPages?: { order: number[] };
  duplicatePages?: { order: number[] };
  organizePages?: { specs: OrganizedPageSpec[] };
  pageNumbers?: AddPageNumbersOptions;
  watermark?: AddWatermarkOptions;
  annotations?: PdfOverlayAnnotation[];
  fillForm?: { values: Record<string, string | boolean | string[]>; flatten?: boolean };
  protectPdf?: ProtectPdfOptions;
  unlockPdf?: UnlockPdfOptions;
  ocr?: OcrOptions;
  summarize?: {
    mode?: "concise" | "detailed" | "bullets";
    engine?: "local" | "cloud";
    apiKey?: string;
    cloudConsent?: boolean;
  };
  notes?: { engine?: "local" | "cloud"; apiKey?: string; cloudConsent?: boolean };
  translate?: {
    targetLanguage: string;
    targetLanguageName?: string;
    sourceLanguage?: string;
    apiKey?: string;
    cloudConsent?: boolean;
  };
}

export async function runToolConversion(
  slug: ToolSlug,
  files: File[],
  options: UnifiedToolOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  switch (slug) {
    case "pdf-to-word": {
      const { convertPdfToWord } = await import("./pdf-to-word");
      return convertPdfToWord(files[0], onProgress, options.pdfToWord, signal);
    }
    case "pdf-to-excel": {
      const { convertPdfToExcel } = await import("./pdf-to-excel");
      return convertPdfToExcel(files[0], onProgress, signal);
    }
    case "pdf-to-ppt": {
      const { convertPdfToPpt } = await import("./pdf-to-ppt");
      return convertPdfToPpt(files[0], options.pdfToPpt, onProgress, signal);
    }
    case "pdf-to-jpg": {
      const { convertPdfToJpg } = await import("./pdf-to-jpg");
      return convertPdfToJpg(files[0], options.pdfToJpg, onProgress, signal);
    }
    case "pdf-to-png": {
      const { convertPdfToPng } = await import("./pdf-to-jpg");
      return convertPdfToPng(files[0], options.pdfToPng, onProgress, signal);
    }
    case "pdf-to-text": {
      const { convertPdfToText } = await import("./pdf-to-text");
      return convertPdfToText(files[0], options.pdfToText, onProgress, signal);
    }
    case "pdf-to-image": {
      const { convertPdfToImages } = await import("./pdf-to-jpg");
      return convertPdfToImages(
        files[0],
        {
          format: options.pdfToImage?.format ?? "png",
          scale: options.pdfToImage?.scale ?? 2,
          quality: options.pdfToImage?.quality ?? 0.9,
          extractEmbeddedOnly: options.pdfToImage?.extractEmbeddedOnly ?? true,
          fallbackToPages: options.pdfToImage?.fallbackToPages ?? true,
          pageRange: options.pdfToImage?.pageRange,
        },
        onProgress,
        signal
      );
    }
    case "word-to-pdf": {
      const { convertWordToPdf } = await import("./word-to-pdf");
      return convertWordToPdf(files[0], onProgress, options.wordToPdf, signal);
    }
    case "excel-to-pdf": {
      const { convertExcelToPdf } = await import("./excel-to-pdf");
      return convertExcelToPdf(files[0], options.excelToPdf, onProgress, signal);
    }
    case "powerpoint-to-pdf": {
      const { convertPowerPointToPdf } = await import("./powerpoint-to-pdf");
      return convertPowerPointToPdf(files[0], onProgress, signal);
    }
    case "jpg-to-pdf":
    case "image-to-pdf":
    case "heic-to-pdf": {
      const { convertJpgToPdf } = await import("./jpg-to-pdf");
      return convertJpgToPdf(files, options.jpgToPdf, onProgress, signal);
    }
    case "png-to-pdf": {
      const { convertJpgToPdf } = await import("./jpg-to-pdf");
      return convertJpgToPdf(
        files,
        { ...options.jpgToPdf, preservePngLossless: true },
        onProgress,
        signal
      );
    }
    case "merge-pdf": {
      const { mergePdfFiles } = await import("./merge-pdf");
      return mergePdfFiles(files, onProgress, signal);
    }
    case "crop-pdf": {
      const { cropPdfFile } = await import("./crop-pdf");
      return cropPdfFile(files[0], options.cropPdf, onProgress, signal);
    }
    case "split-pdf": {
      const { splitPdfFile } = await import("./split-pdf");
      return splitPdfFile(
        files[0],
        options.splitPdf ?? { mode: "every-page" },
        onProgress,
        signal
      );
    }
    case "extract-pdf-pages": {
      const { extractPdfPagesTool } = await import("./organize-pdf");
      return extractPdfPagesTool(
        files[0],
        options.extractPages?.selectedPages ?? [1],
        options.extractPages?.rangeText,
        onProgress,
        options.extractPages?.separateFiles,
        signal
      );
    }
    case "delete-pdf-pages": {
      const { deletePdfPagesTool } = await import("./organize-pdf");
      return deletePdfPagesTool(
        files[0],
        options.deletePages?.selectedPages ?? [],
        options.deletePages?.rangeText,
        onProgress,
        signal
      );
    }
    case "reorder-pdf-pages": {
      const { reorderPdfPagesTool } = await import("./organize-pdf");
      return reorderPdfPagesTool(
        files[0],
        options.reorderPages?.order ?? [1],
        onProgress,
        signal
      );
    }
    case "rotate-pdf": {
      const { rotatePdfFile } = await import("./organize-pdf");
      return rotatePdfFile(files[0], options.rotatePdf, onProgress, signal);
    }
    case "organize-pdf": {
      const { organizePdfPages } = await import("./organize-pdf");
      return organizePdfPages(
        files,
        options.organizePages?.specs ?? [],
        onProgress,
        signal
      );
    }
    case "duplicate-pdf-pages": {
      const { duplicatePdfPagesTool } = await import("./organize-pdf");
      return duplicatePdfPagesTool(
        files[0],
        options.duplicatePages?.order ?? [1, 1],
        onProgress,
        signal
      );
    }
    case "compress-pdf":
    case "batch-compress-pdf": {
      const { compressPdfBatch } = await import("./compress-pdf");
      return compressPdfBatch(
        files,
        options.compressPdf ?? { level: "recommended" },
        onProgress,
        signal
      );
    }
    case "edit-pdf":
    case "add-text-to-pdf":
    case "add-images-to-pdf":
    case "annotate-pdf":
    case "highlight-pdf":
    case "draw-on-pdf":
    case "sign-pdf":
    case "redact-pdf": {
      const { bakePdfAnnotations } = await import("./edit-bake");
      return bakePdfAnnotations(files[0], options.annotations ?? [], onProgress, signal);
    }
    case "add-page-numbers": {
      const { addPageNumbersToPdf } = await import("./edit-bake");
      return addPageNumbersToPdf(files[0], options.pageNumbers, onProgress, signal);
    }
    case "add-watermark": {
      const { addWatermarkToPdf } = await import("./edit-bake");
      return addWatermarkToPdf(
        files[0],
        options.watermark ?? { text: "CONFIDENTIAL" },
        onProgress,
        signal
      );
    }
    case "fill-pdf-forms": {
      if (options.annotations && options.annotations.length > 0) {
        const { bakePdfAnnotations } = await import("./edit-bake");
        return bakePdfAnnotations(files[0], options.annotations, onProgress, signal);
      }
      const { fillPdfForm } = await import("./forms-pdf");
      return fillPdfForm(
        files[0],
        options.fillForm?.values ?? {},
        options.fillForm?.flatten ?? false,
        onProgress,
        signal
      );
    }
    case "unlock-pdf": {
      const { unlockPdfFile } = await import("./security-pdf");
      return unlockPdfFile(
        files[0],
        options.unlockPdf ?? { password: "", authorizedConfirmed: false },
        onProgress,
        signal
      );
    }
    case "protect-pdf": {
      const { protectPdfFile } = await import("./security-pdf");
      return protectPdfFile(
        files[0],
        options.protectPdf ?? { userPassword: "" },
        onProgress,
        signal
      );
    }
    case "ai-pdf-summarizer": {
      const { summarizePdfTool } = await import("./ai-nlp");
      return summarizePdfTool(files[0], options.summarize, onProgress, signal);
    }
    case "pdf-to-notes": {
      const { pdfToNotesTool } = await import("./ai-nlp");
      return pdfToNotesTool(files[0], options.notes, onProgress, signal);
    }
    case "pdf-translator": {
      const { translatePdfTool } = await import("./ai-nlp");
      return translatePdfTool(
        files[0],
        options.translate ?? { targetLanguage: "es", targetLanguageName: "Spanish" },
        onProgress,
        signal
      );
    }
    case "extract-tables-from-pdf": {
      const { extractTablesFromPdfTool } = await import("./extract-tables");
      return extractTablesFromPdfTool(files[0], onProgress, signal);
    }
    case "ocr-pdf": {
      const { ocrPdfFile } = await import("./ocr-pdf");
      return ocrPdfFile(files[0], options.ocr, onProgress, signal);
    }
    case "image-to-text": {
      const { imageToTextOcr } = await import("./ocr-pdf");
      return imageToTextOcr(files[0], options.ocr, onProgress, signal);
    }
    case "pdf-document-analysis": {
      const { analyzePdfDocumentTool } = await import("./analyze-pdf");
      return analyzePdfDocumentTool(files[0], onProgress, signal);
    }
    case "chat-with-pdf": {
      const { summarizePdfTool } = await import("./ai-nlp");
      return summarizePdfTool(files[0], { mode: "bullets" }, onProgress, signal);
    }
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
