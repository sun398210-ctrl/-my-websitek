import { extractPageEmbeddedImages } from "./pdf-image-extractor";
import { extractStructuredPdfTextFromDoc } from "./pdf-text-extractor";
import { loadPdfJsDocument } from "./pdfjs-loader";
import {
  canvasToBlob,
  createWorkingCanvas,
  disposeCanvas,
  readValidPdfBuffer,
} from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface PdfToPptOptions {
  mode?: "editable" | "visual";
}

function uint8ToDataUrl(bytes: Uint8Array, mime: string): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

export async function convertPdfToPpt(
  file: File,
  options: PdfToPptOptions = {},
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const mode = options.mode ?? "editable";
  const buffer = await readValidPdfBuffer(file);
  throwIfAborted(signal);

  onProgress?.(12, "Loading presentation builder...");
  const pptxModule = await import("pptxgenjs");
  const PptxGenJS = pptxModule.default ?? pptxModule;
  const pptx = new PptxGenJS();
  pptx.author = "PDF-Converter7";
  pptx.title = stripExtension(file.name);

  const pdf = await loadPdfJsDocument(buffer);
  let slideCount = 0;

  try {
    const firstPage = await pdf.getPage(1);
    const firstVp = firstPage.getViewport({ scale: 1 });
    // Match PDF page aspect ratio cleanly (clamp to reasonable slide inches)
    const rawWIn = firstVp.width / 72;
    const rawHIn = firstVp.height / 72;
    const scaleTo10 = 10 / Math.max(1, rawWIn);
    const slideW = Number((rawWIn * scaleTo10).toFixed(3));
    const slideH = Number(Math.max(4, Math.min(14, rawHIn * scaleTo10)).toFixed(3));
    pptx.defineLayout({ name: "PDF_MATCHED", width: slideW, height: slideH });
    pptx.layout = "PDF_MATCHED";

    if (mode === "visual") {
      for (let p = 1; p <= pdf.numPages; p++) {
        throwIfAborted(signal);
        const pct = 18 + Math.round((p / pdf.numPages) * 68);
        onProgress?.(pct, `Rendering visual slide ${p} of ${pdf.numPages}...`);

        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = createWorkingCanvas(viewport.width, viewport.height);
        const ctx = canvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (!ctx) {
          disposeCanvas(canvas);
          throw new Error("Could not initialize 2D canvas for slide rendering.");
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvas: canvas as HTMLCanvasElement,
          canvasContext: ctx as CanvasRenderingContext2D,
          viewport,
          background: "rgb(255,255,255)",
        }).promise;

        const blob = await canvasToBlob(canvas, "image/png");
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const dataUrl = uint8ToDataUrl(bytes, "image/png");

        const slide = pptx.addSlide();
        const ratio = Math.min(slideW / canvas.width, slideH / canvas.height);
        const w = canvas.width * ratio;
        const h = canvas.height * ratio;
        slide.addImage({
          data: dataUrl,
          x: (slideW - w) / 2,
          y: (slideH - h) / 2,
          w,
          h,
        });
        slideCount += 1;
        disposeCanvas(canvas);
      }
    } else {
      const extracted = await extractStructuredPdfTextFromDoc(pdf, onProgress, signal);
      const bodySize = extracted.medianBodyFontSize;

      for (const page of extracted.pages) {
        throwIfAborted(signal);
        const pdfPage = await pdf.getPage(page.pageNumber);
        const pageImages =
          typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined"
            ? await extractPageEmbeddedImages(pdfPage, page.pageNumber, "png", 0.9, 3)
            : [];

        if (page.paragraphs.length === 0 && pageImages.length === 0) {
          const slide = pptx.addSlide();
          slideCount += 1;
          slide.background = { color: "FFFFFF" };
          slide.addText(
            `Slide ${page.pageNumber} — No selectable text detected (use Exact Visual Slides mode for scanned PDFs).`,
            {
              x: 0.7,
              y: slideH * 0.4,
              w: slideW - 1.4,
              h: 1,
              fontSize: 15,
              color: "64748B",
              italic: true,
            }
          );
          continue;
        }

        const firstPara = page.paragraphs[0];
        const hasTitle =
          Boolean(firstPara) &&
          firstPara.avgFontSize / Math.max(8, bodySize) >= 1.18 &&
          firstPara.text.length < 160;

        const baseTitle = hasTitle
          ? firstPara.text
          : `${stripExtension(file.name)} — Page ${page.pageNumber}`;
        const bodyParas = hasTitle ? page.paragraphs.slice(1) : page.paragraphs;

        // Chunk body paragraphs so long pages cleanly flow onto continuation slides instead of truncating
        const parasPerSlide = Math.max(6, Math.floor((slideH - 1.6) / 0.36));
        const chunks: (typeof bodyParas)[] = [];
        for (let i = 0; i < Math.max(1, bodyParas.length); i += parasPerSlide) {
          chunks.push(bodyParas.slice(i, i + parasPerSlide));
        }

        for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
          const slide = pptx.addSlide();
          slideCount += 1;
          slide.background = { color: "FFFFFF" };

          const slideTitle =
            cIdx === 0 ? baseTitle : `${baseTitle} (cont. ${cIdx + 1})`;
          const titleRtl = firstPara?.isRtl ?? false;

          slide.addText(slideTitle, {
            x: 0.55,
            y: 0.35,
            w: slideW - 1.1,
            h: 0.65,
            fontSize: 20,
            bold: true,
            color: "0F172A",
            fontFace: "Arial",
            align: titleRtl ? "right" : "left",
            rtlMode: titleRtl || undefined,
          });

          const hasImgOnFirstSlide = cIdx === 0 && pageImages.length > 0;
          const textBoxW = hasImgOnFirstSlide ? (slideW - 1.3) * 0.62 : slideW - 1.1;

          const chunkParas = chunks[cIdx];
          if (chunkParas.length > 0) {
            const textRuns: {
              text: string;
              options: {
                bullet?: boolean;
                bold?: boolean;
                italic?: boolean;
                fontSize?: number;
                color?: string;
                breakLine?: boolean;
                paraSpaceAfter?: number;
                rtlMode?: boolean;
                align?: "left" | "center" | "right";
              };
            }[] = [];

            for (const p of chunkParas) {
              const cleanText = p.text.replace(/^[•●▪◦‣\-–—*]\s+/, "");
              if (p.spans.length > 1 && !p.isBullet) {
                p.spans.forEach((sp, spIdx) => {
                  textRuns.push({
                    text: sp.text,
                    options: {
                      bold: sp.bold,
                      italic: sp.italic,
                      fontSize: Math.max(10, Math.min(18, Math.round(sp.fontSize))),
                      color: "334155",
                      breakLine: spIdx === p.spans.length - 1,
                      paraSpaceAfter: spIdx === p.spans.length - 1 ? 6 : 0,
                      rtlMode: p.isRtl || undefined,
                      align: p.alignment,
                    },
                  });
                });
              } else {
                textRuns.push({
                  text: cleanText,
                  options: {
                    bullet: p.isBullet,
                    bold: p.bold,
                    italic: p.italic,
                    fontSize: Math.max(10, Math.min(18, Math.round(p.avgFontSize))),
                    color: "334155",
                    breakLine: true,
                    paraSpaceAfter: 6,
                    rtlMode: p.isRtl || undefined,
                    align: p.alignment,
                  },
                });
              }
            }

            slide.addText(textRuns, {
              x: 0.55,
              y: 1.1,
              w: textBoxW,
              h: slideH - 1.5,
              valign: "top",
              fontFace: "Arial",
            });
          }

          if (hasImgOnFirstSlide) {
            const img = pageImages[0];
            const imgBoxX = 0.7 + textBoxW;
            const imgBoxW = slideW - imgBoxX - 0.55;
            const imgBoxH = Math.min(slideH - 1.6, 3.6);
            const ratio = Math.min(imgBoxW / img.width, imgBoxH / img.height);
            slide.addImage({
              data: uint8ToDataUrl(img.bytes, "image/png"),
              x: imgBoxX,
              y: 1.15,
              w: Math.max(0.6, img.width * ratio),
              h: Math.max(0.6, img.height * ratio),
            });
          }

          slide.addText(`Page ${page.pageNumber} · PDF-Converter7`, {
            x: 0.55,
            y: slideH - 0.35,
            w: slideW - 1.1,
            h: 0.25,
            fontSize: 9,
            color: "94A3B8",
            align: "right",
          });
        }
      }
    }
  } finally {
    await pdf.destroy();
  }

  throwIfAborted(signal);
  onProgress?.(92, "Packaging PowerPoint (.pptx) archive...");
  const arrayBuffer = (await pptx.write({ outputType: "arraybuffer" })) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });

  onProgress?.(100, "PowerPoint deck ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}.pptx`,
    summary: `Converted ${pdf.numPages} PDF page${pdf.numPages === 1 ? "" : "s"} into ${slideCount} ${mode === "visual" ? "high-DPI visual" : "editable"} PowerPoint (.pptx) slide${slideCount === 1 ? "" : "s"}.`,
    stats: [
      { label: "Slides", value: String(slideCount) },
      { label: "Mode", value: mode === "visual" ? "Visual" : "Editable" },
      { label: "PPTX Size", value: formatBytes(blob.size) },
    ],
  };
}
