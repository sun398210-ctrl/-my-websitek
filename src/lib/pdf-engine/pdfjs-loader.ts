import type * as PdfJsType from "pdfjs-dist";

let cachedPdfJs: typeof PdfJsType | null = null;

export async function getPdfJs(): Promise<typeof PdfJsType> {
  if (!cachedPdfJs) {
    if (typeof window === "undefined") {
      const legacy = (await import("pdfjs-dist/legacy/build/pdf.mjs")) as unknown as typeof PdfJsType;
      cachedPdfJs = legacy;
    } else {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      cachedPdfJs = pdfjs;
    }
  }
  return cachedPdfJs;
}

export async function loadPdfJsDocument(
  buffer: ArrayBuffer,
  options: { password?: string } = {}
) {
  const pdfjs = await getPdfJs();
  const copy = new Uint8Array(buffer.slice(0));

  let standardFontDataUrl = "/standard_fonts/";
  if (typeof window === "undefined") {
    const path = await import("node:path");
    const fontDir = path.join(process.cwd(), "public", "standard_fonts").replace(/\\/g, "/");
    standardFontDataUrl = fontDir.endsWith("/") ? fontDir : `${fontDir}/`;
  }

  const loadingTask = pdfjs.getDocument({
    data: copy,
    password: options.password,
    standardFontDataUrl,
    useWorkerFetch: false,
    ...(typeof window === "undefined" ? { disableWorker: true } : {}),
  } as Parameters<typeof pdfjs.getDocument>[0]);

  try {
    return await loadingTask.promise;
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const msg = err instanceof Error ? err.message : String(err);
    if (name === "PasswordException" || /password/i.test(msg)) {
      if (options.password) {
        throw new Error(
          "Incorrect password provided for this encrypted PDF. Please verify the password and try again."
        );
      }
      throw new Error(
        "This PDF is password-protected. Please unlock it first with your valid password using Unlock PDF."
      );
    }
    throw new Error(`Unable to read PDF (${msg || "invalid or corrupted file"}).`);
  }
}
