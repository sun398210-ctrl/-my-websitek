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
import type { ProtectPdfOptions, UnlockPdfOptions } from "./security-pdf";
import type { SplitPdfOptions } from "./split-pdf";
import type { ConversionResult, ProgressCallback } from "./types";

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
    case "pdf-to-word": {
      const { convertPdfToWord } = await import("./pdf-to-word");
      return convertPdfToWord(files[0], onProgress);
    }
    case "pdf-to-excel": {
      const { convertPdfToExcel } = await import("./pdf-to-excel");
      return convertPdfToExcel(files[0], onProgress);
    }
    case "pdf-to-ppt": {
      const { convertPdfToPpt } = await import("./pdf-to-ppt");
      return convertPdfToPpt(files[0], options.pdfToPpt, onProgress);
    }
    case "pdf-to-jpg": {
      const { convertPdfToJpg } = await import("./pdf-to-jpg");
      return convertPdfToJpg(files[0], options.pdfToJpg, onProgress);
    }
    case "pdf-to-png": {
      const { convertPdfToPng } = await import("./pdf-to-jpg");
      return convertPdfToPng(files[0], options.pdfToPng, onProgress);
    }
    case "pdf-to-text": {
      const { convertPdfToText } = await import("./pdf-to-text");
      return convertPdfToText(files[0], options.pdfToText, onProgress);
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
        },
        onProgress
      );
    }
    case "word-to-pdf": {
      const { convertWordToPdf } = await import("./word-to-pdf");
      return convertWordToPdf(files[0], onProgress);
    }
    case "excel-to-pdf": {
      const { convertExcelToPdf } = await import("./excel-to-pdf");
      return convertExcelToPdf(files[0], options.excelToPdf, onProgress);
    }
    case "powerpoint-to-pdf": {
      const { convertPowerPointToPdf } = await import("./powerpoint-to-pdf");
      return convertPowerPointToPdf(files[0], onProgress);
    }
    case "jpg-to-pdf":
    case "image-to-pdf":
    case "heic-to-pdf": {
      const { convertJpgToPdf } = await import("./jpg-to-pdf");
      return convertJpgToPdf(files, options.jpgToPdf, onProgress);
    }
    case "png-to-pdf": {
      const { convertJpgToPdf } = await import("./jpg-to-pdf");
      return convertJpgToPdf(
        files,
        { ...options.jpgToPdf, preservePngLossless: true },
        onProgress
      );
    }
    case "merge-pdf": {
      const { mergePdfFiles } = await import("./merge-pdf");
      return mergePdfFiles(files, onProgress);
    }
    case "crop-pdf": {
      const { cropPdfFile } = await import("./crop-pdf");
      return cropPdfFile(files[0], options.cropPdf, onProgress);
    }
    case "split-pdf": {
      const { splitPdfFile } = await import("./split-pdf");
      return splitPdfFile(
        files[0],
        options.splitPdf ?? { mode: "every-page" },
        onProgress
      );
    }
    case "extract-pdf-pages": {
      const { extractPdfPagesTool } = await import("./organize-pdf");
      return extractPdfPagesTool(
        files[0],
        options.extractPages?.selectedPages ?? [1],
        options.extractPages?.rangeText,
        onProgress
      );
    }
    case "delete-pdf-pages": {
      const { deletePdfPagesTool } = await import("./organize-pdf");
      return deletePdfPagesTool(
        files[0],
        options.deletePages?.selectedPages ?? [],
        options.deletePages?.rangeText,
        onProgress
      );
    }
    case "reorder-pdf-pages": {
      const { reorderPdfPagesTool } = await import("./organize-pdf");
      return reorderPdfPagesTool(
        files[0],
        options.reorderPages?.order ?? [1],
        onProgress
      );
    }
    case "rotate-pdf": {
      const { rotatePdfFile } = await import("./organize-pdf");
      return rotatePdfFile(files[0], options.rotatePdf, onProgress);
    }
    case "organize-pdf": {
      const { organizePdfPages } = await import("./organize-pdf");
      return organizePdfPages(
        files,
        options.organizePages?.specs ?? [],
        onProgress
      );
    }
    case "duplicate-pdf-pages": {
      const { duplicatePdfPagesTool } = await import("./organize-pdf");
      return duplicatePdfPagesTool(
        files[0],
        options.duplicatePages?.order ?? [1, 1],
        onProgress
      );
    }
    case "compress-pdf":
    case "batch-compress-pdf": {
      const { compressPdfBatch } = await import("./compress-pdf");
      return compressPdfBatch(
        files,
        options.compressPdf ?? { level: "recommended" },
        onProgress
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
      return bakePdfAnnotations(files[0], options.annotations ?? [], onProgress);
    }
    case "add-page-numbers": {
      const { addPageNumbersToPdf } = await import("./edit-bake");
      return addPageNumbersToPdf(files[0], options.pageNumbers, onProgress);
    }
    case "add-watermark": {
      const { addWatermarkToPdf } = await import("./edit-bake");
      return addWatermarkToPdf(
        files[0],
        options.watermark ?? { text: "CONFIDENTIAL" },
        onProgress
      );
    }
    case "fill-pdf-forms": {
      if (options.annotations && options.annotations.length > 0) {
        const { bakePdfAnnotations } = await import("./edit-bake");
        return bakePdfAnnotations(files[0], options.annotations, onProgress);
      }
      const { fillPdfForm } = await import("./forms-pdf");
      return fillPdfForm(
        files[0],
        options.fillForm?.values ?? {},
        options.fillForm?.flatten ?? false,
        onProgress
      );
    }
    case "unlock-pdf": {
      const { unlockPdfFile } = await import("./security-pdf");
      return unlockPdfFile(
        files[0],
        options.unlockPdf ?? { password: "", authorizedConfirmed: false },
        onProgress
      );
    }
    case "protect-pdf": {
      const { protectPdfFile } = await import("./security-pdf");
      return protectPdfFile(
        files[0],
        options.protectPdf ?? { userPassword: "" },
        onProgress
      );
    }
    case "ai-pdf-summarizer": {
      const { summarizePdfTool } = await import("./ai-nlp");
      return summarizePdfTool(files[0], options.summarize, onProgress);
    }
    case "pdf-to-notes": {
      const { pdfToNotesTool } = await import("./ai-nlp");
      return pdfToNotesTool(files[0], options.notes, onProgress);
    }
    case "pdf-translator": {
      const { translatePdfTool } = await import("./ai-nlp");
      return translatePdfTool(
        files[0],
        options.translate ?? { targetLanguage: "es", targetLanguageName: "Spanish" },
        onProgress
      );
    }
    case "extract-tables-from-pdf": {
      const { extractTablesFromPdfTool } = await import("./extract-tables");
      return extractTablesFromPdfTool(files[0], onProgress);
    }
    case "ocr-pdf": {
      const { ocrPdfFile } = await import("./ocr-pdf");
      return ocrPdfFile(files[0], options.ocr, onProgress);
    }
    case "image-to-text": {
      const { imageToTextOcr } = await import("./ocr-pdf");
      return imageToTextOcr(files[0], options.ocr, onProgress);
    }
    case "pdf-document-analysis": {
      const { analyzePdfDocumentTool } = await import("./analyze-pdf");
      return analyzePdfDocumentTool(files[0], onProgress);
    }
    case "chat-with-pdf": {
      const { summarizePdfTool } = await import("./ai-nlp");
      return summarizePdfTool(files[0], { mode: "bullets" }, onProgress);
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
