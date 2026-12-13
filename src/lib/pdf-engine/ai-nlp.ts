import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { extractStructuredPdfText, type ExtractedDocument } from "./pdf-text-extractor";
import { readValidPdfBuffer } from "./shared";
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
  "not", "but", "use", "using", "you", "its", "any", "per", "has", "had", "would",
]);

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 420);
}

export function summarizeExtractedLocally(
  extracted: ExtractedDocument,
  mode: "concise" | "detailed" | "bullets" = "detailed"
): { markdown: string; sentenceCount: number } {
  const allParagraphs = extracted.pages.flatMap((p) =>
    p.paragraphs.map((para) => ({ ...para, pageNumber: p.pageNumber }))
  );

  const headings = allParagraphs
    .filter(
      (p) =>
        p.avgFontSize / Math.max(8, extracted.medianBodyFontSize) >= 1.15 &&
        p.text.length < 160
    )
    .map((p) => p.text)
    .slice(0, 12);

  const fullText = allParagraphs.map((p) => p.text).join(" ");
  const sentences = splitSentences(fullText);

  if (sentences.length === 0) {
    return {
      markdown:
        "No selectable sentences were found in this PDF. If this is a scanned document, run it through OCR PDF first.",
      sentenceCount: 0,
    };
  }

  const tf = new Map<string, number>();
  for (const w of tokenizeWords(fullText)) {
    tf.set(w, (tf.get(w) ?? 0) + 1);
  }

  const scored = sentences.map((sentence, idx) => {
    const words = tokenizeWords(sentence);
    const freqScore =
      words.reduce((sum, w) => sum + (tf.get(w) ?? 0), 0) /
      Math.max(1, words.length);
    const posBonus = idx < 3 ? 1.35 : idx > sentences.length - 3 ? 1.15 : 1.0;
    const numericBonus = /\d+%|\$\d+|\d{4}/.test(sentence) ? 1.18 : 1.0;
    return {
      sentence,
      idx,
      score: freqScore * posBonus * numericBonus,
    };
  });

  const targetCount =
    mode === "concise" ? 5 : mode === "bullets" ? 10 : Math.min(12, Math.max(6, Math.ceil(sentences.length * 0.25)));

  const topSelected = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.idx - b.idx);

  const topKeywords = Array.from(tf.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);

  const lines: string[] = [
    `# Document Summary`,
    ``,
    `**Method:** Local Extractive NLP (100% browser-based) · **Pages:** ${extracted.pageCount} · **Words:** ${extracted.wordCount.toLocaleString()}`,
    ``,
    topKeywords.length > 0 ? `**Key Topics:** ${topKeywords.join(", ")}` : "",
    ``,
    `## Key Takeaways`,
    ...topSelected.map((s) => `- ${s.sentence}`),
  ];

  if (headings.length > 0) {
    lines.push("", "## Document Outline", ...headings.map((h) => `- ${h}`));
  }

  return {
    markdown: lines.filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n"),
    sentenceCount: topSelected.length,
  };
}

async function tryCloudAiEndpoint(payload: {
  task: "summarize" | "notes" | "chat" | "translate";
  text: string;
  question?: string;
  targetLanguage?: string;
  style?: string;
  apiKey?: string;
}): Promise<{ ok: true; text: string; provider: string } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/ai/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      result?: string;
      provider?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.result) {
      return { ok: false, error: data.error || "Cloud AI service unavailable." };
    }
    return { ok: true, text: data.result, provider: data.provider || "AI" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error contacting AI endpoint.",
    };
  }
}

