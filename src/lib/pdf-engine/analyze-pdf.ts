import { extractStructuredPdfText } from "./pdf-text-extractor";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { loadPdfLibChecked, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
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
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(10, "Reading PDF bytes and signature...");
  const buffer = await readValidPdfBuffer(file);
  const libDoc = await loadPdfLibChecked(buffer, { allowEncrypted: true });
  const pdfJs = await loadPdfJsDocument(buffer);

  const pageCount = libDoc.getPageCount();
  const formFields = libDoc.getForm().getFields();

  const metadata = {
    title: libDoc.getTitle() || "(None)",
    author: libDoc.getAuthor() || "(None)",
    subject: libDoc.getSubject() || "(None)",
    creator: libDoc.getCreator() || "(None)",
    producer: libDoc.getProducer() || "(None)",
    creationDate: libDoc.getCreationDate()?.toISOString() || "(None)",
    modificationDate: libDoc.getModificationDate()?.toISOString() || "(None)",
  };

  const pageSizes = libDoc.getPages().map((p, idx) => {
    const { width, height } = p.getSize();
    return {
      page: idx + 1,
      widthPt: Math.round(width),
      heightPt: Math.round(height),
      widthIn: Number((width / 72).toFixed(2)),
      heightIn: Number((height / 72).toFixed(2)),
      orientation: width > height ? "Landscape" : "Portrait",
    };
  });

  // Collect fonts across pages
  const fontSet = new Set<string>();
  for (let p = 1; p <= pageCount; p++) {
    const page = await pdfJs.getPage(p);
    const tc = await page.getTextContent();
    const styles = tc.styles ?? {};
    for (const key of Object.keys(styles)) {
      const fam = styles[key]?.fontFamily;
      fontSet.add(fam ? `${key} (${fam})` : key);
    }
  }
  await pdfJs.destroy();

  const structured = await extractStructuredPdfText(buffer, onProgress);
  const fullText = structured.pages.map((p) => p.plainText).join(" ");
  const words = fullText
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));

  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const topTerms = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([term, count]) => ({ term, count }));

  const readingMinutes = Math.max(1, Math.round(structured.wordCount / 220));
  const isLikelyScanned = structured.wordCount === 0 && pageCount > 0;

  const reportObj = {
    filename: file.name,
    fileSizeBytes: file.size,
    fileSizeReadable: formatBytes(file.size),
    pageCount,
    wordCount: structured.wordCount,
    estimatedReadingMinutes: readingMinutes,
    likelyScannedOrImageOnly: isLikelyScanned,
    medianBodyFontSizePt: structured.medianBodyFontSize,
    acroFormFieldCount: formFields.length,
    detectedFonts: Array.from(fontSet),
    metadata,
    pageDimensions: pageSizes,
    topKeywords: topTerms,
  };

  const mdReport = [
    `# PDF Document Analysis — ${file.name}`,
    ``,
    `- **File Size:** ${formatBytes(file.size)}`,
    `- **Pages:** ${pageCount}`,
    `- **Word Count:** ${structured.wordCount.toLocaleString()} (~${readingMinutes} min read)`,
    `- **Likely Scanned / Image-Only:** ${isLikelyScanned ? "Yes (consider OCR PDF)" : "No (selectable text detected)"}`,
    `- **Median Body Font Size:** ${structured.medianBodyFontSize} pt`,
    `- **Interactive Form Fields:** ${formFields.length}`,
    ``,
    `## Metadata`,
    `- Title: ${metadata.title}`,
    `- Author: ${metadata.author}`,
    `- Creator: ${metadata.creator}`,
    `- Producer: ${metadata.producer}`,
    `- Created: ${metadata.creationDate}`,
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
        `- Page ${ps.page}: ${ps.widthIn}" × ${ps.heightIn}" (${ps.widthPt}×${ps.heightPt} pt, ${ps.orientation})`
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
    summary: `Analyzed ${pageCount} page(s), ${structured.wordCount.toLocaleString()} words, ${fontSet.size} font signature(s), and ${formFields.length} form field(s).`,
    textPreview: mdReport,
    stats: [
      { label: "Pages", value: String(pageCount) },
      { label: "Words", value: structured.wordCount.toLocaleString() },
      { label: "Fonts", value: String(fontSet.size) },
      { label: "Form Fields", value: String(formFields.length) },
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
