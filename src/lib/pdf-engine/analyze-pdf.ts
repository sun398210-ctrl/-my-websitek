import { PDFDocument } from "pdf-lib";
import { extractStructuredPdfTextFromDoc } from "./pdf-text-extractor";
import { getPdfJs, loadPdfJsDocument } from "./pdfjs-loader";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

const STOPWORDS = new Set([
  "the", "and", "for", "that", "with", "this", "from", "your", "have", "are",
  "was", "were", "will", "into", "such", "also", "been", "more", "than", "when",
  "which", "their", "about", "what", "each", "only", "they", "over", "can", "all",
  "not", "but", "use", "using", "you", "its", "any", "per", "page", "pdf",
]);

export async function analyzePdfDocumentTool(
  file: File,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(10, "Reading PDF bytes and signature...");
  const buffer = await readValidPdfBuffer(file);

  let libDoc: PDFDocument | null = null;
  let isEncrypted = false;
  try {
    libDoc = await PDFDocument.load(buffer);
    isEncrypted = libDoc.isEncrypted;
  } catch (probeErr) {
    const msg = probeErr instanceof Error ? probeErr.message : String(probeErr);
    if (/encrypt/i.test(msg)) {
      isEncrypted = true;
    } else {
      throw probeErr;
    }
  }

  let pageCount = 0;
  let formFieldCount = 0;
  let metadata = {
    title: "(Encrypted or Unavailable)",
    author: "(Encrypted or Unavailable)",
    subject: "(None)",
    creator: "(None)",
    producer: "(None)",
    creationDate: "(None)",
    modificationDate: "(None)",
  };
  let pageSizes: {
    page: number;
    widthPt: number;
    heightPt: number;
    widthIn: number;
    heightIn: number;
    rotationDeg: number;
    orientation: string;
  }[] = [];

  if (libDoc && !isEncrypted) {
    pageCount = libDoc.getPageCount();
    try {
      formFieldCount = libDoc.getForm().getFields().length;
    } catch {
      formFieldCount = 0;
    }

    metadata = {
      title: libDoc.getTitle() || "(None)",
      author: libDoc.getAuthor() || "(None)",
      subject: libDoc.getSubject() || "(None)",
      creator: libDoc.getCreator() || "(None)",
      producer: libDoc.getProducer() || "(None)",
      creationDate: libDoc.getCreationDate()?.toISOString() || "(None)",
      modificationDate: libDoc.getModificationDate()?.toISOString() || "(None)",
    };

    pageSizes = libDoc.getPages().map((p, idx) => {
      const { width, height } = p.getSize();
      const rot = p.getRotation().angle;
      return {
        page: idx + 1,
        widthPt: Math.round(width),
        heightPt: Math.round(height),
        widthIn: Number((width / 72).toFixed(2)),
        heightIn: Number((height / 72).toFixed(2)),
        rotationDeg: rot,
        orientation:
          (rot === 90 || rot === 270 ? height > width : width > height)
            ? "Landscape"
            : "Portrait",
      };
    });
  }

  const fontSet = new Set<string>();
  let embeddedImageCount = 0;
  let linkAnnotationCount = 0;
  let wordCount = 0;
  let medianBodyFontSize = 11;
  let topTerms: { term: string; count: number }[] = [];

  if (!isEncrypted) {
    onProgress?.(25, "Inspecting fonts, embedded images, and text streams...");
    const pdfJs = await loadPdfJsDocument(buffer);
    const pdfjsLib = await getPdfJs();
    const OPS = pdfjsLib.OPS;

    try {
      const structured = await extractStructuredPdfTextFromDoc(
        pdfJs,
        (pct, msg) => onProgress?.(25 + Math.round(pct * 0.55), msg),
        signal
      );
      wordCount = structured.wordCount;
      medianBodyFontSize = structured.medianBodyFontSize;

      for (let p = 1; p <= pdfJs.numPages; p++) {
        throwIfAborted(signal);
        const page = await pdfJs.getPage(p);
        const tc = await page.getTextContent();
        const styles = tc.styles ?? {};
        for (const key of Object.keys(styles)) {
          const fam = styles[key]?.fontFamily;
          fontSet.add(fam ? `${key} (${fam})` : key);
        }

        const opList = await page.getOperatorList();
        const pageImgs = new Set<string>();
        for (let i = 0; i < opList.fnArray.length; i++) {
          const fn = opList.fnArray[i];
          if (fn === OPS.paintImageXObject) {
            pageImgs.add(String(opList.argsArray[i]?.[0] ?? i));
          } else if (fn === OPS.paintInlineImageXObject) {
            pageImgs.add(`inline-${i}`);
          }
        }
        embeddedImageCount += pageImgs.size;

        const annots = await page.getAnnotations();
        linkAnnotationCount += annots.length;
      }

      const fullText = structured.pages.map((p) => p.plainText).join(" ");
      const words = fullText
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

      const freq = new Map<string, number>();
      for (const w of words) {
        freq.set(w, (freq.get(w) ?? 0) + 1);
      }
      topTerms = Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([term, count]) => ({ term, count }));
    } finally {
      await pdfJs.destroy();
    }
  }

  const readingMinutes = wordCount > 0 ? Math.max(1, Math.round(wordCount / 220)) : 0;
  const isLikelyScanned = !isEncrypted && wordCount === 0 && pageCount > 0;

  const reportObj = {
    filename: file.name,
    fileSizeBytes: file.size,
    fileSizeReadable: formatBytes(file.size),
    encrypted: isEncrypted,
    pageCount,
    wordCount,
    estimatedReadingMinutes: readingMinutes,
    likelyScannedOrImageOnly: isLikelyScanned,
    medianBodyFontSizePt: medianBodyFontSize,
    embeddedImageCount,
    annotationAndLinkCount: linkAnnotationCount,
    acroFormFieldCount: formFieldCount,
    detectedFonts: Array.from(fontSet),
    metadata,
    pageDimensions: pageSizes,
    topKeywords: topTerms,
  };

  const mdReport = [
    `# PDF Document Analysis — ${file.name}`,
    ``,
    `- **File Size:** ${formatBytes(file.size)}`,
    `- **Security Status:** ${isEncrypted ? "Password-Protected / Encrypted (unlock via Unlock PDF to inspect text/fonts)" : "Unencrypted"}`,
    `- **Pages:** ${pageCount}`,
    `- **Word Count:** ${isEncrypted ? "Unavailable (encrypted)" : `${wordCount.toLocaleString()} (~${readingMinutes} min read)`}`,
    `- **Likely Scanned / Image-Only:** ${isEncrypted ? "Unknown (encrypted)" : isLikelyScanned ? "Yes (consider OCR PDF)" : "No (selectable text detected)"}`,
    `- **Embedded Images:** ${embeddedImageCount}`,
    `- **Annotations / Links:** ${linkAnnotationCount}`,
    `- **Median Body Font Size:** ${medianBodyFontSize} pt`,
    `- **Interactive Form Fields:** ${formFieldCount}`,
    ``,
    `## Metadata`,
    `- Title: ${metadata.title}`,
    `- Author: ${metadata.author}`,
    `- Subject: ${metadata.subject}`,
    `- Creator: ${metadata.creator}`,
    `- Producer: ${metadata.producer}`,
    `- Created: ${metadata.creationDate}`,
    `- Modified: ${metadata.modificationDate}`,
    ``,
    `## Fonts Detected (${fontSet.size})`,
    ...(fontSet.size > 0
      ? Array.from(fontSet).map((f) => `- ${f}`)
      : ["- None detected"]),
    ``,
    `## Top Frequent Terms`,
    ...(topTerms.length > 0
      ? topTerms.map((t) => `- ${t.term}: ${t.count}`)
      : ["- No extractable words"]),
    ``,
    `## Page Dimensions`,
    ...pageSizes.map(
      (ps) =>
        `- Page ${ps.page}: ${ps.widthIn}" × ${ps.heightIn}" (${ps.widthPt}×${ps.heightPt} pt, ${ps.orientation}${ps.rotationDeg ? `, rotated ${ps.rotationDeg}°` : ""})`
    ),
  ].join("\n");

  const mdBlob = new Blob([mdReport], { type: "text/markdown;charset=utf-8" });
  const jsonBlob = new Blob([JSON.stringify(reportObj, null, 2)], {
    type: "application/json",
  });

  onProgress?.(100, "Analysis complete");

  return {
    primaryBlob: mdBlob,
    primaryFilename: `${stripExtension(file.name)}-analysis.md`,
    summary: isEncrypted
      ? `Encrypted PDF (${pageCount} page(s), ${formatBytes(file.size)}). Unlock first to inspect fonts and word counts.`
      : `Analyzed ${pageCount} page(s), ${wordCount.toLocaleString()} words, ${embeddedImageCount} image(s), ${fontSet.size} font signature(s), and ${formFieldCount} form field(s).`,
    textPreview: mdReport,
    stats: [
      { label: "Pages", value: String(pageCount) },
      { label: "Words", value: isEncrypted ? "Encrypted" : wordCount.toLocaleString() },
      { label: "Images / Fonts", value: `${embeddedImageCount} / ${fontSet.size}` },
      { label: "Form Fields", value: String(formFieldCount) },
    ],
    items: [
      {
        name: `${stripExtension(file.name)}-analysis.json`,
        blob: jsonBlob,
        meta: `JSON Report · ${formatBytes(jsonBlob.size)}`,
      },
    ],
  };
}
