import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { extractStructuredPdfText, type ExtractedDocument } from "./pdf-text-extractor";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import { isRtlText } from "./unicode-fonts";

const STOPWORDS = new Set([
  "the", "and", "for", "that", "with", "this", "from", "your", "have", "are",
  "was", "were", "will", "into", "such", "also", "been", "more", "than", "when",
  "which", "their", "about", "what", "each", "only", "they", "over", "can", "all",
  "not", "but", "use", "using", "you", "its", "any", "per", "has", "had", "would",
]);

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?۔؟])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.length <= 460);
}

function markdownToDocxBlob(markdown: string, title: string, isRtl = false): Promise<Blob> {
  const lines = markdown.split("\n");
  const children: Paragraph[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;
    const lineRtl = isRtl || isRtlText(line);

    if (line.startsWith("# ")) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          bidirectional: lineRtl || undefined,
          spacing: { before: 220, after: 100 },
          children: [
            new TextRun({
              text: line.slice(2).replace(/\*\*/g, ""),
              bold: true,
              rightToLeft: lineRtl || undefined,
            }),
          ],
        })
      );
    } else if (line.startsWith("## ")) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          bidirectional: lineRtl || undefined,
          spacing: { before: 180, after: 80 },
          children: [
            new TextRun({
              text: line.slice(3).replace(/\*\*/g, "").replace(/\*(.*?)\*/g, "$1"),
              bold: true,
              rightToLeft: lineRtl || undefined,
            }),
          ],
        })
      );
    } else if (line.startsWith("- ") || line.startsWith("• ")) {
      const content = line.slice(2).replace(/\*\*(.*?)\*\*/g, "$1");
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          bidirectional: lineRtl || undefined,
          spacing: { after: 80, line: 276 },
          children: [
            new TextRun({
              text: content,
              rightToLeft: lineRtl || undefined,
            }),
          ],
        })
      );
    } else if (line === "---") {
      continue;
    } else {
      const clean = line.replace(/^>\s*/, "").replace(/\*\*(.*?)\*\*/g, "$1");
      children.push(
        new Paragraph({
          bidirectional: lineRtl || undefined,
          spacing: { after: 110, line: 276 },
          children: [
            new TextRun({
              text: clean,
              rightToLeft: lineRtl || undefined,
            }),
          ],
        })
      );
    }
  }

  const doc = new Document({
    creator: "PDF-Converter7",
    title,
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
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
    .map((p) => `${p.text} *(p. ${p.pageNumber})*`)
    .slice(0, 14);

  const pageSentences: { sentence: string; pageNumber: number; idx: number }[] = [];
  let seqIdx = 0;
  for (const para of allParagraphs) {
    for (const s of splitSentences(para.text)) {
      pageSentences.push({ sentence: s, pageNumber: para.pageNumber, idx: seqIdx++ });
    }
  }

  if (pageSentences.length === 0) {
    return {
      markdown:
        "No selectable sentences were found in this PDF. If this is a scanned document, run it through OCR PDF first.",
      sentenceCount: 0,
    };
  }

  const fullText = allParagraphs.map((p) => p.text).join(" ");
  const tf = new Map<string, number>();
  for (const w of tokenizeWords(fullText)) {
    tf.set(w, (tf.get(w) ?? 0) + 1);
  }

  const scored = pageSentences.map((item) => {
    const words = tokenizeWords(item.sentence);
    const freqScore =
      words.reduce((sum, w) => sum + (tf.get(w) ?? 0), 0) / Math.max(1, words.length);
    const posBonus =
      item.idx < 3 ? 1.35 : item.idx > pageSentences.length - 3 ? 1.15 : 1.0;
    const numericBonus = /\d+%|\$\d+|\d{4}/.test(item.sentence) ? 1.18 : 1.0;
    return {
      ...item,
      score: freqScore * posBonus * numericBonus,
    };
  });

  const targetCount =
    mode === "concise"
      ? 4
      : mode === "bullets"
        ? 9
        : Math.min(14, Math.max(6, Math.ceil(pageSentences.length * 0.25)));

  const topSelected = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.idx - b.idx);

  const topKeywords = Array.from(tf.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);

  const overviewSentences = topSelected.slice(0, Math.min(3, topSelected.length));
  const detailBullets = topSelected;

  const lines: string[] = [
    `# Document Summary`,
    ``,
    `**Method:** Local Extractive NLP (100% browser-based) · **Pages:** ${extracted.pageCount} · **Words:** ${extracted.wordCount.toLocaleString()}`,
    ``,
    topKeywords.length > 0 ? `**Key Topics:** ${topKeywords.join(", ")}` : "",
    ``,
    `## Executive Overview`,
    overviewSentences.map((s) => `${s.sentence} *(p. ${s.pageNumber})*`).join(" "),
    ``,
    `## Key Takeaways`,
    ...detailBullets.map((s) => `- ${s.sentence} *(p. ${s.pageNumber})*`),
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
  history?: { role: "user" | "assistant"; text: string }[];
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
    cloudConsent?: boolean;
  } = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress, signal);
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
    if (options.cloudConsent === false) {
      throw new Error(
        "Cloud AI requires explicit consent before transmitting extracted text over HTTPS. Check the consent box or switch to Local Offline Mode."
      );
    }
    throwIfAborted(signal);
    onProgress?.(84, "Generating Cloud AI summary...");
    const cloud = await tryCloudAiEndpoint({
      task: "summarize",
      text: rawText.slice(0, 56000),
      style: options.mode ?? "detailed",
      apiKey: options.apiKey,
    });
    if (!cloud.ok) throw new Error(cloud.error);
    summaryMarkdown = cloud.text;
    engineLabel = `Cloud AI (${cloud.provider})`;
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
  const docxBlob = await markdownToDocxBlob(summaryMarkdown, `${baseName} Summary`);

  onProgress?.(100, "Summary ready");

  return {
    primaryBlob: mdBlob,
    primaryFilename: `${baseName}-summary.md`,
    summary: `Generated ${options.mode ?? "detailed"} summary for ${extracted.pageCount} page(s) (${extracted.wordCount.toLocaleString()} words) using ${engineLabel}.`,
    textPreview: summaryMarkdown,
    stats: [
      { label: "Engine", value: engineLabel },
      { label: "Source Pages", value: String(extracted.pageCount) },
      { label: "Source Words", value: extracted.wordCount.toLocaleString() },
    ],
    items: [
      {
        name: `${baseName}-summary.docx`,
        blob: docxBlob,
        meta: `Word Document · ${formatBytes(docxBlob.size)}`,
      },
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
  options: { engine?: "local" | "cloud"; apiKey?: string; cloudConsent?: boolean } = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress, signal);
  if (extracted.wordCount === 0) {
    throw new Error(
      "No selectable text detected. Run scanned lecture slides through OCR PDF first."
    );
  }

  const baseName = stripExtension(file.name);
  let notesMarkdown = "";
  let engineLabel = "Local Study Outline Engine";

  if (options.engine === "cloud") {
    if (options.cloudConsent === false) {
      throw new Error(
        "Cloud AI requires explicit consent before transmitting extracted text over HTTPS. Check the consent box or use Local Mode."
      );
    }
    throwIfAborted(signal);
    onProgress?.(85, "Generating structured study notes via AI...");
    const cloud = await tryCloudAiEndpoint({
      task: "notes",
      text: extracted.pages
        .map((p) => `[Page ${p.pageNumber}]\n${p.plainText}`)
        .join("\n\n")
        .slice(0, 56000),
      apiKey: options.apiKey,
    });
    if (!cloud.ok) throw new Error(cloud.error);
    notesMarkdown = cloud.text;
    engineLabel = `Cloud AI (${cloud.provider})`;
  } else {
    onProgress?.(85, "Building Cornell-style study notes and key terms...");
    const bodySize = extracted.medianBodyFontSize;

    const definitions: string[] = [];
    const headingTopics: string[] = [];
    const outlineLines: string[] = [];

    for (const page of extracted.pages) {
      for (const para of page.paragraphs) {
        const ratio = para.avgFontSize / Math.max(8, bodySize);
        if (ratio >= 1.2 && para.text.length < 140) {
          headingTopics.push(para.text);
          outlineLines.push(`\n## ${para.text} *(p. ${page.pageNumber})*`);
          continue;
        }

        // Detect explicit glossary/definition patterns ("Term: Explanation" or "Term — Explanation")
        const defMatch = para.text.match(/^([A-Z][A-Za-z0-9\s/-]{2,40})(?::|\s[—–-]\s)\s*(.{15,240})/);
        if (defMatch && definitions.length < 12) {
          definitions.push(`- **${defMatch[1].trim()}:** ${defMatch[2].trim()} *(p. ${page.pageNumber})*`);
        }

        if (para.isBullet) {
          outlineLines.push(`- ${para.text.replace(/^[•●▪◦‣\-–—*]\s+/, "")} *(p. ${page.pageNumber})*`);
        } else {
          const sentences = splitSentences(para.text);
          const pick = sentences[0] || para.text.slice(0, 220);
          outlineLines.push(`- ${pick} *(p. ${page.pageNumber})*`);
        }
      }
    }

    const summary = summarizeExtractedLocally(extracted, "concise");
    const reviewQuestions = headingTopics
      .slice(0, 6)
      .map((h) => `- Explain the core principles and takeaways of "${h}".`);

    const sections: string[] = [
      `# Study Notes: ${baseName}`,
      ``,
      `> Generated locally from ${extracted.pageCount} pages (${extracted.wordCount.toLocaleString()} words)`,
    ];

    if (definitions.length > 0) {
      sections.push("", "## Key Terms & Definitions", ...definitions);
    }
    sections.push("", "## Structured Outline", ...outlineLines);
    if (reviewQuestions.length > 0) {
      sections.push("", "## Review Questions", ...reviewQuestions);
    }
    sections.push("", "---", "", summary.markdown);

    notesMarkdown = sections.join("\n");
  }

  const mdBlob = new Blob([notesMarkdown], { type: "text/markdown;charset=utf-8" });
  const docxBlob = await markdownToDocxBlob(notesMarkdown, `Study Notes: ${baseName}`);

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

  // Split long pages into overlapping ~1,100-char chunks for fine-grained BM25 retrieval
  const chunks: PdfChunk[] = [];
  for (const p of extracted.pages) {
    const raw = p.plainText.trim();
    if (!raw) continue;
    if (raw.length <= 1200) {
      chunks.push({ pageNumber: p.pageNumber, text: raw });
      continue;
    }
    let start = 0;
    while (start < raw.length) {
      const end = Math.min(raw.length, start + 1100);
      chunks.push({ pageNumber: p.pageNumber, text: raw.slice(start, end) });
      if (end >= raw.length) break;
      start = end - 180;
    }
  }

  return {
    chunks,
    wordCount: extracted.wordCount,
    pageCount: extracted.pageCount,
  };
}

