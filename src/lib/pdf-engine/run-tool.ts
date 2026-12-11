import type { ToolSlug } from "@/lib/tools";
import { compressPdfFile, type CompressionLevel } from "./compress-pdf";
import { convertJpgToPdf, type JpgToPdfOptions } from "./jpg-to-pdf";
import { mergePdfFiles } from "./merge-pdf";
import { convertPdfToJpg, type PdfToJpgOptions } from "./pdf-to-jpg";
import { convertPdfToText, type PdfToTextOptions } from "./pdf-to-text";
import { convertPdfToWord } from "./pdf-to-word";
import { convertPdfToExcel } from "./pdf-to-excel";
import { splitPdfFile, type SplitPdfOptions } from "./split-pdf";
import type { ConversionResult, ProgressCallback } from "./types";
import { convertWordToPdf } from "./word-to-pdf";

export interface UnifiedToolOptions {
  pdfToJpg?: PdfToJpgOptions;
  jpgToPdf?: JpgToPdfOptions;
  splitPdf?: SplitPdfOptions;
  compressPdf?: { level: CompressionLevel };
  pdfToText?: PdfToTextOptions;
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
    case "word-to-pdf":
      return convertWordToPdf(files[0], onProgress);
    case "pdf-to-jpg":
      return convertPdfToJpg(files[0], options.pdfToJpg, onProgress);
    case "jpg-to-pdf":
      return convertJpgToPdf(files, options.jpgToPdf, onProgress);
    case "merge-pdf":
      return mergePdfFiles(files, onProgress);
    case "split-pdf":
      return splitPdfFile(
        files[0],
        options.splitPdf ?? { mode: "every-page" },
        onProgress
      );
    case "compress-pdf":
      return compressPdfFile(
        files[0],
        options.compressPdf?.level ?? "recommended",
        onProgress
      );
    case "pdf-to-text":
      return convertPdfToText(files[0], options.pdfToText, onProgress);
    case "pdf-to-excel":
      return convertPdfToExcel(files[0], onProgress);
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