export async function summarizePdfTool(
  file: File,
  options: {
    mode?: "concise" | "detailed" | "bullets";
    engine?: "local" | "cloud";
    apiKey?: string;
  } = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress);
  if (extracted.wordCount === 0) {
    throw new Error(
      "No selectable text was found in this PDF. Run scanned documents through OCR PDF first."
    );
  }

  const baseName = stripExtension(file.name);
  const rawText = extracted.pages
    .map((p) => `[Page ${p.pageNumber}]\n${p.plainText}`)
    .join("\n\n");

  let summaryMarkdown = "";
  let engineLabel = "Local Extractive NLP";

  if (options.engine === "cloud") {
    onProgress?.(85, "Generating AI summary...");
    const cloud = await tryCloudAiEndpoint({
      task: "summarize",
      text: rawText.slice(0, 48000),
      style: options.mode ?? "detailed",
      apiKey: options.apiKey,
    });
    if (cloud.ok) {
      summaryMarkdown = cloud.text;
      engineLabel = `Cloud AI (${cloud.provider})`;
    } else {
      throw new Error(cloud.error);
    }
  } else {
    onProgress?.(85, "Running local extractive summarization...");
    summaryMarkdown = summarizeExtractedLocally(extracted, options.mode).markdown;
  }

  const mdBlob = new Blob([summaryMarkdown], {
    type: "text/markdown;charset=utf-8",
  });
  const txtBlob = new Blob([summaryMarkdown.replace(/^#+\s*/gm, "")], {
    type: "text/plain;charset=utf-8",
  });

  onProgress?.(100, "Summary ready");

  return {
    primaryBlob: mdBlob,
    primaryFilename: `${baseName}-summary.md`,
    summary: `Generated summary for ${extracted.pageCount} page(s) (${extracted.wordCount.toLocaleString()} words) using ${engineLabel}.`,
    textPreview: summaryMarkdown,
    stats: [
      { label: "Engine", value: engineLabel },
      { label: "Source Pages", value: String(extracted.pageCount) },
      { label: "Source Words", value: extracted.wordCount.toLocaleString() },
    ],
    items: [
      {
        name: `${baseName}-summary.txt`,
        blob: txtBlob,
        meta: `Plain Text · ${formatBytes(txtBlob.size)}`,
      },
    ],
  };
}

export async function pdfToNotesTool(
  file: File,
  options: { engine?: "local" | "cloud"; apiKey?: string } = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress);
  if (extracted.wordCount === 0) {
    throw new Error(
      "No selectable text detected. Run scanned lecture slides through OCR PDF first."
    );
  }

  const baseName = stripExtension(file.name);
  let notesMarkdown = "";
  let engineLabel = "Local Study Outline Engine";

  if (options.engine === "cloud") {
    onProgress?.(85, "Generating structured study notes via AI...");
    const cloud = await tryCloudAiEndpoint({
      task: "notes",
      text: extracted.pages.map((p) => p.plainText).join("\n\n").slice(0, 48000),
      apiKey: options.apiKey,
    });
    if (!cloud.ok) throw new Error(cloud.error);
    notesMarkdown = cloud.text;
    engineLabel = `Cloud AI (${cloud.provider})`;
  } else {
    onProgress?.(85, "Structuring study headings and definitions...");
    const bodySize = extracted.medianBodyFontSize;
    const sections: string[] = [
      `# Study Notes: ${baseName}`,
      ``,
      `> Generated locally from ${extracted.pageCount} pages (${extracted.wordCount.toLocaleString()} words)`,
      ``,
    ];

    for (const page of extracted.pages) {
      const pageLines: string[] = [];
      for (const para of page.paragraphs) {
        const ratio = para.avgFontSize / Math.max(8, bodySize);
        if (ratio >= 1.25 && para.text.length < 140) {
          pageLines.push(`\n## ${para.text} *(p. ${page.pageNumber})*`);
        } else if (para.isBullet) {
          pageLines.push(`- ${para.text.replace(/^[•●▪◦‣\-–—*]\s+/, "")}`);
        } else {
          const firstSentence = splitSentences(para.text)[0] || para.text.slice(0, 220);
          pageLines.push(`- ${firstSentence}`);
        }
      }
      if (pageLines.length > 0) {
        sections.push(...pageLines);
      }
    }

    const summary = summarizeExtractedLocally(extracted, "bullets").markdown;
    sections.push("", "---", "", summary);
    notesMarkdown = sections.join("\n");
  }

  const mdBlob = new Blob([notesMarkdown], { type: "text/markdown;charset=utf-8" });
  const docx = new Document({
    creator: "PDF-Converter7 Notes",
    sections: [
      {
        children: notesMarkdown.split("\n").map((line) => {
          if (line.startsWith("# ")) {
            return new Paragraph({
              heading: HeadingLevel.HEADING_1,
              children: [new TextRun({ text: line.slice(2), bold: true })],
            });
          }
          if (line.startsWith("## ")) {
            return new Paragraph({
              heading: HeadingLevel.HEADING_2,
              children: [new TextRun({ text: line.slice(3), bold: true })],
            });
          }
          return new Paragraph({
            children: [new TextRun(line.replace(/^- /, "• "))],
          });
        }),
      },
    ],
  });
  const docxBlob = await Packer.toBlob(docx);

  onProgress?.(100, "Study notes ready");

  return {
    primaryBlob: mdBlob,
    primaryFilename: `${baseName}-notes.md`,
    summary: `Created structured study notes from ${extracted.pageCount} page(s) via ${engineLabel}.`,
    textPreview: notesMarkdown,
    stats: [
      { label: "Engine", value: engineLabel },
      { label: "Pages", value: String(extracted.pageCount) },
      { label: "Notes Size", value: formatBytes(mdBlob.size) },
    ],
    items: [
      {
        name: `${baseName}-notes.docx`,
        blob: docxBlob,
        meta: `Word Study Guide · ${formatBytes(docxBlob.size)}`,
      },
    ],
  };
}

