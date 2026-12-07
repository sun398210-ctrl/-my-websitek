import type * as PdfJsType from "pdfjs-dist";

let cachedPdfJs: typeof PdfJsType | null = null;

export async function getPdfJs(): Promise<typeof PdfJsType> {
  if (typeof window === "undefined") {
    throw new Error("pdfjs-dist can only run inside the browser.");
  }
  if (!cachedPdfJs) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    cachedPdfJs = pdfjs;
  }
  return cachedPdfJs;
}

export async function loadPdfJsDocument(buffer: ArrayBuffer) {
  const pdfjs = await getPdfJs();
  // Clone bytes before handing to pdf.js worker so the caller's ArrayBuffer is never detached.
  const copy = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjs.getDocument({
    data: copy,
    useWorkerFetch: false,
  });
  return loadingTask.promise;
}