export async function askPdfQuestion(
  chunks: PdfChunk[],
  question: string,
  options: {
    engine?: "local" | "cloud";
    apiKey?: string;
    cloudConsent?: boolean;
    history?: { role: "user" | "assistant"; text: string }[];
  } = {}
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

  const queryTerms = Array.from(new Set(tokenizeWords(q)));
  const chunkTokenLists = chunks.map((c) => tokenizeWords(c.text));
  const avgLen =
    chunkTokenLists.reduce((sum, toks) => sum + toks.length, 0) /
    Math.max(1, chunkTokenLists.length);

  // Genuine BM25 retrieval scoring
  const k1 = 1.5;
  const b = 0.75;
  const N = chunks.length;

  const df = new Map<string, number>();
  for (const term of queryTerms) {
    let count = 0;
    for (const toks of chunkTokenLists) {
      if (toks.includes(term)) count += 1;
    }
    df.set(term, count);
  }

  const scored = chunks
    .map((chunk, idx) => {
      const toks = chunkTokenLists[idx];
      const dl = Math.max(1, toks.length);
      let score = 0;

      for (const term of queryTerms) {
        let tf = 0;
        for (const t of toks) {
          if (t === term) tf += 1;
        }
        if (tf === 0) continue;
        const nq = df.get(term) ?? 0;
        const idf = Math.log((N - nq + 0.5) / (nq + 0.5) + 1);
        const norm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / Math.max(1, avgLen))));
        score += idf * norm;
      }

      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score);

  const matched = scored.filter((s) => s.score > 0);
  const topChunks = (matched.length > 0 ? matched.slice(0, 4) : scored.slice(0, 3)).map(
    (s) => s.chunk
  );

  // Deduplicate page citations while preserving best matching excerpt
  const citations: { pageNumber: number; excerpt: string }[] = [];
  if (matched.length > 0) {
    for (const s of matched.slice(0, 5)) {
      const sentences = splitSentences(s.chunk.text);
      const bestSent =
        sentences.find((sent) =>
          queryTerms.some((t) => sent.toLowerCase().includes(t))
        ) || s.chunk.text.slice(0, 280);
      if (!citations.some((c) => c.pageNumber === s.chunk.pageNumber && c.excerpt === bestSent)) {
        citations.push({ pageNumber: s.chunk.pageNumber, excerpt: bestSent });
      }
      if (citations.length >= 4) break;
    }
  }

  if (options.engine === "cloud") {
    if (options.cloudConsent === false) {
      throw new Error(
        "Cloud AI requires explicit consent before transmitting document passages over HTTPS."
      );
    }
    const context = topChunks
      .map((c) => `[Page ${c.pageNumber}]\n${c.text.slice(0, 3500)}`)
      .join("\n\n");
    const cloud = await tryCloudAiEndpoint({
      task: "chat",
      text: context,
      question: q,
      history: options.history?.slice(-6),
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

  if (matched.length === 0) {
    return {
      answer: `I could not find information matching "${q}" in the uploaded PDF. Verify your keywords or switch to Cloud AI mode (if configured) for broader semantic phrasing.`,
      citations: [],
      engineUsed: "Local BM25 Retrieval",
    };
  }

  const combinedAnswer = citations
    .map((c) => `• (Page ${c.pageNumber}) ${c.excerpt}`)
    .join("\n\n");

  return {
    answer: `Based on the closest matching passages in your PDF:\n\n${combinedAnswer}`,
    citations,
    engineUsed: "Local BM25 Retrieval",
  };
}

export async function translatePdfTool(
  file: File,
  options: {
    targetLanguage: string; // e.g. "es", "fr", "de", "ar", "ur", "hi", "zh", "pt"
    targetLanguageName?: string;
    sourceLanguage?: string;
    apiKey?: string;
    cloudConsent?: boolean;
  },
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const buffer = await readValidPdfBuffer(file);
  const extracted = await extractStructuredPdfText(buffer, onProgress, signal);
  if (extracted.wordCount === 0) {
    throw new Error(
      "No selectable text detected in this PDF. Run scanned files through OCR PDF first before translating."
    );
  }

  const targetCode = options.targetLanguage || "es";
  const sourceCode = options.sourceLanguage || "en";
  const targetName = options.targetLanguageName || targetCode.toUpperCase();
  const baseName = stripExtension(file.name);
  const isTargetRtl = targetCode === "ar" || targetCode === "ur";

  const translatedPages: string[] = [];
  const failedPages: number[] = [];
  let methodUsed = "";

  // 1. Try Chrome built-in on-device Translator API when available
  const globalAny = globalThis as unknown as {
    Translator?: {
      availability?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
      create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<{
        translate: (input: string) => Promise<string>;
        destroy?: () => void;
      }>;
    };
  };

  let onDeviceFailureReason = "";
  if (typeof globalAny.Translator?.create === "function") {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const pair = { sourceLanguage: sourceCode, targetLanguage: targetCode };
      if (typeof globalAny.Translator.availability === "function") {
        const avail = await globalAny.Translator.availability(pair);
        if (avail === "unavailable") {
          throw new Error(`On-device ${targetName} language pack is unavailable in this browser.`);
        }
      }
      onProgress?.(72, `Loading on-device ${targetName} translator...`);
      const createPromise = globalAny.Translator.create(pair);
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () =>
            reject(
              new Error(
                `On-device ${targetName} translation pack took too long to load (timed out after 15s).`
              )
            ),
          15000
        );
      });
      const translator = await Promise.race([createPromise, timeoutPromise]);
      clearTimeout(timeoutId);
      onProgress?.(76, `Translating on-device to ${targetName}...`);
      for (const page of extracted.pages) {
        throwIfAborted(signal);
        if (!page.plainText) {
          translatedPages.push(`=== Page ${page.pageNumber} ===\n\n[No selectable text]`);
          continue;
        }
        try {
          const translatedParas: string[] = [];
          for (const para of page.paragraphs) {
            translatedParas.push(await translator.translate(para.text));
          }
          translatedPages.push(`=== Page ${page.pageNumber} ===\n\n${translatedParas.join("\n\n")}`);
        } catch {
          failedPages.push(page.pageNumber);
          translatedPages.push(
            `=== Page ${page.pageNumber} (Translation failed — original preserved) ===\n\n${page.plainText}`
          );
        }
      }
      translator.destroy?.();
      methodUsed = "On-Device Browser Translator";
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      onDeviceFailureReason = err instanceof Error ? err.message : "";
      translatedPages.length = 0;
      failedPages.length = 0;
    }
  }

  // 2. Otherwise batch pages through secure AI translation endpoint
  if (translatedPages.length === 0) {
    if (options.cloudConsent === false) {
      const prefix = onDeviceFailureReason ? `${onDeviceFailureReason} ` : "";
      throw new Error(
        `${prefix}Cloud AI translation requires explicit consent before transmitting extracted text over HTTPS.`
      );
    }

    // Batch pages into chunks <= 8,000 chars so long documents translate completely without silent truncation
    const batches: { pageNumbers: number[]; text: string }[] = [];
    let currentText = "";
    let currentPages: number[] = [];

    for (const p of extracted.pages) {
      const pageBlock = `=== Page ${p.pageNumber} ===\n\n${p.plainText || "[No selectable text]"}`;
      if (currentText && currentText.length + pageBlock.length > 8000) {
        batches.push({ pageNumbers: currentPages, text: currentText });
        currentText = pageBlock;
        currentPages = [p.pageNumber];
      } else {
        currentText = currentText ? `${currentText}\n\n${pageBlock}` : pageBlock;
        currentPages.push(p.pageNumber);
      }
    }
    if (currentText) batches.push({ pageNumbers: currentPages, text: currentText });

    for (let bIdx = 0; bIdx < batches.length; bIdx++) {
      throwIfAborted(signal);
      const batch = batches[bIdx];
      const pct = 75 + Math.round(((bIdx + 1) / batches.length) * 20);
      onProgress?.(pct, `Translating pages ${batch.pageNumbers[0]}–${batch.pageNumbers[batch.pageNumbers.length - 1]} to ${targetName}...`);

      const cloud = await tryCloudAiEndpoint({
        task: "translate",
        text: batch.text,
        targetLanguage: targetName,
        apiKey: options.apiKey,
      });

      if (!cloud.ok) {
        if (bIdx === 0) {
          throw new Error(cloud.error);
        }
        failedPages.push(...batch.pageNumbers);
        translatedPages.push(
          `[Translation failed for page(s) ${batch.pageNumbers.join(", ")}: ${cloud.error}]\n\n${batch.text}`
        );
      } else {
        methodUsed = `AI Translation (${cloud.provider})`;
        translatedPages.push(cloud.text);
      }
    }
  }

  const finalText = translatedPages.join("\n\n").trim();
  const txtBlob = new Blob([finalText], { type: "text/plain;charset=utf-8" });
  const docxBlob = await markdownToDocxBlob(
    finalText,
    `${baseName} (${targetName})`,
    isTargetRtl
  );

  onProgress?.(100, "Translation complete");

  const partialNotice =
    failedPages.length > 0
      ? ` Warning: page(s) ${failedPages.join(", ")} failed to translate and kept original text.`
      : "";

  return {
    primaryBlob: docxBlob,
    primaryFilename: `${baseName}-${targetCode}.docx`,
    summary: `Translated ${extracted.pageCount - failedPages.length} of ${extracted.pageCount} page(s) to ${targetName} via ${methodUsed}.${partialNotice}`,
    textPreview: finalText.slice(0, 2500),
    stats: [
      { label: "Target Language", value: targetName },
      { label: "Method", value: methodUsed },
      {
        label: "Coverage",
        value: `${extracted.pageCount - failedPages.length}/${extracted.pageCount} pages`,
      },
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