export interface PdfChunk {
  pageNumber: number;
  text: string;
}

export async function indexPdfPagesForChat(file: File): Promise<{
  chunks: PdfChunk[];
  wordCount: number;
  pageCount: number;
}> {
  const buf = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buf);
  const chunks = extracted.pages
    .map((p) => ({
      pageNumber: p.pageNumber,
      text: p.plainText.trim(),
    }))
    .filter((c) => c.text.length > 0);
  return {
    chunks,
    wordCount: extracted.wordCount,
    pageCount: extracted.pageCount,
  };
}

export async function askPdfQuestion(
  chunks: PdfChunk[],
  question: string,
  options: { engine?: "local" | "cloud"; apiKey?: string } = {}
): Promise<{
  answer: string;
  citations: { pageNumber: number; excerpt: string }[];
  engineUsed: string;
}> {
  const q = question.trim();
  if (!q) {
    throw new Error("Please enter a question about your PDF.");
  }
  if (chunks.length === 0) {
    throw new Error("No selectable text is available in this PDF to answer questions.");
  }

  const queryTerms = tokenizeWords(q);
  const scored = chunks
    .map((chunk) => {
      const lower = chunk.text.toLowerCase();
      let score = 0;
      for (const t of queryTerms) {
        const matches = lower.split(t).length - 1;
        score += matches * (1 + t.length * 0.1);
      }
      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score);

  const topChunks = (scored[0]?.score > 0 ? scored.slice(0, 4) : scored.slice(0, 2)).map(
    (s) => s.chunk
  );

  const citations = topChunks.map((c) => {
    const sentences = splitSentences(c.text);
    const bestSent =
      sentences.find((s) =>
        queryTerms.some((t) => s.toLowerCase().includes(t))
      ) || c.text.slice(0, 280);
    return {
      pageNumber: c.pageNumber,
      excerpt: bestSent,
    };
  });

  if (options.engine === "cloud") {
    const context = topChunks
      .map((c) => `[Page ${c.pageNumber}]\n${c.text.slice(0, 4000)}`)
      .join("\n\n");
    const cloud = await tryCloudAiEndpoint({
      task: "chat",
      text: context,
      question: q,
      apiKey: options.apiKey,
    });
    if (!cloud.ok) {
      throw new Error(cloud.error);
    }
    return {
      answer: cloud.text,
      citations,
      engineUsed: `Cloud AI (${cloud.provider})`,
    };
  }

  if (scored[0]?.score === 0) {
    return {
      answer: `I could not find exact matches for "${q}" inside the local document text. Below are opening excerpts from the PDF—or switch to Cloud AI mode if configured for broader semantic synthesis.`,
      citations,
      engineUsed: "Local BM25 Passage Retrieval",
    };
  }

  const combinedAnswer = citations
    .map((c) => `• (Page ${c.pageNumber}) ${c.excerpt}`)
    .join("\n\n");

  return {
    answer: `Based on the closest matching passages in your PDF:\n\n${combinedAnswer}`,
    citations,
    engineUsed: "Local BM25 Passage Retrieval",
  };
}

export async function translatePdfTool(
  file: File,
  options: {
    targetLanguage: string; // e.g. "es", "fr", "de", "ar", "ur", "hi", "zh", "pt"
    targetLanguageName?: string;
    apiKey?: string;
  },
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress);
  if (extracted.wordCount === 0) {
    throw new Error(
      "No selectable text detected in this PDF. Run scanned files through OCR PDF first before translating."
    );
  }

  const targetCode = options.targetLanguage || "es";
  const targetName = options.targetLanguageName || targetCode.toUpperCase();
  const baseName = stripExtension(file.name);

  let translatedPages: string[] = [];
  let methodUsed = "";

  // 1. Try Chrome built-in on-device Translator API when available in the user's browser
  const globalAny = globalThis as unknown as {
    Translator?: {
      availability?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
      create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<{
        translate: (input: string) => Promise<string>;
        destroy?: () => void;
      }>;
    };
  };

  if (typeof globalAny.Translator?.create === "function") {
    try {
      onProgress?.(78, `Translating on-device to ${targetName}...`);
      const translator = await globalAny.Translator.create({
        sourceLanguage: "en",
        targetLanguage: targetCode,
      });
      for (const page of extracted.pages) {
        const t = page.plainText
          ? await translator.translate(page.plainText)
          : "";
        translatedPages.push(`=== Page ${page.pageNumber} ===\n\n${t}`);
      }
      translator.destroy?.();
      methodUsed = "On-Device Browser Translator";
    } catch {
      translatedPages = [];
    }
  }

  // 2. Otherwise use secure server AI translation endpoint (or user-provided session API key)
  if (translatedPages.length === 0) {
    onProgress?.(82, `Translating document to ${targetName}...`);
    const rawText = extracted.pages
      .map((p) => `=== Page ${p.pageNumber} ===\n\n${p.plainText}`)
      .join("\n\n");

    const cloud = await tryCloudAiEndpoint({
      task: "translate",
      text: rawText.slice(0, 48000),
      targetLanguage: targetName,
      apiKey: options.apiKey,
    });

    if (!cloud.ok) {
      throw new Error(cloud.error);
    }
    translatedPages = [cloud.text];
    methodUsed = `AI Translation (${cloud.provider})`;
  }

  const finalText = translatedPages.join("\n\n").trim();
  const txtBlob = new Blob([finalText], { type: "text/plain;charset=utf-8" });

  const docx = new Document({
    creator: "PDF-Converter7 Translator",
    sections: [
      {
        children: finalText.split(/\r?\n\r?\n+/).map(
          (para) =>
            new Paragraph({
              spacing: { after: 140 },
              children: [new TextRun(para)],
            })
        ),
      },
    ],
  });
  const docxBlob = await Packer.toBlob(docx);

  onProgress?.(100, "Translation complete");

  return {
    primaryBlob: docxBlob,
    primaryFilename: `${baseName}-${targetCode}.docx`,
    summary: `Translated ${extracted.pageCount} page(s) to ${targetName} via ${methodUsed}.`,
    textPreview: finalText.slice(0, 2500),
    stats: [
      { label: "Target Language", value: targetName },
      { label: "Method", value: methodUsed },
      { label: "DOCX Size", value: formatBytes(docxBlob.size) },
    ],
    items: [
      {
        name: `${baseName}-${targetCode}.txt`,
        blob: txtBlob,
        meta: `Plain Text · ${formatBytes(txtBlob.size)}`,
      },
    ],
  };
}
