import { extractStructuredPdfText } from "./pdf-text-extractor";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { canvasToBlob, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface PdfToPptOptions {
  mode?: "editable" | "visual";
}

export async function convertPdfToPpt(
  file: File,
  options: PdfToPptOptions = {},
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const mode = options.mode ?? "editable";
  const buffer = await readValidPdfBuffer(file);

  onProgress?.(12, "Loading presentation builder...");
  const pptxModule = await import("pptxgenjs");
  const PptxGenJS = pptxModule.default ?? pptxModule;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.author = "PDF-Converter7";
  pptx.title = stripExtension(file.name);

  let slideCount = 0;

  if (mode === "visual") {
    const pdf = await loadPdfJsDocument(buffer);
    slideCount = pdf.numPages;

    for (let p = 1; p <= pdf.numPages; p++) {
      const pct = 18 + Math.round((p / pdf.numPages) * 68);
      onProgress?.(pct, `Rendering visual slide ${p} of ${pdf.numPages}...`);

      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas for slide rendering.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport,
        background: "rgb(255,255,255)",
      }).promise;

      const blob = await canvasToBlob(canvas, "image/png");
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to encode slide image."));
        reader.readAsDataURL(blob);
      });

      const slide = pptx.addSlide();
      // 16x9 slide is 10in x 5.625in
      const slideW = 10;
      const slideH = 5.625;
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

      canvas.width = 0;
      canvas.height = 0;
    }
    await pdf.destroy();
  } else {
    const extracted = await extractStructuredPdfText(buffer, onProgress);
    slideCount = extracted.pageCount;
    const bodySize = extracted.medianBodyFontSize;

    for (const page of extracted.pages) {
      const slide = pptx.addSlide();
      slide.background = { color: "FFFFFF" };

      if (page.paragraphs.length === 0) {
        slide.addText(
          `Slide ${page.pageNumber} — No selectable text detected (use Visual Slide mode for scanned PDFs).`,
          {
            x: 0.7,
            y: 2.3,
            w: 8.6,
            h: 1,
            fontSize: 16,
            color: "64748B",
            italic: true,
          }
        );
        continue;
      }

      // First large heading becomes slide title
      const firstPara = page.paragraphs[0];
      const hasTitle =
        firstPara &&
        firstPara.avgFontSize / Math.max(8, bodySize) >= 1.18 &&
        firstPara.text.length < 140;

      const titleText = hasTitle
        ? firstPara.text
        : `${stripExtension(file.name)} — Page ${page.pageNumber}`;
      const bodyParas = hasTitle ? page.paragraphs.slice(1) : page.paragraphs;

      slide.addText(titleText, {
        x: 0.65,
        y: 0.42,
        w: 8.7,
        h: 0.75,
        fontSize: 22,
        bold: true,
        color: "0F172A",
        fontFace: "Arial",
      });

      if (bodyParas.length > 0) {
        const textRuns = bodyParas.slice(0, 14).map((p) => ({
          text: p.text.replace(/^[•●▪◦‣\-–—*]\s+/, ""),
          options: {
            bullet: p.isBullet,
            bold: p.bold,
            italic: p.italic,
            fontSize: 13,
            color: "334155",
            breakLine: true,
            paraSpaceAfter: 6,
          },
        }));

        slide.addText(textRuns, {
          x: 0.65,
          y: 1.28,
          w: 8.7,
          h: 3.9,
          valign: "top",
          fontFace: "Arial",
        });
      }

      slide.addText(`Page ${page.pageNumber} · PDF-Converter7`, {
        x: 0.65,
        y: 5.2,
        w: 8.7,
        h: 0.3,
        fontSize: 9,
        color: "94A3B8",
        align: "right",
      });
    }
  }

  onProgress?.(92, "Packaging PowerPoint (.pptx) archive...");
  const arrayBuffer = (await pptx.write({ outputType: "arraybuffer" })) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });

  onProgress?.(100, "PowerPoint deck ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}.pptx`,
    summary: `Converted ${slideCount} PDF page${slideCount === 1 ? "" : "s"} into a ${mode === "visual" ? "high-DPI visual" : "editable"} PowerPoint (.pptx) presentation.`,
    stats: [
      { label: "Slides", value: String(slideCount) },
      { label: "Mode", value: mode === "visual" ? "Visual" : "Editable" },
      { label: "PPTX Size", value: formatBytes(blob.size) },
    ],
  };
}
